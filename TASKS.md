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
