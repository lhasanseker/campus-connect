# CampusConnect AI — Gereksinimler (Referans Doküman)

> Slogan: **Doğru insan, doğru fırsat, doğru zaman.**
> Bu dosya ekip tarafından verilen gereksinim metninin tamamını, proje boyunca referans alınacak biçimde düzenlenmiş hâlidir. Gereksinimler kullanıcı onayı olmadan değiştirilmez. PHASE 0'da alınan teknik kararlar ve kapsam uyarlamaları en altta **"Ek A"** bölümündedir.

---

## 1. Proje Bağlamı

- Üniversite yapay zekâ hackathonu. Toplam süre 4 saat, asıl geliştirme ~165 dk.
- Tek geliştirme ajanı: Claude (frontend, backend, veritabanı, AI, entegrasyon, test).
- Hedef: gerçek bir problemi çözen, özgün, modern, ürünleştirilebilir, canlı sunulabilir **mobil** uygulama.
- Uygulama içinde **gerçekten çalışan** AI mekanizmaları olmalı (ek puan).
- Ücretli API yok. Gerçek öğrenci/akademisyen verisi ve gerçek e-posta yok — **tamamen sentetik demo verisi**.
- Gereksiz mimari karmaşıklık, ağır bağımlılık, kapsam dışı özellik, uzun kurulum yok.
- Arayüz dili: **Türkçe**.

## 2. Problem Tanımı

**Problem 1 — Duyuru ve fırsatların gözden kaçması.** E-postayla gelen staj, Erasmus, yurt dışı, hackathon, yarışma, burs, akademik proje, eğitim, sertifika, seminer, konferans, topluluk etkinliği ve genel duyurular yoğun trafikte kaçırılıyor (uzun metin, bilgi yoğunluğu, kaçırılan son başvuru tarihleri).
Çözüm: AI ile e-postaları analiz et → anlaşılır duyuru kartları → profile göre kişiselleştirilmiş fırsatlar.

**Problem 2 — Kampüs içi network eksikliği.** Öğrenciler birbirlerinin yetkinlik, ilgi, hobi ve projelerinden habersiz (ör. mobil geliştiren öğrenci backend desteği bulamıyor).
Çözüm: yetkinlik/proje paylaşılan profiller + AI öğrenci önerileri + anahtar kelime araması.

Ortak kök neden: doğru bilgi doğru kişiyle doğru zamanda buluşmuyor. CampusConnect AI yeni bir sosyal medya değil; akıllı iletişim ve keşif platformudur.

## 3. Genel Yapı

- Mobil öncelikli.
- Alt navigasyonda **yalnızca 2 sekme**: **Duyurular**, **Network**.
- Sağ üstte profil simgesi → profil ekranı.
- Profil fotoğrafı yok; ad-soyad baş harflerinden **renkli avatar**.
- Girişte varsayılan ekran: **Duyurular**.
- Modüller: kayıt/giriş, profil oluşturma/düzenleme, proje paylaşma, AI duyurular, AI network önerileri, öğrenci arama, üniversite e-postasıyla iletişim.
- **Sorun bildirme modülü kesinlikle yok.**

## 4. Kayıt ve Giriş

### 4.1 Kayıt
- Alanlar: ad, soyad, üniversite e-postası, şifre, şifre tekrar, profil görünürlüğü ve iletişim onayı.
- Yalnızca üniversite e-posta alan adı kabul edilir (Gmail/Outlook/Hotmail vb. reddedilir).
- İzin verilen alan adı **yapılandırılabilir**.
- Gerçek doğrulama e-postası gönderilmez; sentetik demo adresleri + alan adı kontrolü. Alan adı kontrolü **e-posta sahipliği doğrulaması olarak sunulmaz**.
- Şifreler asla açık metin saklanmaz. Aynı e-postayla ikinci hesap açılamaz.

### 4.2 Giriş
- Üniversite e-postası + şifre. Oturum güvenli saklanır; geçerli oturumla yeniden açılışta tekrar giriş gerekmez. Çıkış yapılabilir.

### 4.3 İlk profil oluşturma
- Kayıttan sonra profil oluşturma ekranına yönlendirme. Kısa ve anlaşılır; zorunlu alanlar tamamlanınca uygulamaya geçiş, isteğe bağlılar sonra eklenebilir.

## 5. Profil Modülü
Kişiselleştirilmiş duyuruların ve network önerilerinin ana veri kaynağı.

| # | Alan | Zorunlu | Not |
|---|------|---------|-----|
| 5.1 | Ad, soyad, üniversite e-postası, fakülte, bölüm, sınıf | Evet | |
| 5.1 | Hakkımda | Hayır | |
| 5.2 | İlgi alanları (çoklu) | Hayır | Hazır seçenekler + serbest ekleme, chip. Ör: Yapay zekâ, Siber güvenlik, Robotik, Mobil uygulama geliştirme, Web geliştirme, Veri bilimi, Girişimcilik, Tasarım, Elektronik, Oyun geliştirme |
| 5.3 | Hobiler (çoklu) | Hayır | Satranç, Spor, Kitap okuma, Müzik, Kampçılık, Fotoğrafçılık, Resim, Yüzme, Yabancı dil öğrenme. Network + sosyal etkinlik kişiselleştirmesinde kullanılır |
| 5.4 | Yetkinlikler | Hayır | Backend, Frontend, Mobil, Veritabanı yönetimi, Veri analizi, Ağ güvenliği, Görüntü işleme, Elektronik devre tasarımı |
| 5.5 | Yetenekler (sosyal/kişisel) | Hayır | Takım çalışması, Liderlik, Sunum hazırlama, Problem çözme, Proje yönetimi, İletişim, Grafik tasarım |
| 5.6 | Teknolojiler | Hayır | Python, Java, JavaScript, TypeScript, React, React Native, Laravel, PHP, MySQL, Docker, Linux, Arduino, OpenCV |
| 5.7 | Öğrenmek istediği alanlar | Hayır | Tamamlayıcı eşleştirme + eğitim duyuruları |
| 5.8 | Kariyer hedefleri | Hayır | Ör: YZ mühendisi, siber güvenlik uzmanı, mobil geliştirici, akademik kariyer, yurt dışında çalışma, girişim |
| 5.9 | Yabancı diller + seviye | Hayır | Ör: İngilizce B2, Almanca A2 |
| 5.10 | Fırsat tercihleri | Hayır | Staj, İş, Erasmus, Yurt dışı, Hackathon, Yarışma, Burs, Eğitim, Sertifika, Akademik proje, Seminer, Sosyal etkinlik |
| 5.11 | İş birliği durumu (çoklu) | Hayır | Proje tekliflerine açığım / Ekip arkadaşı arıyorum / Öğrenmeye açığım / Bilgimi paylaşabilirim / Şu anda müsait değilim |
| 5.12 | GitHub, LinkedIn bağlantısı | Hayır | |
| 5.13 | İletişim e-postası | — | Kayıt e-postası varsayılan; görünürlüğü iletişim onayına bağlı. Telefon, adres, kimlik no **alınmaz** |

**5.14 Profil düzenleme:** Güncellemede kişiselleştirilmiş duyurular, network önerileri ve arama görünümü **yeniden hesaplanır** (sabit/önceden belirlenmiş çıktı yok).

## 6. Proje Paylaşma
- Profil ekranında **Proje Ekle**. Alanlar: başlık, açıklama, teknolojiler, durum (Fikir aşamasında / Geliştirme aşamasında / Tamamlandı), isteğe bağlı bağlantı, ekip arkadaşı aranıyor mu, aranan yetkinlikler.
- Örnek: *Akıllı Satranç Tahtası* — Python, Arduino, OpenCV — Geliştirme aşamasında — Ekip arkadaşı: Evet — Elektronik, motor kontrolü.
- Birden fazla proje; yalnızca sahibi düzenler/siler; diğerleri görünür projeleri inceler.
- Proje alanları network önerilerinde ve aramada kullanılır.
- Proje görseli / dosya / fotoğraf yükleme **yok**.

## 7. Duyurular Modülü
- Varsayılan açılış ekranı; üstte başlık + profil simgesi. Filtreler: **Tümü**, **Kişiselleştirilmiş**.
- **7.1 Tümü:** sentetik posta kutusundaki bütün duyurular, profilden bağımsız, yeniler üstte, hepsi AI analizinden geçmiş özet kartlar.
- **7.2 Kişiselleştirilmiş:** AI, duyuruyu fakülte, bölüm, sınıf, ilgi, hobi, yetkinlik, yetenek, teknoloji, proje, öğrenme hedefi, kariyer hedefi, yabancı dil ve fırsat tercihleriyle karşılaştırır. Yeterli eşleşenler eklenir (Tümü'nden kaldırılmaz). Bölüm/sınıfı doğrudan ilgilendiren önemli akademik duyurular ilgi eşleşmesi olmasa da gösterilebilir. **Zorunlu başvuru koşulları ayrıca değerlendirilir** (ör. yalnızca 4. sınıfa açık fırsat 2. sınıfa uygun başvuru fırsatı olarak önerilmez).
- **7.3 Kategoriler:** Staj ve iş fırsatları · Hackathon ve yarışmalar · Burslar · Erasmus ve yurt dışı fırsatları · Eğitim ve sertifika programları · Seminer ve konferanslar · Akademik projeler · Öğrenci topluluğu etkinlikleri · Sosyal etkinlikler · Genel üniversite duyuruları.
- **7.4 Kart:** başlık, AI kısa özet, kategori, gönderen birim, etkinlik tarihi, saat, yer, son başvuru, hedef kitle, başvuru koşulları, profil uyum skoru, önerilme gerekçesi, başvuru bağlantısı, okundu/okunmadı, kaydet, detayları gör. Eksik bilgiler **kesinlikle uydurulmaz**.
- **7.5 Detay:** özet, tüm yapılandırılmış bilgiler, koşullar, bağlantı, **orijinal e-posta metni**, neden önerildiği; özet ile orijinal karşılaştırılabilir.
- **7.6 Kaydedilenler:** Duyurular ekranındaki simge/menüden erişim; **3. alt sekme yok**.
- **7.7 Okunma/aciliyet:** detay açılınca okundu; yaklaşan son başvurular belirgin; geçmişler işaretli; kişiselleştirilmiş sıralamada yaklaşan son tarih dikkate alınabilir.
- **7.8 Tekrar birleştirme:** zaman kalırsa (P2).

## 8. AI Destekli E-posta Analizi
- Gerçek e-posta hesabı / IMAP / Outlook / Gmail / OAuth **yok**. Sentetik demo posta kutusu.
- Veri hedefi: ~30 öğrenci, ~40 e-posta, ~25 proje; farklı fakülte/bölüm/ilgi/kategori. Süre kısıtlıysa küçültülebilir ama senaryoları göstermeli.
- E-postalar farklı uzunluk/biçimde; bazılarında tarih, konum, bağlantı, hedef kitle eksik.
- Çıkarılacak alanlar: `title, summary, category, sender, event_date, event_time, location, deadline, target_audience, requirements, tags, application_url, original_content`. Bulunamayan → **null**.
- Örnek girdi/çıktı: "Yapay Zekâ ve Robotik Hackathonu, 20 Aralık 2026 10.00, Mühendislik Fakültesi A Blok K3-45, son başvuru 15 Aralık 2026, hedef: mühendislik öğrencileri, Python/görüntü işleme/robotik, bağlantı: null". Bu yalnızca beklenen davranış örneğidir.
- Analiz sonuçları **elle hazırlanmaz**; yeni e-posta eklendiğinde motor gerçekten çalışır.
- Canlı demoda yeni sentetik e-posta aktarma mekanizması olmalı.

## 9. Network Modülü
- Üstte arama çubuğu; altında varsayılan kişiselleştirilmiş öneriler.
- **9.1 Ortak ilgi önerileri:** ilgi, hobi, teknoloji, yetkinlik, yetenek, proje, öğrenme hedefi karşılaştırılır; gerekçe gösterilir ("ikiniz de Python, yapay zekâ ve robotikle ilgileniyorsunuz"); uyum skoruna göre sıralı; **kullanıcının kendisi gösterilmez**.
- **9.2 Tamamlayıcı yetkinlik önerileri:** birbirinin ihtiyacını tamamlayanlar (React Native bilen + backend arayan A ↔ Laravel/REST API bilen + mobil projeye açık B). Gerekçe: "mobil uygulama projen için ihtiyaç duyduğun Laravel, backend ve REST API yetkinliklerine sahip." Temel eşleştirmeden sonra (P1).
- **9.3 Anahtar kelime araması:** ad-soyad, fakülte, bölüm, ilgi, hobi, yetkinlik, yetenek, teknoloji, öğrenme hedefi, proje başlığı/açıklaması/teknolojileri/aranan yetkinlikleri kapsar. Sonuçlar **ad-soyada göre Türkçe alfabetik**; AI skoruna göre sıralanmaz. Büyük/küçük harf duyarsız, Türkçe karakterler doğru. Arama temizlenince öneriler geri gelir; sonuç yoksa anlaşılır boş durum.
- **9.4 Öğrenci kartı:** avatar, ad-soyad, bölüm, sınıf, kısa açıklama, öne çıkan ilgi/teknoloji/yetkinlik, iş birliği durumu, uygunsa uyum skoru, gerekçe, **Profili Gör**, **E-posta ile Ulaş**.
- **9.5 Profil detayı:** görünür bilgiler (akademik, hakkımda, ilgi, hobi, yetkinlik, yetenek, teknoloji, öğrenme hedefi, projeler ve durumları, aranan ekip arkadaşları, iş birliği, GitHub, LinkedIn, üniversite e-postası). Başkasının profili düzenlenemez.
- **9.6 E-posta ile iletişim:** uygulama içi mesajlaşma **yok**. Buton cihazın e-posta uygulamasını `mailto:` ile açar (React Native Linking), alıcı otomatik. Zaman kalırsa hazır konu/taslak. Onaysız e-posta asla gönderilmez. Açılamazsa **adresi kopyala**. Demoda gerçek kişilere e-posta gönderilmez.

## 10. AI Mimarisi
Üç AI işlemi: (1) e-posta özetleme + yapılandırılmış bilgi çıkarma, (2) duyuru ↔ profil eşleştirme, (3) profil ↔ profil network eşleştirme. Mümkün olduğunca ortak anlamsal analiz altyapısı.

- **10.1 E-posta analiz motoru:** önce ücretsiz yerel küçük Türkçe/çok dilli LLM değerlendirilir (Ollama vb.). Donanım, yazılım, disk, internet kontrol edilir. Kurulum 15-20 dk'yı aşacaksa alternatife geçilir: extractive summarization, NLP cümle seçimi, regex tarih/saat, anahtar kelime çıkarma, metin sınıflandırma, kategori eşleştirme. Yedek kullanılırsa **açıkça belirtilir**. Uygulama ücretli Claude/OpenAI vb. API'ye bağımlı olmaz.
- **10.2 Anlamsal eşleştirme:** ortak embedding servisi; önerilen `paraphrase-multilingual-MiniLM-L12-v2`; cosine similarity. Çalışmazsa TF-IDF + cosine (yeteneklerinin farklı olduğu **açıkça belirtilir**).
- **10.3 Duyuru eşleştirme ağırlıkları (başlangıç):** İlgi %25, Yetkinlik+Teknoloji %25, Akademik uygunluk %20, Fırsat tercihleri %15, Projeler %10, Kariyer %5. Hobi, öğrenme hedefi, dil ek sinyal. Değişiklikler gerekçelendirilir. Zorunlu koşullar skordan **ayrı** kontrol edilir. Gerekçe gösterilir.
- **10.4 Network ağırlıkları (başlangıç):** Ortak ilgi %25, Teknoloji %25, Proje benzerliği %20, Yetkinlik %15, Öğrenme hedefi %10, Hobi %5. Tamamlayıcı yetkinlik ayrıca. Sonuçta ortak ilgi/teknoloji, benzer projeler, tamamlayıcı beceriler, gerekçe gösterilebilir. Yüzde **istatistiksel başarı olasılığı değil**, algoritmanın ürettiği "profil uyum skoru" olarak sunulur.
- **10.5 Dinamik güncelleme:** profile Robotik + Arduino eklenince robotik duyurular, Arduino bilen öğrenciler, robotik projeler görünmeye başlar (canlı demoda gösterilecek).
- **10.6 Performans:** analizler her açılışta tekrarlanmaz, DB'de saklanır; embedding'ler önbelleklenir; profil güncellenince yalnızca gerekli hesaplama; öneri ekranları hızlı.

## 11. Teknik Altyapı (öneri)
Mobil: React Native, Expo, TypeScript, Expo Router. Backend: Python, FastAPI, REST, SQLAlchemy. DB: SQLite. Auth: JWT/basit güvenli token, Argon2 veya bcrypt. AI: yerel LLM, Sentence Transformers, cosine, gerekirse TF-IDF, NLP, regex, extractive summarization. Doküman: Swagger, README, Markdown. Git (+ gerekirse GitHub). Mikroservis, Docker zorunluluğu, ağır mimari yok. Öncelik: çalışan, anlaşılır MVP.

## 12. Veritabanı (öneri — sadeleştirilebilir)
`users`, `profiles`, `profile_tags (user, tag_type, value)`, `projects`, `project_technologies`, `project_required_skills`, `emails`, `announcements`, `saved_announcements`, `announcement_reads`. Network önerileri başlangıçta dinamik hesaplanabilir. (Kesin şema: `ARCHITECTURE.md`.)

## 13. API Endpointleri
`POST /auth/register`, `POST /auth/login`, `GET/PUT /profile/me`, `GET /profiles/{id}`, `GET /projects/me`, `POST /projects`, `PUT/DELETE /projects/{id}`, `GET /announcements?filter=all|personalized`, `GET /announcements/{id}`, `POST/DELETE /announcements/{id}/save`, `GET /announcements/saved`, `POST /announcements/{id}/read`, `GET /network/recommendations`, `GET /network/search?q=`, `POST /demo/emails/import`.
Kesin request/response yapıları `API_CONTRACT.md`'de. Tüm endpointlerde yetkilendirme ve doğrulama. Demo endpointleri gerçek ürün ortamına açık bırakılmaz.

## 14. Klasör Yapısı
Tek depo: `mobile/` (app, components, services, hooks, types, constants, assets), `backend/` (app/{models,schemas,routers,services,ai,security}, tests, seed, requirements.txt), `docs/` (REQUIREMENTS, ARCHITECTURE, API_CONTRACT, ROADMAP, PROGRESS), `.gitignore`, `.env.example`, `README.md`.
AI servisleri ayrı: `email_analyzer.py`, `announcement_matcher.py`, `network_matcher.py`, `embedding_service.py`.
`PROGRESS.md` her aşama sonunda güncellenir (tamamlananlar, değişen dosyalar, testler, sonuçlar, hatalar, sınırlamalar, sıradaki aşama).

## 15. Mobil Tasarım
- Modern, profesyonel, genç, sade; klasik sosyal medyaya benzemez.
- Palet: ana `#4F46E5`, arka plan `#F8FAFC`, kart `#FFFFFF`, ana metin `#0F172A`, ikincil `#64748B`, başarı `#16A34A`, acil `#DC2626`; AI önerileri açık mor. Kart köşe ~16 px. Fotoğraf yok, baş harf avatar, renkli chip etiketler, ortak tasarım dili, gereksiz animasyon yok.
- Ekranlar: 1 Giriş · 2 Kayıt · 3 İlk profil · 4 Duyurular · 5 Duyuru detay · 6 Kaydedilenler · 7 Network · 8 Diğer öğrenci profili · 9 Kendi profilim · 10 Profil düzenleme · 11 Proje ekleme · 12 Proje düzenleme.
- Tümü/Kişiselleştirilmiş aynı ekranda; arama Network ekranında; alt navigasyonda yalnızca Duyurular + Network; profil sağ üstten. Her ekranda yüklenme, hata, boş durum.

## 16. Yol Haritası
PHASE 0 Hazırlık (15 dk) → PHASE 1 Backend+DB (25 dk) → PHASE 2 Mobil altyapı+profil (30 dk) → PHASE 3 Duyurular+AI (35 dk) → PHASE 4 Network (35 dk) → PHASE 5 Entegrasyon/test (25 dk). Toplam 165 dk. Ayrıntı ve tamamlanma koşulları: `ROADMAP.md`. Her aşama sonunda çalışan çıktı + temel testler.

## 17. Önceliklendirme
- **P0:** üniversite e-postasıyla kayıt/giriş, profil oluşturma/düzenleme, proje ekleme/görüntüleme, sentetik e-posta kaynağı, gerçek çalışan analiz motoru, duyurular ekranı, Tümü, Kişiselleştirilmiş, duyuru detayı, orijinal metin, network önerileri, anahtar kelime araması, Türkçe alfabetik sıralama, öğrenci profil detayı, E-posta ile Ulaş, eşleşme gerekçeleri, dinamik profil güncellemesi, uçtan uca demo.
- **P1:** tamamlayıcı yetkinlik, proje arkadaşı önerileri, kaydedilenler, okundu/okunmadı, acil etiketi, son tarihe göre önceliklendirme, görsel iyileştirmeler.
- **P2:** tekrar birleştirme, gelişmiş kategori filtreleri, duyuru araması, hazır e-posta taslağı, ek istatistikler.
- P0 bitmeden P1/P2'ye zaman harcanmaz.

## 18. Risk Yönetimi
LLM çalışmazsa → NLP/extractive/yapılandırılmış çıkarma. Embedding çalışmazsa → TF-IDF. AI yavaşsa → önbellek/ön-hesaplanmış embedding. Expo Go çalışmazsa → Expo Web mobil boyut. Telefon backend'e bağlanamazsa → yerel ağ / USB yönlendirme. Kayıt yetişmezse → hazır demo hesaplar (jüriye açıkça söylenir). E-posta uygulaması açılmazsa → kopyala. Süre azalırsa → önce P2, sonra P1 ertelenir. Canlı demo riski → gerçek uygulamadan ekran kaydı yedeği. **Önceden hazırlanmış sahte AI sonuçları asla canlıymış gibi sunulmaz.**

## 19. Başarı Ölçümleri
Küçük doğrulama veri seti: tarih/saat/konum/son başvuru çıkarma doğruluğu, özette önemli bilgilerin korunması, özet/orijinal uzunluk farkı, duyuru eşleştirme doğruluğu, network önerilerinde beklenen öğrenciler, arama doğruluğu, Türkçe sıralama doğruluğu, profil değişikliğinin yansıması, AI çalışma süresi. Yapılmamış testler yapılmış gibi gösterilmez; doğrulanmamış yüzde kullanılmaz; sentetik sonuçlar gerçek kampüs sonucu gibi sunulmaz.

## 20. Jüri Demo Senaryoları
1. **Duyuru kaçırma:** uzun sentetik e-posta aktarılır → AI analiz eder → başlık/özet/tarih/saat/konum/son başvuru/hedef kitle → kart → ilgili öğrencinin kişiselleştirilmiş akışında.
2. **Dinamik kişiselleştirme:** mevcut duyuru + network önerileri → profile Robotik + Arduino eklenir → robotik yarışma/eğitim duyuruları + Arduino/robotik öğrenciler görünür (tek değişiklik iki modülü etkiler).
3. **Keşif ve iletişim:** "React Native" araması → Türkçe alfabetik sonuçlar → profil → yetkinlik/projeler → E-posta ile Ulaş → e-posta uygulaması/kopyalama.
4. **Tamamlayıcı yetkinlikler (tamamlanırsa):** mobil geliştiren, backend arayan öğrenciye Laravel/REST API bilen öğrenci + gerekçe.

## 21. 3 Dakikalık Sunum
0-20 sn problem · 20-40 sn çözüm ve iki modül · 40-85 sn e-posta analizi + kişiselleştirilmiş duyuru demosu · 85-125 sn network önerileri + arama · 125-150 sn profil değişikliğinin iki modüle etkisi · 150-165 sn e-postayla iletişim · 165-180 sn ölçüm sonuçları, üniversite entegrasyonu, ürünleştirme.
Ana mesaj: "Üniversitelerde çok sayıda insan, bilgi ve fırsat var; doğru zamanda doğru kişilerle buluşmadığında kampüsün potansiyeli kullanılamıyor. CampusConnect AI, fırsat kaçırmayı önleyen ve öğrencilerin birbirini keşfetmesini sağlayan bütünleşik bir kampüs platformudur."

## 22. Ürünleştirme Potansiyeli (hackathon kapsamı dışında)
Üniversite e-posta entegrasyonu, e-posta sahipliği doğrulaması, üniversite SSO, akademisyen hesapları, akademik proje ilanları, topluluklar, push bildirimleri, üniversiteler arası network, kurumsal yönetim paneli.

## 23. Kapsam Dışı (kesinlikle geliştirilmeyecek)
Sorun bildirme, fiziksel arıza takibi, profil fotoğrafı, fotoğraf/proje görseli/dosya yükleme, uygulama içi mesajlaşma, canlı sohbet, genel sosyal medya akışı, gerçek e-posta entegrasyonu, gerçek üniversite/öğrenci/akademisyen verisi, ücretli AI API, akademisyen hesapları, Play Store/App Store yayını, gereksiz yönetim panelleri, mikroservis, diğer kapsam dışı özellikler.

## 24. Claude Çalışma Kuralları
1. Bütün kapsamı dikkate al. 2. Her şeyi aynı anda yapma. 3. Yol haritasını takip et. 4. Ortamı incelemeden varsayım yapma. 5. Gereksiz bağımlılık kurma. 6. Ücretli API/hizmet kullanma. 7. Gereksiz karmaşıklık yok. 8. Kapsam dışı özellik ekleme. 9. Zaman kısıtını sürekli gözet. 10. Önce P0. 11. Uzun süre bir sorunla uğraşma, alternatife geç. 12. Onaysız temel gereksinim değiştirme. 13. Uzun teori yerine uygulama. 14. Önemli kararları gerekçelendir. 15. Değişen dosyaları takip et. 16. Her aşama sonunda test çalıştır. 17. Başarısız testleri gizleme. 18. Çalışmayanı çalışıyor gibi sunma. 19. Sahte AI çıktısı kullanma. 20. Gerçek kişisel veri kullanma. 21. Şifre/hassas bilgi açık metin saklama. 22. `.env` ve hassas dosyaları Git'e ekleme. 23. Mobilin backend'e gerçekten bağlandığını doğrula. 24. Her aşama sonunda `PROGRESS.md` güncelle. 25. Önemli aşamalarda Git commit. 26. API sözleşmesi değişirse frontend+backend birlikte güncelle. 27. Yalnızca gerçekten gerekliyse karar iste. 28. Küçük geri alınabilir kararları al, raporla. 29. Yeni aşamadan önce sonucu bildir. 30. Onaysız kapsam genişletme.

**Aşama sonu rapor formatı:** AŞAMA · DURUM · TAMAMLANAN İŞLER · OLUŞTURULAN VEYA DEĞİŞTİRİLEN DOSYALAR · ÇALIŞTIRILAN KOMUTLAR · TEST SONUÇLARI · KARŞILAŞILAN SORUNLAR · ALINAN TEKNİK KARARLAR · BİLİNEN EKSİKLER · RİSKLER · UYGULAMAYI ÇALIŞTIRMA KOMUTLARI · SIRADAKİ AŞAMA.

---

## Ek A — PHASE 0 Kararları ve Kapsam Uyarlamaları

Bu ek gereksinimleri değiştirmez; yalnızca ortam incelemesi sonucunda seçilen uygulama yöntemlerini kaydeder. Ayrıntı: `ARCHITECTURE.md`.

1. **Yerel LLM kullanılmıyor (10.1 yedek yolu devrede).** Ollama kurulu değil, model yok; ölçülen indirme hızı ~1.6 MB/s. Ollama + 3B model ≈ 3 GB → ~30 dk > 20 dk sınırı. E-posta analizi **hibrit NLP** ile yapılır: regex/kural tabanlı alan çıkarma + **embedding tabanlı extractive özetleme** + **embedding tabanlı zero-shot kategori sınıflandırma** + sözlük/embedding tabanlı anahtar kelime çıkarma. Bu, uygulama içinde ve sunumda açıkça "LLM değil, yerel NLP + çok dilli embedding modeli" olarak belirtilecek.
2. **Embedding modeli:** `paraphrase-multilingual-MiniLM-L12-v2` (CPU). Yedek: TF-IDF (karakter n-gram) + cosine; aktif mod `/health` yanıtında ve uygulamada görünür.
3. **E-posta alan adı:** varsayılan `ogr.kampus.test` (`.test` ayrılmış TLD → gerçek bir üniversiteye ait olamaz), `.env` ile değiştirilebilir.
4. **Demo endpoint:** yalnızca `DEMO_MODE=true` iken kayıtlıdır; kapalıyken route hiç oluşmaz.

---

## Ek B — Kesinleşmiş Arayüz/İşlev Güncellemeleri (v2, 2026-11-28) — önceki maddeleri GEÇERSİZ KILAR

1. **Duyurular:** Başvuru bağlantısı bölümü yok (alan backend'de analiz edilir ama gösterilmez). Orijinal e-postadaki bağlantılar tıklanabilir. "Analiz: …", "AI eksik bilgi uydurmaz", "Profiline göre …" gibi açıklama metinleri yok. Uydurmama davranışı korunur.
2. **Fakülte / bölüm / sınıf:** aranabilir açılır seçim (yazdıkça Türkçe duyarlı filtre, kelime başı eşleşme). Bölümler fakülteye göre filtrelenir; fakülte değişince geçersiz bölüm temizlenir. Sınıf: Hazırlık (0), 1–6. sınıf (Tıp vb. 6 yıllık programlar). Veri seti: `mobile/constants/academics.ts`.
3. **Kişisel etiketler** (ilgi, hobi, yetkinlik, yetenek, teknoloji, öğrenmek istediklerim, yabancı diller): hazır öneri YOK; yalnızca "Kendin ekle" + kaldırma; boş/tekrar eklenmez.
4. **Fırsat tercihleri tamamen kaldırıldı** (UI + eşleştirme). Yeni duyuru ağırlıkları: ilgi .30, yetkinlik+teknoloji .30, akademik .20, projeler .12, kariyer/öğrenme .08.
5. **İş birliği durumu:** yalnızca sabit 12 seçenek (çoklu); "Şu anda iş birliğine açık değilim" diğerleriyle birlikte seçilemez (frontend + backend 422).
6. **GitHub profil alanı kaldırıldı** (LinkedIn ve proje bağlantısı kalır).
7. **Profil düzenleme:** kaydedilmemiş değişiklikte ortada modal: "Kaydedilmemiş değişiklikler" / "Profilinizde yaptığınız değişiklikleri henüz kaydetmediniz." / Kaydet · Vazgeç. Değişiklik yoksa veya geri alındıysa uyarı yok.
8. **Profil görüntüleme:** kompakt, metin ağırlıklı "Başlık: a, b, c" satırları, kategori renkli metin; boş alan gösterilmez; projeler ayrı bölüm; kendi/başka profil ortak bileşen.
9. **Proje formu:** başlık placeholder "Örn. Bitirme Tezi"; bağlantı yalnızca Geliştirme/Tamamlandı'da görünür; Fikir aşamasında bağlantı kaydedilmez (backend de `url=null` yapar); teknoloji ve aranan yetkinlik yalnızca "Kendin ekle".
10. **Network:** açıklama metinleri yok; arama yapılınca yalnızca "N sonuç bulundu". Kart: avatar, ad-soyad, bölüm·sınıf, yalnızca mevcut kullanıcıyla (öneri) veya sorguyla (arama) eşleşen renkli alanlar, Profili Gör, E-posta ile Ulaş. Eşleşmeler backend'de dinamik üretilir (`StudentCard.matches`).
