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
- [ ] Mobil: tema, bileşenler, API katmanı, oturum
- [ ] Mobil: giriş, kayıt, onboarding
- [ ] Mobil: sekmeler (Duyurular, Network) + sağ üst avatar
- [ ] Mobil: duyurular Tümü/Kişiselleştirilmiş + kart + detay + orijinal metin
- [ ] Mobil: demo e-posta aktarma
- [ ] Mobil: network öneriler + arama + öğrenci profili + mailto/kopyala
- [ ] Mobil: kendi profilim, profil düzenleme, proje ekle/düzenle/sil
- [ ] Uçtan uca demo senaryoları doğrulama

## P1
- [x] Tamamlayıcı yetkinlik eşleştirmesi (backend)
- [x] Kaydedilen duyurular (backend)
- [x] Okundu/okunmadı (backend)
- [ ] Acil / süresi geçmiş etiketleri, son tarih önceliği
- [ ] AI ölçüm scripti + sonuçlar

## P2
- [x] Tekrarlanan duyuru tespiti (backend, embedding ≥0.92)
- [ ] Kategori filtresi
- [ ] Hazır e-posta konu/taslak
- [ ] Başlatma scripti
