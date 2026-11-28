from datetime import datetime

from app.ai.email_analyzer import analyze_email

REF = datetime(2026, 11, 28)


def test_spec_example():
    body = ("Değerli öğrencilerimiz, üniversitemizin mühendislik fakültesi öğrencilerine yönelik olarak düzenlenen "
            "Yapay Zekâ ve Robotik Hackathonu, 20 Aralık 2026 tarihinde saat 10.00'da Mühendislik Fakültesi A Blok "
            "K3-45 dersliğinde gerçekleştirilecektir. Etkinliğe Python, görüntü işleme ve robotik alanlarına ilgi duyan "
            "öğrenciler başvurabilir. Başvurular 15 Aralık 2026 tarihinde sona erecektir.")
    r = analyze_email("Duyuru", None, body, REF)
    assert r["title"] == "Yapay Zekâ ve Robotik Hackathonu"
    assert r["event_date"] == "2026-12-20" and r["event_time"] == "10:00"
    assert r["deadline"] == "2026-12-15"
    assert r["location"] == "Mühendislik Fakültesi A Blok K3-45"
    assert r["category"] == "Hackathon ve yarışmalar"
    assert r["application_url"] is None
    assert "mühendislik" in r["target_audience"].lower()
    assert {"Python", "Robotik", "Görüntü işleme"} <= set(r["tags"])


def test_missing_fields_are_null():
    r = analyze_email("Kütüphane Saatleri", "Kütüphane", "Final dönemi boyunca kütüphane uzun saatler açık olacaktır.", REF)
    for f in ("event_date", "event_time", "location", "deadline", "application_url", "requirements"):
        assert r[f] is None, f


def test_gpa_not_time_and_grade_restriction():
    body = ("Program yalnızca 4. sınıf öğrencilerine açıktır. Başvurabilmek için en az 2.75 genel not ortalaması gerekmektedir. "
            "Son başvuru: 10 Aralık 2026")
    r = analyze_email("Staj", None, body, REF)
    assert r["event_time"] is None
    assert r["eligible_grades"] == [4]
    assert r["deadline"] == "2026-12-10"
    assert r["requirements"] and "2.75" in r["requirements"]


def test_online_location_and_numeric_date():
    r = analyze_email("Webinar", None, "Seminer 05.01.2027 saat 14:30'da Zoom üzerinden yapılacaktır.", REF)
    assert r["event_date"] == "2027-01-05" and r["event_time"] == "14:30"
    assert r["location"] == "Çevrimiçi (Zoom)"
