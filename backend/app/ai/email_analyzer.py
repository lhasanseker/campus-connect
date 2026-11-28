"""E-posta analiz motoru (LLM'siz hibrit).

- Alan çıkarma: kural/regex (tarih, saat, konum, son başvuru, hedef kitle, koşullar, bağlantı, uygunluk kısıtları)
- Özet: embedding tabanlı extractive özetleme (cümle ↔ doküman merkezi + başlık benzerliği)
- Kategori: embedding tabanlı zero-shot sınıflandırma + anahtar kelime kanıtı
- Etiketler: sözlük eşleşmesi + embedding benzerliği
Bulunamayan alanlar None döner; hiçbir alan tahminle doldurulmaz.
"""
import re
import time
from datetime import date, datetime

import numpy as np

from ..text_utils import norm, tr_lower
from ..vocab import CATEGORIES, GENERAL, TAG_ALIASES
from .embedding_service import embeddings

MONTHS = {"ocak": 1, "şubat": 2, "mart": 3, "nisan": 4, "mayıs": 5, "haziran": 6, "temmuz": 7,
          "ağustos": 8, "eylül": 9, "ekim": 10, "kasım": 11, "aralık": 12}
_M = "|".join(MONTHS)
RE_DATE_TXT = re.compile(rf"\b(\d{{1,2}})(?:\s*[-–]\s*\d{{1,2}})?\s+({_M})(?:\s+(\d{{4}}))?")
RE_DATE_NUM = re.compile(r"\b(\d{1,2})[./](\d{1,2})[./](\d{4})\b")
RE_TIME = re.compile(r"(?<![\d./])([01]?\d|2[0-3]):([0-5]\d)(?![\d./])|"
                     r"(?:saat\s*)([01]?\d|2[0-3])\.([0-5]\d)(?![\d./])|"
                     r"(?<![\d./])([01]?\d|2[0-3])\.([0-5]\d)(?=['’]|\s*[-–]\s*\d)")
RE_TIME_SAAT = re.compile(r"\bsaat\s+([01]?\d|2[0-3])(?![\d:.])")
RE_URL = re.compile(r"https?://[^\s<>()\"']+")
DEADLINE_KW = ["son başvuru", "son gün", "son tarih", "başvurular", "başvuru tarihi", "başvuru süresi",
               "kadar", "sona er", "teslim", "kayıtlar", "kayıt için", "başvurunuzu"]
LOC_KW = ["blok", "salon", "amfi", "derslik", "laboratuvar", "kütüphane", "bina", "fuaye",
          "oditoryum", "merkezi", "kongre", "konferans", "lab", "sahne", "spor salonu", "kafeterya", "yerleşke", "sınıfı"]
ONLINE_KW = {"zoom": "Çevrimiçi (Zoom)", "teams": "Çevrimiçi (Microsoft Teams)", "google meet": "Çevrimiçi (Google Meet)",
             "çevrimiçi": "Çevrimiçi", "online": "Çevrimiçi"}
REQ_KW = ["gno", "not ortalaması", "ortalama", "en az", "şart", "gerekmektedir", "gereklidir", "zorunlu",
          "aranmaktadır", "koşul", "toefl", "ielts", "yds", "sahip olmak", "olması gerek", "başvurabilmek için",
          "belgesi", "transkript", "cv", "niyet mektubu", "aranan nitelik"]
RESTRICT_KW = ["yalnızca", "sadece", "öğrencisi olmak", "öğrencileri başvurabilir", "öğrencilerine açık",
               "başvurabilecektir", "katılabilecektir"]
GREETINGS = re.compile(r"^(değerli|sevgili|sayın|merhaba|kıymetli)\b[^,!:]*[,!:]?\s*", re.I)
CLOSINGS = ["saygılarımızla", "saygılarımla", "iyi çalışmalar", "bilgilerinize", "duyurulur", "sevgilerimizle"]
LABEL = re.compile(r"^\s*[-•*]?\s*(tarih|saat|yer|konum|mekan|mekân|son başvuru(?: tarihi)?|başvuru linki|başvuru bağlantısı|"
                   r"başvuru|hedef kitle|kimler katılabilir|katılımcılar|koşullar|başvuru koşulları|şartlar)\s*:\s*(.+)$",
                   re.I | re.M)
EVENT_NAME = re.compile(
    r"((?:[A-ZÇĞİÖŞÜ0-9][\wçğıöşüâ'’\-]*\s+(?:(?:ve|ile|&)\s+)?){1,6}"
    r"(?:Hackathonu|Hackathon|Semineri|Konferansı|Programı|Bursu|Yarışması|Eğitimi|Atölyesi|Zirvesi|Kampı|Fuarı|"
    r"Etkinliği|Söyleşisi|Paneli|Turnuvası|Okulu|Bootcamp|Datathon|Ideathon|Günleri|Festivali|Konseri))")


def _sentences(text: str) -> list[str]:
    parts = re.split(r"(?<!\d[.])(?<!Prof[.])(?<!Dr[.])(?<!Doç[.])(?<=[.!?])\s+|\n+", text)
    return [p.strip(" -•*\t") for p in parts if len(p.strip()) > 2]


def _mk_date(d: int, m: int, y: int | None, ref: date) -> str | None:
    if y is None:
        y = ref.year if m >= ref.month - 1 else ref.year + 1
    try:
        return date(y, m, d).isoformat()
    except ValueError:
        return None


def _find_dates(s: str, ref: date) -> list[tuple[int, int, str]]:
    low = tr_lower(s)
    out = []
    for m in RE_DATE_TXT.finditer(low):
        iso = _mk_date(int(m.group(1)), MONTHS[m.group(2)], int(m.group(3)) if m.group(3) else None, ref)
        if iso:
            out.append((m.start(), m.end(), iso))
    for m in RE_DATE_NUM.finditer(low):
        mo = int(m.group(2))
        if 1 <= mo <= 12:
            iso = _mk_date(int(m.group(1)), mo, int(m.group(3)), ref)
            if iso:
                out.append((m.start(), m.end(), iso))
    return sorted(out)


def _find_time(s: str) -> str | None:
    low = tr_lower(s)
    masked = RE_DATE_NUM.sub(lambda m: " " * len(m.group(0)), low)
    m = RE_TIME.search(masked)
    if m:
        g = [x for x in m.groups() if x is not None]
        return f"{int(g[0]):02d}:{g[1]}"
    m = RE_TIME_SAAT.search(masked)
    if m:
        return f"{int(m.group(1)):02d}:00"
    return None


def _is_deadline_ctx(sentence_low: str) -> bool:
    return any(k in sentence_low for k in DEADLINE_KW)


def _strip_case(tok: str) -> str:
    tok = re.split(r"['’]", tok)[0]
    low = tr_lower(tok)
    for suf in ("ında", "inde", "unda", "ünde", "nda", "nde", "da", "de", "ta", "te"):
        if low.endswith(suf) and len(tok) - len(suf) >= 3:
            stem = tok[: -len(suf)]
            if suf in ("nda", "nde") or suf.startswith(("ı", "i", "u", "ü")):
                return stem + ("ı" if suf in ("nda", "ında") else "i" if suf in ("nde", "inde") else
                               "u" if suf == "unda" else "ü")
            return stem
    return tok


def _is_code(t: str) -> bool:
    """Salon/derslik kodu: K3-45, 104, Lab-3'te, 1'de, Z-12"""
    core = re.split(r"['’]", t.rstrip(",.;"))[0]
    return bool(core) and len(core) <= 8 and any(ch.isdigit() for ch in core) and not re.search(r"\d[:.]\d", core)


def _is_loc_tok(t: str) -> bool:
    tl = tr_lower(t)
    return t[:1].isupper() and any(tl.startswith(k) for k in LOC_KW)


def _find_location(text: str, sender: str | None = None) -> str | None:
    online = None
    sn = norm(sender or "")
    for sent in _sentences(text):
        low = tr_lower(sent)
        if sn and norm(sent) == sn:
            continue
        for k, label in ONLINE_KW.items():
            if online is None and re.search(rf"\b{k}\b", low):
                online = label
        toks = sent.split()
        for i, t in enumerate(toks):
            if not _is_loc_tok(t):
                continue
            # sola genişlet: büyük harfli kelimeler veya kısa kodlar (saat/tarih hariç)
            j = i
            while j > 0 and i - j < 6:
                prev = toks[j - 1]
                if prev.endswith((",", ":", ";")) or re.search(r"\d[:.]\d|['’]", prev):
                    break
                if prev[:1].isupper() or re.match(r"^[A-Z]\d?$", prev):
                    j -= 1
                else:
                    break
            if j == 0 and j < i and re.search(r"(lar|ler|ımız|imiz|umuz|ümüz)$", tr_lower(toks[0])):
                j = 1
            # sağa genişlet: K3-45, 101 gibi kodlar ve devam eden yer kelimeleri
            k_end = i
            while k_end + 1 < len(toks) and not re.search(r"['’,.]$", toks[k_end]) \
                    and not re.search(r"(nda|nde|da|de|ta|te)$", tr_lower(toks[k_end])) \
                    and (_is_code(toks[k_end + 1]) or _is_loc_tok(toks[k_end + 1])):
                k_end += 1
            if j == i == 0 and k_end == i:
                continue  # cümle başındaki tek kelime (ör. "Konferans ...") konum değildir
            span = toks[j:k_end + 1]
            span = [w.rstrip(",.;:") for w in span]
            span[-1] = _strip_case(span[-1])
            if j < i and k_end == i:
                span[-1] = _strip_case(span[-1])
            # derslik ifadesi sona eklenmiş olabilir: "K3-45 dersliğinde" -> kodu koru
            if k_end + 1 < len(toks) and tr_lower(toks[k_end + 1]).startswith(("derslik", "salon", "amfi", "sınıf")) and k_end > i:
                pass
            loc = " ".join(span).strip()
            if len(loc) >= 4 and not (sn and norm(loc) in sn):
                return loc[:120]
    return online


def _find_audience(text: str) -> str | None:
    low = tr_lower(text)
    if re.search(r"\b(tüm|bütün)\s+(öğrencilerimiz|öğrenciler)", low):
        return "Tüm öğrenciler"
    m = re.search(r"((?:\S+\s+){1,5}?)öğrenci(?:lerine|leri|lerimize|lerimizi|lerin|lerinin)\s+(?:yönelik|açık|başvurabilir|katılabilir|davet|dikkatine)",
                  text, re.I)
    if not m:
        m = re.search(r"((?:\S+\s+){1,5}?)öğrencileri(?:\s|,)", text)
        if not m:
            return None
    words = m.group(1).split()
    stop = {"üniversitemizin", "üniversitemiz", "bu", "ve", "ile", "için", "olarak", "değerli", "sevgili", "sayın",
            "yalnızca", "sadece", "olan", "kampüsümüzdeki", "program", "programımız", "burs", "staj", "yarışma", "tüm", "bütün", "programımız", "etkinlik", "etkinliğimiz", "the"}
    for idx in range(len(words) - 1, -1, -1):
        if words[idx].endswith((",", ";", ":")) or (words[idx].endswith(".") and not words[idx][:-1].isdigit()):
            words = words[idx + 1:]
            break
    while words and tr_lower(words[0]).strip(",.") in stop:
        words = words[1:]
    if not words:
        return None
    phrase = " ".join(words).strip(",. ")
    if len(phrase) > 70:
        return None
    phrase = phrase[0].upper() + phrase[1:]
    return f"{phrase} öğrencileri"


def _find_requirements(sents: list[str]) -> str | None:
    hits = [s for s in sents if any(k in tr_lower(s) for k in REQ_KW) and len(s) < 300]
    if not hits:
        return None
    return " ".join(hits[:3])[:400]


def _find_eligibility(sents: list[str]) -> tuple[list[int] | None, list[str] | None]:
    grades: set[int] = set()
    units: list[str] = []
    for s in sents:
        low = tr_lower(s)
        if not any(k in low for k in RESTRICT_KW):
            continue
        for a, b in re.findall(r"(\d)\.\s*(?:ve|,|veya|ile|-)\s*(\d)\.\s*sınıf", low):
            grades.update(range(int(a), int(b) + 1) if b > a else {int(a), int(b)})
        for a in re.findall(r"(\d)\.\s*sınıf(?:\s+ve\s+üzeri)?", low):
            g = int(a)
            grades.update(range(g, 5) if re.search(rf"{g}\.\s*sınıf\s+ve\s+üzeri", low) else {g})
        if "son sınıf" in low:
            grades.add(4)
        for u in re.findall(r"((?:[A-ZÇĞİÖŞÜ][\wçğıöşü\-]+\s+){1,3}(?:Fakültesi|Mühendisliği|Bölümü))", s):
            units.append(u.strip())
    return (sorted(grades) or None), (units or None)


def _find_sender(sender: str | None, body: str) -> str | None:
    if sender:
        name = re.sub(r"<[^>]+>", "", sender).strip().strip('"')
        if name:
            return name
    lines = [l.strip() for l in body.strip().splitlines() if l.strip()]
    for l in reversed(lines[-4:]):
        if re.search(r"(Koordinatörlüğü|Başkanlığı|Müdürlüğü|Kulübü|Topluluğu|Dekanlığı|Ofisi|Merkezi|Rektörlüğü)\b", l):
            return l[:120]
    return None


def _clean_title(subject: str, body: str) -> str:
    t = re.sub(r"^\s*((fwd?|re|ynt|ilt)\s*:\s*)+", "", subject or "", flags=re.I)
    t = re.sub(r"^\s*\[[^\]]+\]\s*", "", t)
    t = re.sub(r"^\s*(duyuru|önemli duyuru|bilgilendirme)\s*[:\-–]\s*", "", t, flags=re.I).strip()
    if t.isupper():
        t = " ".join(w.capitalize() if len(w) > 3 else w.lower() for w in tr_lower(t).split())
        t = t[0].upper() + t[1:]
    if len(t) < 5 or norm(t) in {"duyuru", "bilgilendirme", "önemli", "önemli duyuru", "hatırlatma"}:
        m = EVENT_NAME.search(body)
        if m:
            return m.group(1).strip()
        first = _sentences(body)
        t = first[0][:80] if first else "Duyuru"
    return t[:150]


def _summarize(title: str, sents: list[str]) -> str:
    cands = []
    for s in sents:
        s2 = GREETINGS.sub("", s).strip()
        low = tr_lower(s2)
        if len(s2) < 25 or any(low.startswith(c) for c in CLOSINGS) or LABEL.match(s2) or RE_URL.fullmatch(s2):
            continue
        cands.append(s2)
    if not cands:
        return (sents[0] if sents else title)[:220]
    vecs = embeddings.encode(cands + [title])
    sv, tv = vecs[:-1], vecs[-1]
    centroid = sv.mean(axis=0)
    centroid /= (np.linalg.norm(centroid) or 1)
    scores = []
    for i, s in enumerate(cands):
        low = tr_lower(s)
        sc = 0.55 * float(sv[i] @ centroid) + 0.35 * float(sv[i] @ tv) - 0.02 * i
        if RE_URL.search(s) or "son başvuru" in low:
            sc -= 0.08
        scores.append(sc)
    order = list(np.argsort(scores)[::-1])
    chosen = [order[0]]
    if len(cands[order[0]]) < 120 and len(order) > 1:
        chosen.append(order[1])
    text = " ".join(cands[i] for i in sorted(chosen))
    text = RE_URL.sub("", text).strip()
    if len(text) > 240:
        text = text[:237].rsplit(" ", 1)[0] + "…"
    return text[0].upper() + text[1:] if text else title


def _classify(title: str, text: str) -> tuple[str, float]:
    names = list(CATEGORIES)
    protos = [CATEGORIES[n]["proto"] for n in names]
    doc = f"{title}. {text[:600]}"
    vecs = embeddings.encode([doc] + protos)
    sims = vecs[1:] @ vecs[0]
    low_t, low = norm(title), norm(f"{title} {text}")
    best, best_sc = GENERAL, -1.0
    for i, n in enumerate(names):
        kw = CATEGORIES[n]["kw"]
        hits = sum((3 if n != GENERAL else 2) if norm(k) in low_t else 1 for k in kw if norm(k) in low)
        sc = 0.5 * float(sims[i]) + 0.5 * min(hits, 3) / 3
        if sc > best_sc:
            best, best_sc = n, sc
    if best_sc < 0.25:
        best = GENERAL
    return best, best_sc


def _tags(text: str, sents: list[str]) -> list[str]:
    low = " " + norm(text) + " "
    def hit(a: str) -> bool:
        n = norm(a)
        end = r"(?!\w)" if (a.endswith(" ") or len(n) <= 4) else ""
        return re.search(r"(?<!\w)" + re.escape(n) + end, low) is not None

    found = [tag for tag, aliases in TAG_ALIASES.items() if any(hit(a) for a in aliases)]
    # Anlamsal: sözlük terimleri ile cümleler arasındaki benzerlik
    if sents and embeddings.mode == "embedding":
        tag_names = [t for t in TAG_ALIASES if t not in found]
        sv = embeddings.encode(sents[:15])
        tv = embeddings.encode(tag_names)
        best = (tv @ sv.T).max(axis=1)
        for t, b in sorted(zip(tag_names, best), key=lambda x: -x[1])[:1]:
            if b > 0.75:
                found.append(t)
    return found[:8]


def analyze_email(subject: str, sender: str | None, body: str, received_at: datetime | None = None) -> dict:
    t0 = time.perf_counter()
    ref = (received_at or datetime.now()).date()
    text = body.strip()
    sents = _sentences(text)
    labels = {tr_lower(k): v.strip() for k, v in LABEL.findall(text)}

    event_date = deadline = event_time = None
    # 1) Etiketli satırlar
    for k, v in labels.items():
        ds = _find_dates(v, ref)
        if k.startswith("son başvuru") and ds:
            deadline = ds[0][2]
        elif k == "tarih" and ds:
            event_date = ds[0][2]
        elif k == "saat":
            event_time = _find_time(v) or event_time
    # 2) Serbest metin
    for s in sents:
        low = tr_lower(s)
        ds = _find_dates(s, ref)
        if not ds:
            continue
        if _is_deadline_ctx(low):
            if deadline is None:
                # cümlede birden fazla tarih varsa "kadar"/"son" kelimesine en yakın olanı al
                deadline = ds[-1][2] if "kadar" in low or "sona" in low else ds[0][2]
                if len(ds) > 1 and event_date is None and not low.startswith(("son", "başvuru")):
                    event_date = ds[0][2] if ds[0][2] != deadline else None
        elif event_date is None:
            event_date = ds[0][2]
            if event_time is None:
                event_time = _find_time(s)
    if event_time is None:
        for s in sents:
            if not _is_deadline_ctx(tr_lower(s)):
                event_time = _find_time(s)
                if event_time:
                    break

    location = None
    for k in ("yer", "konum", "mekan", "mekân"):
        if k in labels:
            location = labels[k][:120]
    location = location or _find_location(text, sender)

    audience = None
    for k in ("hedef kitle", "kimler katılabilir", "katılımcılar"):
        if k in labels:
            audience = labels[k][:150]
    audience = audience or _find_audience(text)

    req = None
    for k in ("koşullar", "başvuru koşulları", "şartlar"):
        if k in labels:
            req = labels[k][:400]
    req = req or _find_requirements(sents)

    urls = RE_URL.findall(text)
    app_url = None
    for u in urls:
        u = u.rstrip(".,;)")
        if app_url is None or any(w in u.lower() for w in ("basvuru", "form", "apply", "kayit")):
            app_url = u

    title = _clean_title(subject, text)
    category, _ = _classify(title, text)
    grades, units = _find_eligibility(sents)
    result = {
        "title": title,
        "summary": _summarize(title, sents),
        "category": category,
        "sender": _find_sender(sender, text),
        "event_date": event_date,
        "event_time": event_time,
        "location": location,
        "deadline": deadline,
        "target_audience": audience,
        "requirements": req,
        "tags": _tags(f"{subject}\n{text}", sents),
        "application_url": app_url,
        "eligible_grades": grades,
        "eligible_units": units,
        "original_content": body,
        "analysis_method": f"nlp-rules+{embeddings.method_label}",
    }
    result["analysis_ms"] = int((time.perf_counter() - t0) * 1000)
    return result
