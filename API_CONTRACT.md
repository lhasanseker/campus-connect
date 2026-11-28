# CampusConnect AI — API Sözleşmesi (v1)

- Base URL: `http://<host>:8000` · JSON · UTF-8 · Swagger: `/docs`
- Yetkilendirme: `Authorization: Bearer <access_token>` (`/auth/*` ve `/health` hariç tüm endpointler)
- Tarihler: `YYYY-MM-DD` (ISO), saatler `HH:MM`, zaman damgaları ISO 8601.
- Bu dosya değişirse `backend/app/schemas` ve `mobile/types/api.ts` birlikte güncellenir.

## Hata biçimi
```json
{ "detail": "Türkçe açıklayıcı mesaj" }
```
| Kod | Anlam |
|---|---|
| 400 | Doğrulama/iş kuralı hatası (ör. alan adı izinli değil, şifreler uyuşmuyor) |
| 401 | Token yok/geçersiz/süresi dolmuş, hatalı giriş |
| 403 | Yetki yok (başkasının projesi) |
| 404 | Kayıt bulunamadı veya görünür değil |
| 409 | E-posta zaten kayıtlı |
| 422 | Şema doğrulama (FastAPI varsayılanı) |

## Ortak tipler

```ts
type TagType = "interest"|"hobby"|"skill"|"ability"|"technology"|"learning"|"opportunity"|"language"|"collab";

type UserPublic = { id: number; first_name: string; last_name: string; email: string };

type Profile = {
  user_id: number;
  first_name: string; last_name: string;
  email: string | null;              // contact_visible=false ve başkasıysa null
  faculty: string | null; department: string | null; grade: number | null;   // 0=Hazırlık, 1-6. sınıf (v2)
  about: string | null; career_goals: string | null;
  linkedin_url: string | null;              // v2: github_url kaldırıldı
  contact_visible: boolean; profile_visible: boolean;
  completed: boolean;                // zorunlu alanlar dolu mu
  interests: string[]; hobbies: string[]; skills: string[]; abilities: string[];
  technologies: string[]; learning: string[];   // v2: opportunities kaldırıldı
  languages: string[];               // "İngilizce B2"
  collab: string[];                  // v2: yalnızca 12 sabit seçenek (app/vocab.py COLLAB_OPTIONS); 'Şu anda iş birliğine açık değilim' tek başına
  projects: Project[];
};

type ProjectStatus = "idea" | "in_progress" | "done";
type Project = {
  id: number; user_id: number; title: string; description: string;
  status: ProjectStatus; url: string | null;
  looking_for_teammates: boolean;
  technologies: string[]; required_skills: string[];
  created_at: string; updated_at: string;
};

type Announcement = {
  id: number; email_id: number;
  title: string; summary: string; category: string; sender: string | null;
  event_date: string | null; event_time: string | null; location: string | null;
  deadline: string | null; target_audience: string | null; requirements: string | null;
  tags: string[]; application_url: string | null;
  received_at: string;
  is_read: boolean; is_saved: boolean;
  deadline_status: "none" | "open" | "soon" | "passed";   // soon = ≤ 7 gün
  duplicate_of: number | null;       // tekrar eden duyuru ise asıl duyurunun id'si (listelerde gizlenir)
  match: Match | null;               // filter=all'da da hesaplanır (varsa)
};

type Match = {
  score: number;                     // 0-100, "profil uyum skoru" (olasılık değildir)
  eligible: boolean;                 // zorunlu koşullar ayrı kontrol
  eligibility_note: string | null;   // "Yalnızca 4. sınıf öğrencilerine açık"
  reasons: string[];                 // Türkçe gerekçe cümleleri
  matched_tags: string[];
  breakdown: Record<string, number>; // grup → 0-100
};

type AnnouncementDetail = Announcement & {
  original_content: string; original_subject: string;
  analysis_method: string;           // ör. "nlp+embedding:paraphrase-multilingual-MiniLM-L12-v2"
  analysis_ms: number;
};

// v2: sade kart — yalnızca eşleşen alanlar
type CardMatch = { type: "interest"|"technology"|"skill"|"ability"|"hobby"|"learning"|"complementary"|"project"|"academic"; value: string };
type StudentCard = {
  user_id: number; first_name: string; last_name: string;
  faculty: string | null; department: string | null; grade: number | null;
  email: string | null;
  matches: CardMatch[];              // öneride: mevcut kullanıcıyla ortak/tamamlayıcı alanlar; aramada: sorguyla eşleşen alanlar (en çok 6)
  match: NetworkMatch | null;        // aramada null
};

type NetworkMatch = {
  score: number;                     // 0-100 profil uyum skoru
  kind: "common" | "complementary";
  reasons: string[];
  common: { interests: string[]; technologies: string[]; skills: string[]; hobbies: string[]; learning: string[] };
  complementary: string[];           // karşılayabileceği ihtiyaçlar
  similar_projects: string[];
};
```

## Endpointler

### `GET /health`
`200 { "status": "ok", "ai_mode": "embedding" | "tfidf", "model": string | null, "demo_mode": boolean, "allowed_domain": string }`

### `POST /auth/register`
İstek:
```json
{ "first_name": "Elif", "last_name": "Yılmaz", "email": "elif.yilmaz@ogr.kampus.test",
  "password": "en-az-8-karakter", "password_confirm": "en-az-8-karakter", "consent": true }
```
Kurallar: e-posta `@{ALLOWED_EMAIL_DOMAIN}` ile bitmeli (400 "Yalnızca üniversite e-posta adresi kabul edilir"), şifre ≥ 8, eşleşmeli, `consent=true` zorunlu (profil görünürlüğü + iletişim onayı), e-posta benzersiz (409).
Yanıt `201`: `{ "access_token": string, "token_type": "bearer", "user": UserPublic, "profile_completed": false }`

### `POST /auth/login`
İstek: `{ "email": string, "password": string }` → `200` aynı yanıt biçimi (`profile_completed` gerçek değer). Hatalı: `401 "E-posta veya şifre hatalı"`.

### `GET /profile/me` → `200 Profile`

### `PUT /profile/me`
İstek (hepsi isteğe bağlı; gönderilen alanlar güncellenir, liste alanları **tamamen değiştirilir**):
```json
{ "first_name": "...", "last_name": "...", "faculty": "...", "department": "...", "grade": 3,
  "about": "...", "career_goals": "...", "github_url": "...", "linkedin_url": "...",
  "contact_visible": true, "profile_visible": true,
  "interests": [], "hobbies": [], "skills": [], "abilities": [], "technologies": [],
  "learning": [], "opportunities": [], "languages": [], "collab": [] }
```
Kurallar: `grade` 0-6 (0=Hazırlık); `collab` sabit seçenekler dışı veya 'açık değilim' + başka seçenek → 422; `github_url`/`opportunities` artık yok sayılır; URL'ler `http(s)://`; etiketler kırpılır, boşlar ve tekrarlar atılır, her biri ≤ 50 karakter. `completed` = ad, soyad, fakülte, bölüm, sınıf dolu.
Yanıt `200 Profile`. Yan etki: kullanıcının profil embedding önbelleği geçersiz kılınır.

### `GET /profiles/{id}` → `200 Profile` (görünür alanlar) · `404` yoksa veya `profile_visible=false`

### Projeler
- `GET /projects/me` → `200 Project[]`
- `POST /projects` istek: `{ "title": string(3-100), "description": string(≤1000), "status": ProjectStatus, "url": string|null, "looking_for_teammates": bool, "technologies": string[], "required_skills": string[] }` → `201 Project`
- `PUT /projects/{id}` aynı gövde (kısmi) → `200 Project` · başkasınınsa `403`
- v2: `status="idea"` iken `url` her zaman `null` kaydedilir ve döner (frontend de bu durumda alanı göstermez)
- `DELETE /projects/{id}` → `204` · başkasınınsa `403`

### Duyurular
- `GET /announcements?filter=all|personalized&category=<ops.>` → `200 Announcement[]`
  - `all`: `received_at` azalan.
  - `personalized`: `match.eligible=true` ve (`score ≥ 38` veya bölüm/fakülteye yönelik genel duyuru) olanlar; son başvurusu geçmişler hariç; sıralama skor + son başvuru yakınlık bonusu (≤7 gün +8, ≤21 gün +3). Uygun olmayanlar listeye girmez.
  - Her iki filtrede de `duplicate_of != null` olan tekrarlar gizlenir.
- `GET /announcements/saved` → `200 Announcement[]` (kaydetme tarihi azalan)
- `GET /announcements/{id}` → `200 AnnouncementDetail` · `404`
- `POST /announcements/{id}/save` → `204` (idempotent) · `DELETE /announcements/{id}/save` → `204`
- `POST /announcements/{id}/read` → `204` (idempotent)

### Network
- `GET /network/recommendations?limit=20` → `200 StudentCard[]` (skor azalan; kendisi ve `profile_visible=false` hariç; `common` ve `complementary` öneriler birlikte, `match.kind` ile ayrılır)
- `GET /network/search?q=React%20Native` → `200 StudentCard[]` (`match=null`, Türkçe alfabetik ad→soyad; büyük/küçük harf ve Türkçe karakter duyarlı normalize; `q` boş/≤1 karakter ise `400`)

### Demo (yalnızca `DEMO_MODE=true`)
- `POST /demo/emails/import` (Bearer gerekli)
  İstek: `{ "subject": string, "sender": string, "body": string }` **veya** `{ "sample_id": string }` (seed/demo_inbox.json'daki henüz aktarılmamış örnek)
  Yanıt `201`: `{ "email_id": number, "announcement": AnnouncementDetail, "match": Match | null }` — e-posta o anda analiz edilir, sonuç DB'ye yazılır, çağıran kullanıcıya göre eşleşme döner.
- `GET /demo/emails/samples` → `200 [{ "sample_id": string, "subject": string, "sender": string, "imported": boolean }]`
- Hata: `404` örnek yok, `409` örnek zaten aktarıldı, `400` özel e-postada konu/metin (≥20 karakter) eksik.
