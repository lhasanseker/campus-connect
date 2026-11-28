from tests.conftest import login

REG = {"first_name": "Test", "last_name": "Öğrenci", "email": "test.ogrenci@ogr.kampus.test",
       "password": "Sifre1234", "password_confirm": "Sifre1234", "consent": True}


def test_health(client):
    r = client.get("/health").json()
    assert r["status"] == "ok" and r["ai_mode"] in ("embedding", "tfidf")


def test_register_rules(client):
    assert client.post("/auth/register", json={**REG, "email": "x@gmail.com"}).status_code == 400
    assert client.post("/auth/register", json={**REG, "password_confirm": "baska1234"}).status_code == 400
    assert client.post("/auth/register", json={**REG, "consent": False}).status_code == 400
    r = client.post("/auth/register", json=REG)
    assert r.status_code == 201 and r.json()["profile_completed"] is False
    assert client.post("/auth/register", json={**REG, "email": REG["email"].upper()}).status_code == 409
    assert client.post("/auth/login", json={"email": REG["email"], "password": "yanlis"}).status_code == 401


def test_auth_required(client):
    assert client.get("/profile/me").status_code == 401
    assert client.get("/announcements", headers={"Authorization": "Bearer bozuk"}).status_code == 401


def test_profile_and_projects(client):
    h = login(client, REG["email"], REG["password"])
    r = client.put("/profile/me", headers=h, json={"faculty": "Mühendislik Fakültesi", "department": "Bilgisayar Mühendisliği",
                                                   "grade": 2, "interests": ["Robotik", "robotik", " "], "technologies": ["Arduino"]})
    assert r.status_code == 200
    p = r.json()
    assert p["completed"] and p["interests"] == ["Robotik"]
    assert client.put("/profile/me", headers=h, json={"grade": 9}).status_code == 422
    assert client.put("/profile/me", headers=h, json={"linkedin_url": "javascript:alert(1)"}).status_code == 422
    pr = client.post("/projects", headers=h, json={"title": "Test Robot", "description": "d", "status": "idea",
                                                   "technologies": ["Arduino"], "looking_for_teammates": True,
                                                   "required_skills": ["Elektronik"]})
    assert pr.status_code == 201
    pid = pr.json()["id"]
    assert client.put(f"/projects/{pid}", headers=h, json={"status": "done"}).json()["status"] == "done"
    # başka kullanıcı düzenleyemez / silemez
    other = login(client)
    assert client.put(f"/projects/{pid}", headers=other, json={"status": "idea"}).status_code == 403
    assert client.delete(f"/projects/{pid}", headers=other).status_code == 403
    assert client.delete(f"/projects/{pid}", headers=h).status_code == 204
    assert client.get("/projects/me", headers=h).json() == []


def test_contact_visibility(client):
    h = login(client, REG["email"], REG["password"])
    me = client.get("/profile/me", headers=h).json()
    client.put("/profile/me", headers=h, json={"contact_visible": False})
    other = login(client)
    assert client.get(f"/profiles/{me['user_id']}", headers=other).json()["email"] is None
    client.put("/profile/me", headers=h, json={"contact_visible": True})
    assert client.get(f"/profiles/{me['user_id']}", headers=other).json()["email"] == REG["email"]


def test_announcements_all_and_detail(client, demo_headers):
    allr = client.get("/announcements?filter=all", headers=demo_headers).json()
    assert len(allr) >= 25
    times = [a["received_at"] for a in allr]
    assert times == sorted(times, reverse=True)
    d = client.get(f"/announcements/{allr[0]['id']}", headers=demo_headers).json()
    assert d["original_content"] and d["analysis_method"].startswith("nlp-rules+")


def test_eligibility_grade(client, demo_headers):
    # Demo kullanıcı 3. sınıf: "yalnızca 4. sınıf" stajı kişiselleştirilmişte olmamalı
    allr = client.get("/announcements?filter=all", headers=demo_headers).json()
    staj = next(a for a in allr if "Yazılım Stajı" in a["title"])
    assert staj["match"]["eligible"] is False
    pers = client.get("/announcements?filter=personalized", headers=demo_headers).json()
    assert staj["id"] not in {a["id"] for a in pers}


def test_dynamic_personalization(client):
    """Senaryo 3: profile Robotik + Arduino eklenince duyurular ve network önerileri değişir."""
    r = client.post("/auth/register", json={**REG, "email": "dinamik@ogr.kampus.test"})
    h = {"Authorization": f"Bearer {r.json()['access_token']}"}
    client.put("/profile/me", headers=h, json={"faculty": "İktisadi ve İdari Bilimler Fakültesi", "department": "İşletme",
                                               "grade": 2, "interests": ["Müzik"], "hobbies": ["Müzik"]})
    before = {a["title"] for a in client.get("/announcements?filter=personalized", headers=h).json()}
    net_before = [s["user_id"] for s in client.get("/network/recommendations?limit=5", headers=h).json()]
    client.put("/profile/me", headers=h, json={"interests": ["Müzik", "Robotik"], "technologies": ["Arduino"]})
    after = {a["title"] for a in client.get("/announcements?filter=personalized", headers=h).json()}
    net_after = client.get("/network/recommendations?limit=5", headers=h).json()
    assert any("Arduino" in t or "Robot" in t for t in after - before), (before, after)
    assert [s["user_id"] for s in net_after] != net_before
    assert any(m["value"] == "Arduino" for s in net_after for m in s["matches"])


def test_network_complementary(client, demo_headers):
    recs = client.get("/network/recommendations", headers=demo_headers).json()
    me = client.get("/profile/me", headers=demo_headers).json()
    assert me["user_id"] not in {s["user_id"] for s in recs}
    can = next(s for s in recs if s["first_name"] == "Can")
    assert can["match"]["kind"] == "complementary" and "Laravel" in can["match"]["complementary"]
    scores = [s["match"]["score"] for s in recs]
    assert scores == sorted(scores, reverse=True)


def test_search_turkish_sort(client, demo_headers):
    r = client.get("/network/search?q=react native", headers=demo_headers).json()
    names = [f"{s['first_name']} {s['last_name']}" for s in r]
    assert len(names) >= 5 and all(s["match"] is None for s in r)
    assert names == sorted(names, key=lambda n: [("abcçdefgğhıijklmnoöprsştuüvyz".find(c) if c in "abcçdefgğhıijklmnoöprsştuüvyz" else 99) for c in n.replace("I", "ı").replace("İ", "i").lower()])
    assert "Elif Yılmaz" not in names  # kendisi yok
    assert client.get("/network/search?q=REACT NATİVE", headers=demo_headers).json() == r
    assert client.get("/network/search?q=zzqqxx", headers=demo_headers).json() == []
    assert client.get("/network/search?q=a", headers=demo_headers).status_code == 400
    # Türkçe: Ç, İ, Ö, Ş ile başlayanlar doğru yerde
    firsts = [n.split()[0] for n in names]
    if "Can" in firsts and "Çağla" in firsts:
        assert firsts.index("Can") < firsts.index("Çağla")


def test_demo_import_and_personalized(client, demo_headers):
    samples = client.get("/demo/emails/samples", headers=demo_headers).json()
    assert any(s["sample_id"] == "demo-mobil-staj" for s in samples)
    r = client.post("/demo/emails/import", headers=demo_headers, json={"sample_id": "demo-mobil-staj"})
    assert r.status_code == 201
    a = r.json()["announcement"]
    assert a["deadline"] == "2026-12-18" and a["application_url"].endswith("mobil-staj")
    assert a["category"] == "Staj ve iş fırsatları"
    pers = client.get("/announcements?filter=personalized", headers=demo_headers).json()
    assert a["id"] in {x["id"] for x in pers}
    assert client.post("/demo/emails/import", headers=demo_headers, json={"sample_id": "demo-mobil-staj"}).status_code == 409


def test_save_and_read(client, demo_headers):
    aid = client.get("/announcements", headers=demo_headers).json()[0]["id"]
    assert client.post(f"/announcements/{aid}/save", headers=demo_headers).status_code == 204
    assert aid in {a["id"] for a in client.get("/announcements/saved", headers=demo_headers).json()}
    client.post(f"/announcements/{aid}/read", headers=demo_headers)
    assert client.get(f"/announcements/{aid}", headers=demo_headers).json()["is_read"] is True
    client.delete(f"/announcements/{aid}/save", headers=demo_headers)
    assert client.get("/announcements/saved", headers=demo_headers).json() == []


# ---- v2 gereksinimleri (PROJECT.md Ek B)
def test_v2_grade_collab_github(client):
    h = login(client, REG["email"], REG["password"])
    assert client.put("/profile/me", headers=h, json={"grade": 0}).json()["completed"] is True  # Hazırlık
    assert client.put("/profile/me", headers=h, json={"grade": 6}).status_code == 200
    assert client.put("/profile/me", headers=h, json={"grade": 7}).status_code == 422
    assert client.put("/profile/me", headers=h, json={"collab": ["Kendi uydurduğum durum"]}).status_code == 422
    bad = ["Şu anda iş birliğine açık değilim", "Öğretmeye açığım"]
    assert client.put("/profile/me", headers=h, json={"collab": bad}).status_code == 422
    ok = client.put("/profile/me", headers=h, json={"collab": ["Öğretmeye açığım", "Mentorluk vermeye açığım"]}).json()
    assert ok["collab"] == ["Öğretmeye açığım", "Mentorluk vermeye açığım"]
    assert "github_url" not in ok and "opportunities" not in ok


def test_v2_project_url_rule(client):
    h = login(client, REG["email"], REG["password"])
    p = client.post("/projects", headers=h, json={"title": "Bitirme Tezi", "status": "in_progress",
                                                  "url": "https://example.com/tez"}).json()
    assert p["url"] == "https://example.com/tez"
    p2 = client.put(f"/projects/{p['id']}", headers=h, json={"status": "idea"}).json()
    assert p2["url"] is None
    p3 = client.put(f"/projects/{p['id']}", headers=h, json={"status": "done"}).json()
    assert p3["url"] is None  # fikir aşamasında silinen bağlantı geri gelmez
    client.delete(f"/projects/{p['id']}", headers=h)


def test_v2_cards_show_only_matches(client, demo_headers):
    me = client.get("/profile/me", headers=demo_headers).json()
    mine = {x.lower() for f in ("interests", "hobbies", "skills", "abilities", "technologies", "learning") for x in me[f]}
    needs = {s.lower() for p in me["projects"] for s in p["required_skills"]}
    for s in client.get("/network/recommendations", headers=demo_headers).json():
        assert set(s) >= {"user_id", "first_name", "last_name", "department", "grade", "matches"}
        assert "interests" not in s and "about" not in s
        for m in s["matches"]:
            assert m["value"].lower() in mine | needs, m
    r = client.get("/network/search?q=arduino", headers=demo_headers).json()
    assert r and all(any("arduino" in m["value"].lower() for m in s["matches"]) for s in r)
