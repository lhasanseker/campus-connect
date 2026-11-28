"""Duyuru ↔ profil eşleştirme: ağırlıklı grup skoru (etiket örtüşmesi + embedding benzerliği),
ayrı uygunluk (zorunlu koşul) kontrolü ve Türkçe gerekçe üretimi."""
from datetime import date

from ..models import Announcement
from ..text_utils import norm
from ..vocab import CATEGORIES, GENERAL
from .embedding_service import embeddings
from .profile_text import PView, join

WEIGHTS = {"interests": 0.25, "skilltech": 0.25, "academic": 0.20, "opportunity": 0.15, "projects": 0.10, "career": 0.05}
THRESHOLD = 38  # kişiselleştirilmiş akışa girme eşiği (0-100)
GRADE_LABEL = {5: "yüksek lisans", 6: "doktora"}


def _ann_text(a: Announcement) -> str:
    return f"{a.title}. {a.summary} {' '.join(a.tags or [])} {(a.target_audience or '')} {a.email.body[:800] if a.email else ''}"


def _sem(cos: float) -> float:
    lo, hi = (0.15, 0.55) if embeddings.mode == "embedding" else (0.05, 0.35)
    return max(0.0, min(1.0, (cos - lo) / (hi - lo)))


def _overlap(terms: dict[str, str], ann_norm: str, ann_tags: set[str]) -> list[str]:
    hits = []
    for n, orig in terms.items():
        if not n:
            continue
        if n in ann_tags or f" {n} " in ann_norm or (len(n) > 5 and n in ann_norm):
            hits.append(orig)
    return hits


def check_eligibility(a: Announcement, v: PView) -> tuple[bool, str | None]:
    p = v.user.profile
    if a.eligible_grades and p and p.grade:
        if p.grade not in a.eligible_grades:
            gl = ", ".join(GRADE_LABEL.get(g, f"{g}. sınıf") for g in a.eligible_grades)
            return False, f"Yalnızca {gl} öğrencilerine açık; sınıfın uygun değil."
    if a.eligible_units and p:
        mine = norm(f"{p.faculty or ''} {p.department or ''}")
        ok = any(norm(u) in mine or norm(u).split(" ")[0] in mine.split(" ")[:1] + mine.split(" ") for u in a.eligible_units)
        if not ok:
            return False, f"Yalnızca {', '.join(a.eligible_units)} öğrencilerine açık."
    return True, None


def match(a: Announcement, v: PView, ann_vec=None) -> dict:
    p = v.user.profile
    ann_text = _ann_text(a)
    ann_norm = " " + norm(ann_text) + " "
    ann_tags = {norm(t) for t in (a.tags or [])}
    av = ann_vec if ann_vec is not None else embeddings.encode_one(ann_text)

    groups = {
        "interests": (v.nset("interests", "hobbies"), join(v.get("interests") + v.get("hobbies"))),
        "skilltech": (v.nset("technologies", "skills", "abilities", "project_techs"),
                      join(v.get("technologies") + v.get("skills"))),
        "projects": ({}, v.project_text),
        "career": (v.nset("learning"), f"{(p.career_goals if p else '') or ''} {join(v.get('learning'))} {join(v.get('languages'))}"),
    }
    texts = [t for _, t in groups.values()]
    tv = embeddings.encode([t if t.strip() else "-" for t in texts])
    breakdown, matched, reasons = {}, {}, []
    for (g, (terms, text)), vec in zip(groups.items(), tv):
        if not text.strip() and not terms:
            breakdown[g] = 0.0
            continue
        hits = _overlap(terms, ann_norm, ann_tags)
        matched[g] = hits
        sem = _sem(embeddings.cos(vec, av)) if text.strip() else 0.0
        ov = min(1.0, len(hits) / 2)
        breakdown[g] = 0.6 * ov + 0.4 * sem if hits else 0.55 * sem

    # Akademik uygunluk
    acad = 0.5
    aud = norm(a.target_audience or "")
    units = [norm(u) for u in (a.eligible_units or [])]
    if p and p.department:
        dept, fac = norm(p.department), norm(p.faculty or "")
        dept_key = dept.split(" ")[0]
        fac_key = fac.split(" ")[0] if fac else "~"
        if dept_key in aud or any(dept_key in u for u in units) or dept in ann_norm:
            acad = 1.0
            reasons.append(f"Bölümün ({p.department}) doğrudan hedef kitlede.")
        elif fac_key in aud or any(fac_key in u for u in units):
            acad = 0.85
            reasons.append(f"Fakülten ({p.faculty}) hedef kitlede.")
        elif aud and "tüm" not in aud:
            acad = 0.25
    if a.eligible_grades and p and p.grade in (a.eligible_grades or []):
        acad = min(1.0, acad + 0.15)
    breakdown["academic"] = acad

    # Fırsat tercihi
    cat_opps = CATEGORIES.get(a.category, {}).get("opps", [])
    my_opps = v.get("opportunities")
    common_opp = [o for o in cat_opps if norm(o) in {norm(x) for x in my_opps}]
    breakdown["opportunity"] = 1.0 if common_opp else (0.3 if not my_opps and cat_opps else 0.0)

    score = sum(WEIGHTS[g] * breakdown.get(g, 0) for g in WEIGHTS) * 100

    if matched.get("interests"):
        reasons.insert(0, f"İlgi alanların ve hobilerinle eşleşiyor: {join(matched['interests'][:4])}.")
    if matched.get("skilltech"):
        reasons.append(f"Bildiğin teknoloji/yetkinliklerle ilgili: {join(matched['skilltech'][:4])}.")
    if common_opp:
        reasons.append(f"Fırsat tercihlerinde \"{common_opp[0]}\" var.")
    if breakdown.get("projects", 0) > 0.5 and v.project_titles:
        reasons.append(f"\"{v.project_titles[0]}\" projenle benzer konuda.")
    if matched.get("career"):
        reasons.append(f"Öğrenmek istediğin alanlarla ilgili: {join(matched['career'][:3])}.")
    if not reasons and score >= THRESHOLD:
        reasons.append("Profilinle anlamsal olarak benzer içerik (embedding benzerliği).")

    eligible, note = check_eligibility(a, v)
    academic_mandatory = a.category == GENERAL and acad >= 0.85
    if eligible and a.deadline:
        try:
            days = (date.fromisoformat(a.deadline) - date.today()).days
            if 0 <= days <= 7 and score >= THRESHOLD:
                reasons.append(f"Son başvuruya {days} gün kaldı.")
        except ValueError:
            pass
    allm = sorted({h for hs in matched.values() for h in hs})
    return {
        "score": round(min(100.0, score), 1),
        "eligible": eligible,
        "eligibility_note": note,
        "reasons": reasons[:4],
        "matched_tags": allm,
        "breakdown": {k: round(v * 100) for k, v in breakdown.items()},
        "personalized": eligible and (score >= THRESHOLD or academic_mandatory),
    }
