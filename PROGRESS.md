# PROGRESS — gerçek durum

**Aktif aşama:** 5 — Entegrasyon, test, sunuma hazırlık
**Aktif görev:** Yok — v3 premium arayüz revizyonu tamamlandı. Sıradaki: Expo Go ile telefonda görsel kontrol, sunum provası
**Son güvenli commit:** `git log --oneline -1` ile bakın (bu dosya her commit'te güncellenir)
**AI modeli:** `paraphrase-multilingual-MiniLM-L12-v2` (sentence-transformers 5.x, torch 2.15 CPU, HF cache'de; `HF_HUB_OFFLINE=1` varsayılan)
**Alternatif AI:** Yerel LLM yok. E-posta analizi = regex/kural + embedding extractive özet + embedding/anahtar kelime zero-shot kategori. Model yüklenemezse otomatik TF-IDF (char n-gram) yedeği.

## Tamamlanan (doğrulandı)
- Backend: kayıt/giriş (alan adı `ogr.kampus.test`, bcrypt, JWT), profil GET/PUT, başka profil (iletişim görünürlüğü), proje CRUD + sahiplik (403)
- AI: e-posta analizörü, duyuru eşleştirme (ağırlıklar PROJECT.md §10.3, uygunluk ayrı), network eşleştirme (§10.4 + tamamlayıcı), tekrar tespiti (embedding ≥0.92)
- Arama: Türkçe normalize + Türkçe alfabetik; kendisi ve gizli profiller hariç
- Demo: `/demo/emails/samples`, `/demo/emails/import` (yalnızca DEMO_MODE) + mobil demo ekranı
- Sentetik veri: 26 öğrenci, 18 proje, 30 e-posta (+4 demo posta kutusu) — `backend/seed/`
- Mobil (Expo SDK 58, Expo Router): giriş, kayıt, onboarding, 2 sekme + sağ üst avatar, duyurular (Kişiselleştirilmiş/Tümü, kategori filtresi, kaydet, okundu, acil/süresi geçmiş etiketi), detay + orijinal e-posta + skor dağılımı, kaydedilenler, network (öneri + arama), öğrenci profili, mailto + kopyala + hazır taslak, profilim, profil düzenleme, proje ekle/düzenle/sil, çıkış
- `start.ps1`, `DEMO.md`, `docs/EVAL_RESULTS.md`

## v3 arayüz revizyonu — tamamlandı
- Yalnızca UI/UX: backend, AI ve API değişmedi. Yeni bağımlılık: `@expo/vector-icons` (Expo Go içinde var, native build gerekmez).
- Network kartı v2 kuralını korur (yalnızca eşleşen bilgiler) ama düz metin gruplar halinde; API değişmediği için kartta "hakkında" yok, profil ekranında var.
- Headless Chrome: giriş, duyurular, network, arama (9 sonuç, Türkçe sıra), öğrenci profili, detay, profil düzenleme + kaydedilmemiş değişiklik modalı + proje formu tekrar geçti; konsol hatası yok.
- Özel alt navigasyon: bu expo-router sürümünde `tabBar` prop'larında `navigation` gelmiyor → `router.navigate` yedeği.

## v2 (PROJECT.md Ek B) — tamamlandı
- Headless Chrome E2E (yeni Metro paketi): fakülte araması ("m"→Mimarlık+Mühendislik, "müh"→yalnız Mühendislik), fakülte değişince bölüm temizleme, Tıp bölüm filtresi, Hazırlık/6. sınıf, serbest etiket tekrar engeli, kaydedilmemiş değişiklik modalı (Vazgeç ve Kaydet yolları, geri alınan değişiklikte uyarı yok), proje bağlantısı görünürlüğü, "9 sonuç bulundu", sade kartlar, GitHub/fırsat yok — hepsi geçti.

## Son test sonuçları
- `pytest`: **19/19 geçti** (backend, v2 testleri dahil)
- `npx tsc --noEmit`: hatasız · `expo export --platform web`: başarılı
- Headless Chrome E2E (Expo Web + gerçek backend): giriş, kişiselleştirilmiş/tümü, network, "React Native" araması (9 sonuç, doğru Türkçe sıra), öğrenci profili, detay, demo e-posta aktarma (S1), profile Robotik+Arduino ekleme → 3 yeni robotik duyuru + network değişimi (S3), yeni kayıt → onboarding → proje ekleme (S6). Konsol hatası yok.
- AI ölçüm: bkz. `docs/EVAL_RESULTS.md` (10 e-postalık sentetik set: tarih/saat/son başvuru/konum 10/10, kategori 9/10, uydurmama 17/17; eşleştirme 8/8, 6/6, öneri 6/6)

## Eksik / bilinmeyen
- **Expo Go ile gerçek telefonda test edilmedi** (kampüs Wi-Fi izolasyonu riski → Expo Web yedeği hazır)
- Özetler extractive; kısa e-postalarda kısalma oranı düşük (~%19)
- Yalnızca sentetik veriyle ölçüldü; ölçüm seti kurallar ayarlanırken görüldü (iyimser olabilir)

## Bilinen hatalar
- "Akademik Takvim Değişikliği" gibi "akademik" kelimeli genel duyurular "Akademik projeler" kategorisine düşebiliyor
- Konum çıkarımı, cümle başındaki büyük harfli kelimeyi bazen konuma dahil edebilir

## Çalıştırma
`.\start.ps1 -Web -Reset` — ayrıntı README.md. Demo öncesi mutlaka `-Reset` (E2E testleri demo hesabının profilini değiştirir).

## Devam eden değişiklikler
- Yok (çalışma ağacı commit'li olmalı; `git status` kontrol edin)

## Ajan devri notları
- Ev dizini (C:\Users\hasan) ayrı bir git deposu; proje kendi deposunda: `campus-connect/.git`.
- venv OneDrive dışında; yeniden kurmayın. Backend'i yeniden başlatmadan kod değişiklikleri yüklenmez (`--reload` kullanılmıyor).
- Analizör değişirse `python -m seed.seed --reset` ile DB'yi yeniden üretin, sonra `pytest` ve `python -m eval.eval_ai`.
- Kısa terimlerde embedding "Backend"/"Frontend"i 0.88 benzer buluyor → tamamlayıcı eşleşmede eşik 0.93 (DECISIONS D13).
