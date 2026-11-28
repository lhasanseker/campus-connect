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
