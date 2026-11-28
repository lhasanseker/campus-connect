# CampusConnect AI — Yol Haritası

Toplam geliştirme bütçesi ~165 dk. Her aşama sonunda: testler → `PROGRESS.md` → Git commit → rapor → onay.

| Aşama | Süre | İçerik | Tamamlanma koşulu |
|---|---|---|---|
| **0** Hazırlık | 15 dk | Ortam, AI yöntemi, mimari, şema, sözleşme, iskelet, doküman | Ortam hazır, mimari ve AI ana/yedek yöntemi kesin |
| **1** Backend + DB | 25 dk | FastAPI, SQLite modelleri, bcrypt+JWT, alan adı kontrolü, auth/profil/proje API, sentetik veri (öğrenci, proje, e-posta), Swagger, pytest | Swagger'dan kayıt, giriş, profil düzenleme, proje ekleme |
| **2** Mobil + profil | 30 dk | Expo Router, tema/bileşenler, 2 sekme + sağ üst avatar, giriş, kayıt, onboarding, profil görüntüle/düzenle, proje ekle/düzenle, API katmanı, oturum | Telefon veya Expo Web'de giriş + profil kaydı backend'e yazılıyor |
| **3** Duyurular + AI | 35 dk | embedding_service, email_analyzer, announcement_matcher, seed e-postaların analizi, demo import, Tümü/Kişiselleştirilmiş, kart, gerekçe, detay, orijinal metin; zaman kalırsa kaydet/okundu | Yeni e-posta aktarılınca analiz edilip kart oluyor ve uygun öğrencinin kişiselleştirilmiş akışında görünüyor |
| **4** Network | 35 dk | network_matcher, öneriler + gerekçe, arama + Türkçe sıralama, öğrenci kartı, profil detayı, mailto + kopyala; zaman kalırsa tamamlayıcılık | Profil değişince öneriler değişiyor; "React Native" araması alfabetik; profilden e-posta başlatılıyor |
| **5** Entegrasyon/test | 25 dk | Uçtan uca demo senaryoları, ölçüm seti, güvenlik/yetki kontrolleri, boş/hata/yüklenme durumları, README, son commit | 4 demo senaryosu baştan sona çalışıyor |

## Uygulanabilirlik değerlendirmesi (PHASE 0)
- **Gerçekçi:** P0'ın tamamı 165 dk'da yapılabilir; bağımlılıklar PHASE 0'da önceden kuruldu (zaman tasarrufu ~10 dk).
- **Sıkışık:** Phase 2 (12 ekranın 8'i bu aşamada) ve Phase 3 (analiz motoru). Ekranlar ortak bileşenlerle (TagInput, Card, Chip) hızlandırılacak; proje ekleme ve düzenleme tek form ekranı olacak.
- **Ertelenebilir sıra (süre biterse):** P2 (tekrar birleştirme, kategori filtresi, duyuru araması, e-posta taslağı) → P1 görsel iyileştirmeler → P1 tamamlayıcı yetkinlik → kaydedilenler/okundu.
- **Kesilmeyecek:** gerçek çalışan analiz, kişiselleştirme, arama + Türkçe sıralama, dinamik güncelleme, mailto.

## Zaman açısından riskli özellikler
1. E-posta analizinde serbest metinden konum/hedef kitle çıkarımı (kural kapsamı) → ölçüm setiyle sınırlarını raporla, uydurma yok.
2. Telefon ↔ laptop bağlantısı (kampüs Wi-Fi izolasyonu) → Expo Web yedeği, gerekirse telefon hotspot.
3. Sentetik veri hazırlığı (30 öğrenci / 25 proje / 40 e-posta) → JSON üretimi Phase 1'de, gerekirse 20/15/25'e küçültülür.
4. OneDrive senkronizasyonu `node_modules` üzerinde yavaşlık/kilitlenme → hackathon boyunca senkronizasyonu duraklat.
