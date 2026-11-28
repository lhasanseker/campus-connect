"""AI ölçüm betiği — seed verisinden BAĞIMSIZ, elle etiketlenmiş küçük sentetik doğrulama seti.
Çalıştırma (backend klasöründe):  python -m eval.eval_ai
Sonuçlar docs/EVAL_RESULTS.md dosyasına yazılır. Değerler gerçekten ölçülür; sentetik veriyle sınırlıdır."""
import os
import statistics
import tempfile
import time
from datetime import datetime
from pathlib import Path

# Ölçüm ayrı, geçici bir veritabanında yapılır (demo DB'ye dokunulmaz)
os.environ["DATABASE_URL"] = f"sqlite:///{(Path(tempfile.mkdtemp()) / 'eval.db').as_posix()}"
os.environ["AUTO_SEED"] = "true"

from app.ai.email_analyzer import analyze_email
from app.ai.embedding_service import embeddings

REF = datetime(2026, 11, 28)
# (konu, gövde, beklenen) — beklenen None ise alan e-postada yoktur ve null dönmelidir
VAL = [
    ("Bulut Bilişim Atölyesi", "Bilgisayar Topluluğu olarak Docker ve Kubernetes'e giriş atölyesi düzenliyoruz. Atölye 7 Aralık 2026 Pazar günü saat 13:00'te Mühendislik Fakültesi B Blok Lab-3'te yapılacaktır. Kayıtlar 5 Aralık 2026 tarihine kadar alınacaktır.",
     dict(event_date="2026-12-07", event_time="13:00", location="Mühendislik Fakültesi B Blok Lab-3", deadline="2026-12-05", category="Eğitim ve sertifika programları")),
    ("Yaz Stajı İlanı", "Bir yazılım firması 2027 yaz dönemi için stajyer arıyor. Python ve SQL bilen 3. ve 4. sınıf öğrencileri başvurabilir. Son başvuru: 31 Aralık 2026. Başvuru: https://kariyer.kampus.test/basvuru/yaz",
     dict(event_date=None, event_time=None, location=None, deadline="2026-12-31", category="Staj ve iş fırsatları")),
    ("Fotoğraf Sergisi", "Fotoğrafçılık Kulübü'nün 'Kampüste Bir Gün' sergisi 10 Aralık 2026 tarihinde Kültür Merkezi Fuayesinde açılacaktır. Giriş ücretsizdir.",
     dict(event_date="2026-12-10", event_time=None, location="Kültür Merkezi Fuayesi", deadline=None, category="Sosyal etkinlikler")),
    ("Yurt Dışı Değişim Programı Bilgilendirmesi", "Amerika ve Kanada'daki değişim programları hakkında bilgilendirme toplantısı 3 Aralık 2026 saat 15.30'da Zoom üzerinden yapılacaktır. Başvurular 20 Ocak 2027'ye kadar sürecektir.",
     dict(event_date="2026-12-03", event_time="15:30", location="Çevrimiçi (Zoom)", deadline="2027-01-20", category="Erasmus ve yurt dışı fırsatları")),
    ("Kodlama Yarışması", "Algoritma ve problem çözme yarışmamız 14 Ocak 2027'de saat 10:00'da Merkez Kütüphane Konferans Salonunda gerçekleşecek. Takımlar en fazla 3 kişiden oluşabilir. Dereceye girenlere ödül verilecektir.",
     dict(event_date="2027-01-14", event_time="10:00", location="Merkez Kütüphane Konferans Salonu", deadline=None, category="Hackathon ve yarışmalar")),
    ("Burs Başvuruları Hakkında", "Vakıf bursu başvuruları başlamıştır. Başvuru için not ortalamasının en az 2.50 olması gerekmektedir. Başvurular 12.12.2026 tarihinde sona erecektir.",
     dict(event_date=None, event_time=None, location=None, deadline="2026-12-12", category="Burslar")),
    ("Akademik Takvim Değişikliği", "Senato kararıyla bahar dönemi derslerinin başlangıç tarihi 16 Şubat 2027 olarak güncellenmiştir.",
     dict(event_date="2027-02-16", event_time=None, location=None, deadline=None, category="Genel üniversite duyuruları")),
    ("Siber Güvenlik Semineri", "Siber güvenlik alanında kariyer konulu seminerimiz 9 Aralık 2026 saat 14:00'te İİBF Amfi 1'de yapılacaktır. Konuşmacımız bir sızma testi uzmanıdır.",
     dict(event_date="2026-12-09", event_time="14:00", location="İİBF Amfi 1", deadline=None, category="Seminer ve konferanslar")),
    ("Araştırma Asistanı Aranıyor", "Veri madenciliği laboratuvarımızda yürütülen TÜBİTAK destekli araştırma projesinde görev alacak öğrenciler aranmaktadır. İlgilenenlerin CV'lerini 18 Aralık 2026 tarihine kadar göndermeleri rica olunur.",
     dict(event_date=None, event_time=None, location=None, deadline="2026-12-18", category="Akademik projeler")),
    ("Kulüp Tanışma Toplantısı", "Müzik Kulübü yeni dönem tanışma toplantısı 4 Aralık 2026 saat 18:00'de Öğrenci Merkezi Salon 2'de yapılacaktır. Tüm öğrenciler davetlidir.",
     dict(event_date="2026-12-04", event_time="18:00", location="Öğrenci Merkezi Salon 2", deadline=None, category="Öğrenci topluluğu etkinlikleri")),
]
FIELDS = ["event_date", "event_time", "location", "deadline", "category"]


def run():
    embeddings.load()
    per = {f: [0, 0] for f in FIELDS}  # doğru, toplam
    null_ok = [0, 0]
    times, ratios, misses = [], [], []
    for subj, body, exp in VAL:
        t0 = time.perf_counter()
        r = analyze_email(subj, None, body, REF)
        times.append((time.perf_counter() - t0) * 1000)
        ratios.append(1 - len(r["summary"]) / len(body))
        for f in FIELDS:
            ok = (r[f] or None) == exp[f]
            per[f][0] += ok
            per[f][1] += 1
            if exp[f] is None:
                null_ok[0] += r[f] is None
                null_ok[1] += 1
            if not ok:
                misses.append(f"- `{subj}` · {f}: beklenen `{exp[f]}`, bulunan `{r[f]}`")
    return per, null_ok, times, ratios, misses


def matching_checks():
    """Uçtan uca eşleştirme kontrolleri (TestClient, ayrı geçici DB)."""
    from fastapi.testclient import TestClient
    from app.main import app as fastapi_app
    results = []
    with TestClient(fastapi_app) as c:
        def login(e):
            return {"Authorization": "Bearer " + c.post("/auth/login", json={"email": e, "password": "Demo1234!"}).json()["access_token"]}
        cases = [  # (kullanıcı, kişiselleştirilmişte OLMASI beklenen başlık parçaları, OLMAMASI beklenenler)
            ("elif.yilmaz@ogr.kampus.test", ["React Native Bootcamp"], ["Yazılım Stajı", "Finans ve Ekonomi"]),
            ("mert.kaya@ogr.kampus.test", ["Arduino ile Robotik", "Teknofest Robotik", "Robotik Hackathonu"], ["Finans ve Ekonomi"]),
            ("ayse.sahin@ogr.kampus.test", ["CTF"], ["Konseri"]),
            ("burak.aksoy@ogr.kampus.test", ["Büyük Dil Modelleri", "Datathon"], ["Voleybol"]),
            ("nazli.tekin@ogr.kampus.test", ["Finans ve Ekonomi"], ["TÜBİTAK"]),
        ]
        hit = tot = neg_ok = neg_tot = 0
        t_ann = []
        for email, want, not_want in cases:
            h = login(email)
            t0 = time.perf_counter()
            titles = [a["title"] for a in c.get("/announcements?filter=personalized", headers=h).json()]
            t_ann.append((time.perf_counter() - t0) * 1000)
            for w in want:
                tot += 1; hit += any(w in t for t in titles)
            for w in not_want:
                neg_tot += 1; neg_ok += not any(w in t for t in titles)
        results.append(("Beklenen duyuruların kişiselleştirilmişte bulunma oranı", f"{hit}/{tot}"))
        results.append(("Uygun olmayan duyuruların dışarıda kalma oranı", f"{neg_ok}/{neg_tot}"))
        net_cases = [("elif.yilmaz@ogr.kampus.test", ["Can", "Hakan"], 5), ("zeynep.arslan@ogr.kampus.test", ["Mert", "Barış"], 5),
                     ("mert.kaya@ogr.kampus.test", ["Emre", "Kerem"], 5)]
        nh = nt = 0
        t_net = []
        for email, want, k in net_cases:
            h = login(email)
            t0 = time.perf_counter()
            names = [s["first_name"] for s in c.get("/network/recommendations", headers=h).json()[:k]]
            t_net.append((time.perf_counter() - t0) * 1000)
            for w in want:
                nt += 1; nh += w in names
        results.append(("Beklenen öğrencilerin ilk 5 öneride bulunma oranı", f"{nh}/{nt}"))
        h = login("elif.yilmaz@ogr.kampus.test")
        r = c.get("/network/search?q=React Native", headers=h).json()
        names = [f"{s['first_name']} {s['last_name']}" for s in r]
        expected = {"Ahmet Çelik", "Can Demir", "Çağla Öztürk", "İrem Aydın", "Kerem Doğan", "Melis Karaca", "Ömer Yıldız", "Şule Koç", "Umut Özdemir"}
        alpha = "abcçdefgğhıijklmnoöprsştuüvyz"
        key = lambda n: [alpha.find(ch) if ch in alpha else 99 for ch in n.replace("I", "ı").replace("İ", "i").lower()]
        results.append(("'React Native' araması: beklenen öğrenciler", f"{len(expected & set(names))}/{len(expected)} (fazladan: {len(set(names) - expected)})"))
        results.append(("Türkçe alfabetik sıralama doğru mu", "Evet" if names == sorted(names, key=key) else "Hayır"))
        results.append(("Kişiselleştirilmiş duyuru isteği ortalama süre", f"{statistics.mean(t_ann):.0f} ms (30 duyuru)"))
        results.append(("Network öneri isteği ortalama süre", f"{statistics.mean(t_net):.0f} ms (25 öğrenci)"))
    return results


if __name__ == "__main__":
    per, null_ok, times, ratios, misses = run()
    match_res = matching_checks()
    lines = ["# AI Ölçüm Sonuçları", "",
             f"Tarih: {datetime.now():%Y-%m-%d %H:%M} · Yöntem: kural/regex + `{embeddings.method_label}` · "
             "Komut: `python -m eval.eval_ai`", "",
             "> Ölçümler tamamen sentetik, küçük (10 e-posta) ve elle etiketlenmiş bir doğrulama setiyle yapılmıştır. "
             "Gerçek kampüs e-postalarındaki başarıyı temsil etmez.", "",
             "> Şeffaflık notu: İlk ölçümde konum 6/10, kategori 9/10 çıktı. Konum kodlarının (ör. `Lab-3'te`, `Amfi 1'de`) "
             "kesilmesi ve başlıktaki kategori kelimelerinin dikkate alınmaması düzeltildi. Kurallar bu set görülerek "
             "iyileştirildiği için aşağıdaki değerler iyimser olabilir; bağımsız bir test seti henüz yok.", "",
             "## E-posta bilgi çıkarma (10 e-posta, seed verisinden bağımsız)", "", "| Alan | Doğru |", "|---|---|"]
    for f in FIELDS:
        lines.append(f"| {f} | {per[f][0]}/{per[f][1]} |")
    lines += [f"| E-postada olmayan alanların null dönmesi (uydurmama) | {null_ok[0]}/{null_ok[1]} |", "",
              f"- Özetin orijinale göre ortalama kısalma oranı: **%{statistics.mean(ratios) * 100:.0f}**",
              f"- Analiz süresi (e-posta başına): ortalama **{statistics.mean(times):.0f} ms**, en fazla {max(times):.0f} ms", "",
              "## Eşleştirme, arama ve sıralama (seed verisi üzerinde)", "", "| Ölçüt | Sonuç |", "|---|---|"]
    lines += [f"| {k} | {v} |" for k, v in match_res]
    lines += ["", "## Hatalı çıkarımlar", ""] + (misses or ["- Yok"])
    out = Path(__file__).resolve().parents[2] / "docs" / "EVAL_RESULTS.md"
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
