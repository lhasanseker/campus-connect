# Görevler ( [x] = geliştirildi ve doğrulandı )

## P0
- [x] Ortam, iskelet, dokümanlar, AI yöntemi doğrulama
- [x] Backend: modeller, auth (alan adı kontrolü, bcrypt, JWT)
- [x] Backend: profil GET/PUT, başka profil GET
- [x] Backend: proje CRUD (sahiplik kontrolü)
- [x] Sentetik veri: öğrenciler, projeler, e-postalar + seed
- [x] AI: embedding_service (+TF-IDF yedeği)
- [x] AI: email_analyzer (alan çıkarma, özet, kategori)
- [x] AI: announcement_matcher (skor, uygunluk, gerekçe)
- [x] AI: network_matcher (ortak ilgi/teknoloji/proje, gerekçe)
- [x] Arama + Türkçe sıralama
- [x] Demo e-posta import endpoint
- [x] Backend pytest
- [x] Mobil: tema, bileşenler, API katmanı, oturum
- [x] Mobil: giriş, kayıt, onboarding
- [x] Mobil: sekmeler (Duyurular, Network) + sağ üst avatar
- [x] Mobil: duyurular Tümü/Kişiselleştirilmiş + kart + detay + orijinal metin
- [x] Mobil: demo e-posta aktarma
- [x] Mobil: network öneriler + arama + öğrenci profili + mailto/kopyala
- [x] Mobil: kendi profilim, profil düzenleme, proje ekle/düzenle/sil
- [x] Uçtan uca demo senaryoları doğrulama (headless Chrome + Expo Web; gerçek telefonda test edilmedi)

## P1
- [x] Tamamlayıcı yetkinlik eşleştirmesi 
- [x] Kaydedilen duyurular 
- [x] Okundu/okunmadı 
- [x] Acil / süresi geçmiş etiketleri, son tarih önceliği
- [x] AI ölçüm scripti + sonuçlar (docs/EVAL_RESULTS.md)

## P2
- [x] Tekrarlanan duyuru tespiti (backend, embedding ≥0.92)
- [x] Kategori filtresi
- [x] Hazır e-posta konu/taslak (mailto, kullanıcı onayıyla)
- [x] Başlatma scripti (start.ps1)

## v2 Arayüz/İşlev Güncellemeleri (PROJECT.md Ek B) — hepsi doğrulandı
- [x] Duyurular: başvuru bağlantısı bölümü kaldırıldı, orijinal e-postada tıklanabilir bağlantılar, açıklama metinleri kaldırıldı
- [x] Aranabilir fakülte / fakülteye bağlı bölüm / sınıf (Hazırlık–6) seçimi (+ akademik veri seti)
- [x] Kişisel etiketler yalnızca "Kendin ekle" (ekle/kaldır, boş/tekrar engeli)
- [x] Fırsat tercihleri UI + eşleştirmeden kaldırıldı, ağırlıklar yeniden dağıtıldı
- [x] İş birliği: 12 sabit seçenek, "açık değilim" dışlayıcı (frontend + backend)
- [x] GitHub alanı kaldırıldı
- [x] Kaydedilmemiş değişiklik modalı (Kaydet/Vazgeç, geri alınan değişiklikte uyarı yok)
- [x] Kompakt profil görünümü (ortak bileşen)
- [x] Proje formu: placeholder, duruma bağlı bağlantı (frontend + backend), serbest teknoloji/yetkinlik
- [x] Network: sade kartlar (yalnızca eşleşen alanlar), "N sonuç bulundu"

## v3 Arayüz revizyonu (premium tasarım sistemi) — doğrulandı
- [x] Merkezi tema: beyaz zemin, siyah/lacivert/antrasit/gri; tipografi, spacing, radius, gölge, ikon ve animasyon tokenları (`constants/theme.ts`)
- [x] Emojiler tamamen kaldırıldı; tek ikon seti: Feather (`@expo/vector-icons`, Expo Go'da hazır)
- [x] Yüzen yarı saydam alt navigasyon (kayan seçim göstergesi), segment kontrol (kayan gösterge, 200 ms)
- [x] Duyuru kartları ve detay: nötr kategori, tek tip başlık, outline meta ikonları, sade gerekçe yüzeyi, küçük uyum skoru
- [x] Network: arama çubuğu, düz metin eşleşme grupları, Profili Gör (ikincil) / E-posta ile Ulaş (ana) hiyerarşisi
- [x] Portfolyo tarzı profil (kendi + başka öğrenci), proje kartları, bordo çıkış/silme
- [x] Skeleton yükleme, ikonlu boş/hata durumları, odak vurgulu formlar
