# Teknik Kararlar

| # | Karar | Neden |
|---|---|---|
| D1 | Yerel LLM (Ollama/Qwen) **kullanılmıyor** | Ollama kurulu değil, model yok; indirme ~1.6 MB/s → ~3 GB ≈ 30 dk > 20 dk bütçesi |
| D2 | E-posta analizi = regex/kural + embedding tabanlı extractive özet + zero-shot kategori | LLM'siz ama gerçek AI; halüsinasyon yok (bulunamayan → null) |
| D3 | Embedding: `paraphrase-multilingual-MiniLM-L12-v2` (CPU, ~470 MB, HF cache'de) | Türkçe destekli, warm load 5.8 sn, encode ms düzeyinde |
| D4 | Yedek: TF-IDF char n-gram + cosine, `/health.ai_mode` ile görünür | Model yüklenemezse uygulama çalışmaya devam eder |
| D5 | Python 3.12 venv `C:\Users\hasan\.venvs\campus-connect` | 3.14'te torch riski; OneDrive senkronunu önlemek |
| D6 | E-posta alan adı `ogr.kampus.test` (env: ALLOWED_EMAIL_DOMAIN) | `.test` ayrılmış TLD, gerçek kurum olamaz |
| D7 | bcrypt + PyJWT HS256, 7 gün | Basit, güvenli |
| D8 | Tüm çoklu profil alanları tek `profile_tags` tablosunda | Şema sadeleştirme |
| D9 | `/demo/*` yalnızca `DEMO_MODE=true` iken kayıtlı | Demo endpoint ürün ortamına açık kalmaz |
| D10 | Network önerileri istek anında hesaplanır; embedding'ler bellekte metin-hash önbelleğinde | 30 öğrenci için hızlı; profil değişince otomatik yeni hash |
| D11 | Arama AI kullanmaz; Türkçe normalize + Türkçe alfabe sıralaması | Gereksinim 9.3 |
| D12 | Token: native SecureStore, web localStorage | Expo Web demo yedeği |
| D13 | Tamamlayıcı yetkinlikte yalnızca normalize tam eşleşme veya cos > 0.93; bonus = min(1, n/3)·45 | Model "Backend"↔"Frontend" 0.88 benzer buldu → yanlış gerekçe üretiyordu |
| D14 | `HF_HUB_OFFLINE=1` varsayılan | Demo sırasında internet gerektirmesin (model önbellekte) |
| D15 | Kişiselleştirilmiş akış: eşik 38, son başvurusu geçmişler ve tekrarlar hariç, ≤7 gün kalanlara +8 | Gereksinim 7.2/7.7; eşik seed verisinde elle denenerek seçildi |
| D16 | Mobil tek `ui.tsx` bileşen dosyası, ek UI kütüphanesi yok; tab ikonları emoji | Bağımlılık ve kurulum süresi |
| D18 | v2: Fırsat tercihleri kaldırıldı; ağırlıklar ilgi .30, yetkinlik+teknoloji .30, akademik .20, proje .12, kariyer/öğrenme .08 | Kullanıcı kararı; kaldırılan %15 orantılı dağıtıldı. Ölçüm sonrası: beklenen duyurular 8/8, dışarıda kalması gerekenler 6/6 (değişmedi) |
| D19 | v2: Sınıf 0=Hazırlık…6; eski 5=YL/6=Doktora anlamı kaldırıldı; analizörde "lisansüstü"→5/6 eşlemesi silindi | Tıp vb. 6 yıllık programlar |
| D20 | v2: Eski iş birliği değerleri açılışta yeni sabitlere taşınır (`_migrate_collab`), DB sıfırlanmaz; fırsat etiketleri DB'de kalır ama kullanılmaz | Veri kaybı olmasın |
| D21 | v2: Kart eşleşmeleri backend'de üretilir (`StudentCard.matches`) | Sabit değil; gerçek profil karşılaştırması/arama sonucu |
| D17 | Embedding önbelleği yalnızca bellekte (DB tablosu yok) | 30 duyuru + 26 profil birkaç saniyede yeniden hesaplanıyor |
