# CampusConnect AI — Mimari

## 1. Genel Bakış

```
┌──────────────────────────┐        HTTP/JSON (Bearer JWT)        ┌───────────────────────────────┐
│ mobile/ (Expo SDK 58)    │ ───────────────────────────────────▶ │ backend/ (FastAPI, Python 3.12)│
│ React Native + TS        │                                      │  routers → services → ai       │
│ Expo Router (tabs+stack) │ ◀─────────────────────────────────── │  SQLAlchemy 2 → SQLite         │
│ Expo Go / Expo Web       │                                      │  embedding_service (MiniLM)    │
└──────────────────────────┘                                      └───────────────────────────────┘
```

Tek süreçli monolit backend, tek SQLite dosyası, tek mobil uygulama. Docker/mikroservis yok.

## 2. Ortam (PHASE 0 ölçümleri)

| Bileşen | Bulunan | Karar |
|---|---|---|
| OS | Windows 11 Home | — |
| CPU / RAM | i9-14900HX (24 çekirdek) / 15.6 GB | CPU üzerinde embedding yeterli |
| GPU | RTX 4060 Laptop 8 GB | Kullanılmıyor (CUDA torch ~2.5 GB indirme, gereksiz) |
| Disk | C: 82.8 GB boş | Yeterli |
| İnternet | ~1.6 MB/s (25 MB / 15.4 sn) | Büyük indirmelerden kaçın |
| Python | 3.14 (varsayılan), 3.13, 3.12, Anaconda 3.12 | **3.12 venv** (torch tekerlek uyumu); venv OneDrive dışında: `C:\Users\hasan\.venvs\campus-connect` |
| Node / npm | 24.15 / 11.12 | Expo SDK 58 |
| Git | 2.56 | Proje kendi deposunda (`campus-connect/.git`) |
| Ollama | Kurulu değil, model yok | Yerel LLM elendi (bkz. §4) |
| Ağ | Wi-Fi 10.242.43.42 | Kampüs ağında istemci izolasyonu riski → Expo Web yedeği |

## 3. Backend Katmanları

```
backend/
  app/
    main.py            FastAPI app, CORS, router kaydı, startup (DB create + model warmup)
    config.py          .env okuma: SECRET_KEY, ALLOWED_EMAIL_DOMAIN, DEMO_MODE, DB_URL, AI_MODE
    db.py              engine, SessionLocal, Base, get_db
    models/            SQLAlchemy modelleri (§5)
    schemas/           Pydantic istek/yanıt şemaları (API_CONTRACT.md ile birebir)
    routers/           auth, profile, projects, announcements, network, demo
    services/          profile_service (profil → metin/etiket), search_service (Türkçe normalize + sıralama)
    ai/
      embedding_service.py      model yükleme, encode, önbellek, TF-IDF yedeği
      email_analyzer.py         e-posta → yapılandırılmış duyuru
      announcement_matcher.py   duyuru ↔ profil skoru + uygunluk + gerekçe
      network_matcher.py        profil ↔ profil skoru + tamamlayıcılık + gerekçe
    security/          hashing (bcrypt), jwt (PyJWT HS256), deps (get_current_user)
  seed/                students.json, projects.json, emails.json, seed.py
  tests/               pytest + FastAPI TestClient
```

## 4. AI Tasarımı

### 4.1 Seçim gerekçesi
- **Yerel LLM (Ollama + qwen2.5:3b vb.)**: ~1 GB kurulum + ~2 GB model ≈ 30 dk indirme. Gereksinim 10.1'deki 15-20 dk sınırını aşıyor → **elendi**. Ayrıca 3B modelin Türkçe JSON çıkarımında halüsinasyon riski, "eksik bilgi uydurulmamalı" kuralıyla çelişiyor.
- **Ana yöntem:** `sentence-transformers` + `paraphrase-multilingual-MiniLM-L12-v2` (~470 MB, CPU, Türkçe destekli). Bütün AI işlemleri bu tek embedding altyapısını paylaşır (gereksinim 10).
- **Yedek:** scikit-learn TF-IDF (char_wb 3-5 gram) + cosine. Model yüklenemezse otomatik devreye girer; `ai_mode` alanı `/health` ve uygulamada görünür. TF-IDF eş anlamlıları/çeviriyi yakalayamaz — bu açıkça belirtilecek.

### 4.2 E-posta analizi (`email_analyzer.py`) — hibrit, LLM'siz
| Alan | Yöntem |
|---|---|
| title | Konu satırı temizleme; yoksa gövdedeki etkinlik adı kalıbı (Büyük harfli n-gram + "Hackathonu/Semineri/Programı/Bursu…") |
| summary | **Embedding tabanlı extractive özet**: cümleler → embedding; skor = cos(cümle, doküman merkezi) + cos(cümle, başlık) + bilgi yoğunluğu bonusu; en iyi 1-2 cümle, orijinal sırayla, kısaltılmış |
| category | **Zero-shot**: e-posta embedding'i ↔ 10 kategori prototip açıklamasının embedding'i + anahtar kelime kanıtı (ağırlıklı toplam). Güven düşükse "Genel üniversite duyuruları" |
| sender | `From` başlığı / imza satırı ("… Koordinatörlüğü", "… Başkanlığı", "… Kulübü") |
| event_date / event_time | Regex: `20 Aralık 2026`, `20.12.2026`, `20/12/2026`, `20 Aralık`; saat `10.00`, `10:00`, `saat 14`. Son başvuru bağlamındaki tarihler hariç |
| deadline | Tarihin ±N karakter yakınında "son başvuru", "başvurular … sona erecek", "… tarihine kadar", "son gün" |
| location | Kalıplar: "… Blok", "Salon", "Amfi", "Derslik", "Konferans Salonu", "Kampüs", "çevrimiçi/online/Zoom/Teams" |
| target_audience | "… öğrencilerine yönelik", "… öğrencileri başvurabilir", "tüm öğrenciler" |
| requirements | Koşul cümleleri: "en az", "GNO", "şart", "gerekmektedir", "zorunlu", "sınıf öğrencisi olmak" |
| eligibility (iç alan) | Zorunlu sınıf/fakülte/bölüm kısıtları ("yalnızca 4. sınıf", "3. ve 4. sınıf", "Mühendislik Fakültesi öğrencileri") → `eligible_grades`, `eligible_faculties` |
| tags | Etiket sözlüğü (profil seçenekleri) eşleşmesi + embedding ile en benzer sözlük terimleri (eşik üstü) |
| application_url | URL regex; yoksa `null` |

Bulunamayan alan **null** döner; hiçbir alan tahminle doldurulmaz. Sonuç `announcements` tablosuna yazılır (`analysis_method`, `analysis_ms` ile). Analiz yalnızca e-posta içeri aktarılırken çalışır (gereksinim 10.6).

### 4.3 Duyuru eşleştirme (`announcement_matcher.py`)
- Profil alan grupları metne çevrilir ve embedding'lenir (profil hash'iyle önbellek; profil değişince yeniden).
- Grup skoru = 0.6·cos(grup metni, duyuru metni) (eşikten ölçeklenmiş) + 0.4·etiket örtüşmesi.
- Ağırlıklar (gereksinim 10.3): İlgi .25, Yetkinlik+Teknoloji .25, Akademik uygunluk .20, Fırsat tercihi .15, Projeler .10, Kariyer .05. Hobi/öğrenme hedefi/dil ilgili gruplara ek sinyal.
- **Uygunluk kontrolü skordan ayrı:** `eligible=false` ise kişiselleştirilmişte "başvuru fırsatı" olarak önerilmez (kartta "Koşul: yalnızca 4. sınıf" uyarısı).
- Akademik zorunlu duyuru (bölüm/sınıfa doğrudan) eşikten bağımsız eklenir.
- Kişiselleştirilmiş eşik: skor ≥ 0.35 (testte ayarlanacak); sıralama = skor + yaklaşan son başvuru bonusu.
- Gerekçe: en çok katkı veren 2 grup + örtüşen etiketler → "Robotik ve Python ilgi alanlarınla eşleşiyor; hackathon tercihin var."

### 4.4 Network eşleştirme (`network_matcher.py`)
- Ağırlıklar (10.4): İlgi .25, Teknoloji .25, Proje benzerliği .20, Yetkinlik .15, Öğrenme hedefi .10, Hobi .05.
- **Tamamlayıcılık (P1):** A'nın ihtiyacı (aranan yetkinlikler + öğrenme hedefleri + "ekip arkadaşı arıyorum") ↔ B'nin yetkinlik/teknolojileri (embedding + etiket); B "iş birliğine açık" ise bonus. Ayrı skor ve ayrı gerekçe.
- Kullanıcının kendisi hariç; "Şu anda müsait değilim" olanlar sona.
- Skor "profil uyum skoru" olarak etiketlenir, olasılık değildir.

### 4.5 Arama (`search_service.py`) — AI kullanmaz
- Türkçe normalize: `İ→i`, `I→ı`, sonra `lower()`; aksan korunur (ç, ğ, ı, ö, ş, ü).
- Kapsam: ad-soyad, fakülte, bölüm, tüm profil etiketleri, proje başlık/açıklama/teknoloji/aranan yetkinlik. Alt dize eşleşmesi.
- Sıralama: Türkçe alfabe anahtarı `a b c ç d e f g ğ h ı i j k l m n o ö p r s ş t u ü v y z` (ad, sonra soyad).

### 4.6 Önbellek
- `embedding_cache` tablosu: `(text_hash PK, model, vector BLOB)` → yeniden başlatmada tekrar hesaplama yok.
- Bellek içi LRU + DB. Duyuru embedding'i analiz anında; profil embedding'leri profil güncellendiğinde ya da ilk istekte.

## 5. Veritabanı Şeması (SQLite)

```
users(id PK, first_name, last_name, email UNIQUE, password_hash, created_at)
profiles(user_id PK/FK, faculty, department, grade INT(1-6; 5=Y.Lisans,6=Doktora),
         about, career_goals, github_url, linkedin_url,
         contact_visible BOOL, profile_visible BOOL, completed BOOL, updated_at)
profile_tags(id PK, user_id FK, tag_type, value)
   tag_type ∈ {interest, hobby, skill, ability, technology, learning, opportunity, language, collab}
   language değeri "İngilizce B2" biçiminde; collab değerleri 5.11'deki sabitler
projects(id PK, user_id FK, title, description, status ∈ {idea, in_progress, done},
         url NULL, looking_for_teammates BOOL, created_at, updated_at)
project_technologies(id PK, project_id FK, value)
project_required_skills(id PK, project_id FK, value)
emails(id PK, subject, sender, body, received_at, analysis_status ∈ {pending, done, failed})
announcements(id PK, email_id FK UNIQUE, title, summary, category, sender,
              event_date NULL, event_time NULL, location NULL, deadline NULL (ISO date),
              target_audience NULL, requirements NULL, tags JSON, application_url NULL,
              eligible_grades JSON NULL, eligible_faculties JSON NULL,
              analysis_method, analysis_ms, created_at)
saved_announcements(user_id, announcement_id, saved_at)  PK(user_id, announcement_id)
announcement_reads(user_id, announcement_id, read_at)    PK(user_id, announcement_id)
embedding_cache(text_hash PK, model, dim, vector BLOB)
```

Sadeleştirmeler: profil zorunlu alanları `profiles`'ta, tüm çoklu alanlar tek `profile_tags` tablosunda. Network önerileri tabloya yazılmaz, istekte hesaplanır (30 öğrenci için ms düzeyinde).

## 6. Güvenlik
- bcrypt (12 tur) hash; JWT HS256, 7 gün geçerlilik, `SECRET_KEY` `.env`'den.
- E-posta: regex + `@{ALLOWED_EMAIL_DOMAIN}` son eki; küçük harfe çevrilerek benzersizlik.
- Tüm endpointler (auth hariç) Bearer token ister; proje düzenle/sil sahiplik kontrolü (403).
- `contact_visible=false` ise başkalarına e-posta `null` döner; `profile_visible=false` ise network/aramada gösterilmez.
- `/demo/*` yalnızca `DEMO_MODE=true` iken router'a eklenir.
- `.env`, `*.db`, venv, `node_modules` Git dışı.

## 7. Mobil Mimari
```
mobile/
  app/
    _layout.tsx               AuthProvider, Stack, oturum yönlendirmesi
    (auth)/login.tsx, register.tsx
    onboarding.tsx            ilk profil
    (tabs)/_layout.tsx        2 sekme + sağ üst profil avatarı
    (tabs)/index.tsx          Duyurular (Tümü / Kişiselleştirilmiş, kaydedilenler simgesi)
    (tabs)/network.tsx        arama + öneriler
    announcement/[id].tsx     detay + orijinal e-posta
    saved.tsx                 kaydedilenler
    student/[id].tsx          başka öğrenci profili
    profile/index.tsx, edit.tsx
    project/new.tsx, [id].tsx
  components/  Avatar, Chip, TagInput, Card, ScoreBadge, EmptyState, ErrorState, Loading, Button, TextField
  services/    api.ts (fetch + token), storage.ts (SecureStore / web localStorage)
  hooks/       useAuth, useApi
  types/       api.ts (API_CONTRACT ile birebir)
  constants/   theme.ts (palet), options.ts (hazır etiket seçenekleri)
```
- Ek UI kütüphanesi yok; `StyleSheet` + ortak bileşenler.
- API adresi `EXPO_PUBLIC_API_URL` (varsayılan `http://<LAN IP>:8000`; web'de `http://localhost:8000`).
- Token: native `expo-secure-store`, web `localStorage` (Expo Web demo yedeği).
- İletişim: `Linking.openURL('mailto:...')`, başarısızsa `expo-clipboard` ile kopyala.
