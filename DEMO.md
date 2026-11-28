# Jüri Demo Senaryoları

**Demodan önce:** `.\start.ps1 -Web -Reset` (DB'yi sıfırlar, 30 sentetik e-postayı yeniden analiz eder). Telefon için `-Web` olmadan çalıştırıp Expo Go ile QR okutun.
Demo hesabı: `elif.yilmaz@ogr.kampus.test` / `Demo1234!` (Bilgisayar Müh. 3. sınıf, React Native geliştiricisi, KampüsYemek projesi için backend ekip arkadaşı arıyor).
Diğer tüm sentetik hesapların şifresi de `Demo1234!` (ör. `mert.kaya@…`, `can.demir@…`).

## 1. Duyuru kaçırma (Senaryo 1–2)
1. Duyurular → **✨ Kişiselleştirilmiş**: kartlarda AI özeti, tarih/yer/son başvuru, uyum skoru ve "Neden önerildi?".
2. **📥 Demo: e-posta aktar** → "Otonom Robot Yarışması 2027" → **Aktar & analiz et**. Analiz o anda çalışır (~50-200 ms). Başlık, kategori, tarih (23 Ocak 2027 10:00), yer, son başvuru (5 Ocak 2027) ve koşullar çıkarılır.
3. "Mobil Uygulama Geliştirici Stajyer Alımı" örneğini aktarın → Elif'in kişiselleştirilmiş akışına girer (React Native, Staj tercihi).
4. Bir karttan **Detaylar** → "Orijinal e-posta" → **Göster**: özet ile orijinal metni karşılaştırın, kısalma oranı ve analiz yöntemi görünür.
5. Uygunluk: Tümü'nde "Yazılım Stajı Programı" kartında "⚠ Yalnızca 4. sınıf" uyarısı var; 3. sınıf Elif'in kişiselleştirilmiş akışında yok.

## 2. Dinamik kişiselleştirme (Senaryo 3)
1. Sağ üst avatar → **Profili düzenle** → İlgi alanlarına "Kendin ekle" ile **Robotik**, teknolojilere **Arduino** yazıp ekleyin → Kaydet. (Kaydetmeden geri dönerseniz "Kaydedilmemiş değişiklikler" uyarısı çıkar.)
2. Kişiselleştirilmiş: "Arduino ile Robotik Atölyesi", "Teknofest Robotik…" ve aktarıldıysa "Otonom Robot Yarışması" yeni olarak görünür.
3. Network: Kerem, Mert, Emre gibi Arduino/robotik öğrencileri öneriler arasında belirir ("İkiniz de Robotik, Arduino ile ilgileniyorsunuz").

## 3. Keşif ve iletişim (Senaryo 4–5)
1. Network → arama: **React Native** → "9 sonuç bulundu"; Türkçe alfabetik: Ahmet, Can, Çağla, İrem, Kerem, Melis, Ömer, Şule, Umut. Kartlarda yalnızca sorguyla eşleşen alanlar görünür.
2. **Profili Gör** → yetkinlikler, projeler, aranan ekip arkadaşları.
3. **✉ E-posta ile Ulaş** → cihazın e-posta uygulaması hazır konu/taslakla açılır (otomatik gönderim yok). Açılamazsa adres panoya kopyalanır; **Kopyala** butonu da var.

## 4. Tamamlayıcı yetkinlik
Network önerilerinin başında Hakan ve Can; kartlarında yeşil **🧩 Backend geliştirme, 🧩 Laravel, 🧩 REST API** (Elif'in projesinin aradığı yetkinlikler) ve ortak ilgi alanları. Kartlar yalnızca eşleşen alanları gösterir.

## 5. Profil ve proje (Senaryo 6)
Profilim → **+ Proje Ekle** → başlık, teknoloji, "Ekip arkadaşı arıyorum" → kaydet; projeye dokunup düzenle/sil.

## Sunumda söylenecek dürüst notlar
- E-posta analizi LLM değil: kural/regex ile bilgi çıkarma + çok dilli embedding modeli (`paraphrase-multilingual-MiniLM-L12-v2`, yerel, ücretsiz) ile özet seçimi, kategori ve eşleştirme. Ölçümler: `docs/EVAL_RESULTS.md`.
- Özetler extractive'dir (e-postadaki en temsil edici cümle seçilir), yeni cümle üretilmez.
- Uyum yüzdesi algoritmik profil uyum skorudur, başarı olasılığı değildir. Tüm veriler sentetiktir.
- Alan adı kontrolü e-posta sahipliğini doğrulamaz (ürün aşamasında doğrulama e-postası/SSO gerekir).
