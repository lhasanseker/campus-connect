# İlerleme

## PHASE 0 — Hazırlık ve ortam kontrolü ✅ (2026-11-28)

**Tamamlanan:** ortam incelemesi, AI yöntemi seçimi (ana: NLP + MiniLM embedding, yedek: TF-IDF; yerel LLM elendi), mimari, DB şeması, API sözleşmesi, klasör yapısı, Git deposu, dokümanlar, Python 3.12 venv + tüm backend/AI bağımlılıkları, Expo SDK 58 iskeleti + router/web/secure-store/clipboard.

**Dosyalar:** `docs/{REQUIREMENTS,ARCHITECTURE,API_CONTRACT,ROADMAP,PROGRESS}.md`, `README.md`, `.gitignore`, `.env.example`, `backend/requirements.txt`, `backend/` klasör iskeleti, `mobile/` (create-expo-app blank-typescript).

**Testler:**
| Test | Sonuç |
|---|---|
| Embedding modeli indirme+ilk yükleme | ✅ 219 sn (tek seferlik) |
| Önbellekten yükleme | ✅ 5.8 sn |
| 3 cümle encode | ✅ 33 ms |
| Anlamsal benzerlik (hackathon↔robotik yarışma / ↔kitap kulübü) | ✅ 0.628 / 0.194 |
| Mobil `tsc --noEmit` | ✅ hata yok |
| `expo export --platform web` | ✅ 6 sn |

**Bilinen sınırlamalar:** yerel LLM yok (e-posta analizi kural + embedding hibriti); Expo Go'nun telefonda kampüs ağında çalışması henüz test edilmedi; npm audit 3 orta seviye uyarı (şablon bağımlılıkları, işlem yapılmadı).

**Sıradaki:** PHASE 1 — Backend ve veritabanı.
