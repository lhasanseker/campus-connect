"""TAMAMEN SENTETİK üniversite e-postaları. Analiz sonuçları burada YOKTUR; analiz motoru tarafından üretilir.
days_ago: alınma zamanı (seed anına göre). Bazı e-postalarda tarih/konum/bağlantı/hedef kitle bilinçli olarak eksiktir."""

EMAILS = [
    dict(days_ago=0.2, sender="Mühendislik Fakültesi Dekanlığı", subject="Yapay Zekâ ve Robotik Hackathonu",
         body="""Değerli öğrencilerimiz, üniversitemizin mühendislik fakültesi öğrencilerine yönelik olarak düzenlenen Yapay Zekâ ve Robotik Hackathonu, 20 Aralık 2026 tarihinde saat 10.00'da Mühendislik Fakültesi A Blok K3-45 dersliğinde gerçekleştirilecektir. Etkinliğe Python, görüntü işleme ve robotik alanlarına ilgi duyan öğrenciler başvurabilir. Başvurular 15 Aralık 2026 tarihinde sona erecektir.

Mühendislik Fakültesi Dekanlığı"""),
    dict(days_ago=0.5, sender="Kariyer Merkezi", subject="[Kariyer] Yazılım Stajı Programı – Son Sınıf Öğrencileri",
         body="""Merhaba,

Teknoloji şirketi Nova Yazılım, 2027 yaz dönemi için uzun dönem stajyer alımı yapacaktır. Program yalnızca 4. sınıf öğrencilerine açıktır. Backend geliştirme, Python ve veritabanı yönetimi konularında bilgi sahibi adaylar tercih edilecektir.

Başvurabilmek için en az 2.75 genel not ortalaması ve CV gerekmektedir.
Son başvuru: 10 Aralık 2026
Başvuru linki: https://kariyer.kampus.test/basvuru/nova-staj

Kariyer Merkezi"""),
    dict(days_ago=1, sender="Robotik Kulübü", subject="Arduino ile Robotik Atölyesi",
         body="""Sevgili arkadaşlar,
Robotik Kulübü olarak başlangıç seviyesinde Arduino ile Robotik Atölyesi düzenliyoruz. Atölyede sensörler, motor kontrolü ve basit bir engelden kaçan robot yapımı uygulamalı olarak anlatılacak. Önceden deneyim gerekmez, malzemeler kulüp tarafından sağlanacaktır.

Tarih: 5 Aralık 2026
Saat: 13:30
Yer: Elektrik-Elektronik Laboratuvarı B Blok 104
Kontenjan 30 kişidir, kayıt için formu doldurun: https://forms.kampus.test/arduino-atolye

Robotik Kulübü"""),
    dict(days_ago=1.5, sender="Uluslararası İlişkiler Ofisi", subject="Erasmus+ Öğrenim Hareketliliği 2027-2028 Başvuruları",
         body="""Değerli öğrencilerimiz,

2027-2028 akademik yılı Erasmus+ öğrenim hareketliliği başvuruları başlamıştır. Avrupa'daki anlaşmalı üniversitelerde bir veya iki dönem eğitim alma fırsatı sunulmaktadır.

Başvuru koşulları: lisans öğrencileri için en az 2.20 genel not ortalaması ve yabancı dil sınavından en az 60 puan şartı aranmaktadır. 1. sınıf öğrencileri hazırlık sonrası başvurabilir.

Başvurular 22 Aralık 2026 tarihine kadar online sistem üzerinden yapılacaktır: https://erasmus.kampus.test/basvuru

Uluslararası İlişkiler Ofisi"""),
    dict(days_ago=2, sender="Satranç Topluluğu", subject="Kampüs Satranç Turnuvası",
         body="""Satranç severler, dönem sonu Kampüs Satranç Turnuvası 12 Aralık 2026 Cumartesi günü saat 11:00'de Merkez Kütüphane Etkinlik Salonunda yapılacak. İsviçre sistemi 6 tur oynanacak, ilk üç dereceye kitap ödülü verilecek. Tüm öğrencilerimiz katılabilir.

Satranç Topluluğu"""),
    dict(days_ago=2.5, sender="Burs Ofisi", subject="Başarı Bursu Başvuruları",
         body="""Değerli öğrenciler, Mezunlar Derneği tarafından sağlanan karşılıksız başarı bursu için başvurular açılmıştır. Burs 9 ay boyunca aylık olarak ödenecektir. Başvurabilmek için genel not ortalamasının en az 3.00 olması ve disiplin cezası almamış olmak gerekmektedir. Gerekli belgeler: transkript ve öğrenci belgesi. Son başvuru tarihi 4 Aralık 2026'dır.

Burs Ofisi"""),
    dict(days_ago=3, sender="Bilgisayar Mühendisliği Bölüm Başkanlığı", subject="Bilgisayar Mühendisliği Final Sınav Programı",
         body="""Bilgisayar Mühendisliği öğrencilerinin dikkatine,

2026-2027 güz dönemi final sınav programı bölüm web sayfasında yayımlanmıştır. Sınavlar 4 Ocak 2027 tarihinde başlayacaktır. Ders seçimi ve sınav yerleri ile ilgili sorularınız için danışmanınızla iletişime geçiniz.

Bilgisayar Mühendisliği Bölüm Başkanlığı"""),
    dict(days_ago=3.5, sender="Girişimcilik Merkezi", subject="Girişimcilik Söyleşisi: Fikirden Şirkete",
         body="""Merhaba, Girişimcilik Merkezi olarak başarılı girişimcilerle 'Fikirden Şirkete' söyleşisi düzenliyoruz. Konuşmacılarımız mobil uygulama girişimlerinin yatırım alma süreçlerini anlatacak. Söyleşi 9 Aralık 2026 saat 15:00'te İİBF Konferans Salonunda yapılacaktır.

Girişimcilik Merkezi"""),
    dict(days_ago=4, sender="Siber Güvenlik Topluluğu", subject="CTF Yarışması Duyurusu",
         body="""Merhaba hackerlar! Siber Güvenlik Topluluğu olarak 48 saat sürecek online CTF yarışması düzenliyoruz. Web güvenliği, kriptografi ve tersine mühendislik kategorilerinde görevler olacak. Yarışma 18 Aralık 2026 tarihinde başlayacak. Takımlar en fazla 3 kişiden oluşabilir. Kayıt: https://ctf.kampus.test

Siber Güvenlik Topluluğu"""),
    dict(days_ago=4.5, sender="Sürekli Eğitim Merkezi", subject="Sertifikalı Python ile Veri Bilimi Eğitimi",
         body="""Sürekli Eğitim Merkezi tarafından 6 hafta sürecek sertifikalı Python ile Veri Bilimi eğitimi düzenlenecektir. Eğitimde pandas, görselleştirme ve makine öğrenmesine giriş konuları işlenecektir. Eğitim her cumartesi 10:00-13:00 arasında çevrimiçi (Zoom) olarak yapılacaktır. Eğitime katılım ücretsizdir, kontenjan sınırlıdır.

Sürekli Eğitim Merkezi"""),
    dict(days_ago=5, sender="Rektörlük", subject="Kayıt Yenileme Hatırlatması",
         body="""Tüm öğrencilerimizin dikkatine, bahar dönemi kayıt yenileme ve harç ödeme işlemleri 25 Ocak 2027 tarihine kadar tamamlanmalıdır. Süresi içinde kayıt yenilemeyen öğrenciler ders seçimi yapamayacaktır.

Öğrenci İşleri Daire Başkanlığı"""),
    dict(days_ago=5.5, sender="Mobil Geliştirici Topluluğu", subject="React Native Bootcamp",
         body="""Mobil Geliştirici Topluluğu olarak iki günlük React Native Bootcamp düzenliyoruz! Expo ile sıfırdan bir mobil uygulama geliştirip REST API bağlantısı yapacağız. JavaScript temel bilgisi yeterlidir.

Etkinlik 13-14 Aralık 2026 tarihlerinde saat 10:00'da Mühendislik Fakültesi C Blok Z-12 laboratuvarında yapılacak. Başvurular 8 Aralık'a kadar alınacaktır: https://forms.kampus.test/rn-bootcamp

Mobil Geliştirici Topluluğu"""),
    dict(days_ago=6, sender="Psikolojik Danışmanlık Merkezi", subject="Sınav Kaygısı ile Baş Etme Semineri",
         body="""Değerli öğrencilerimiz, final dönemi öncesinde Sınav Kaygısı ile Baş Etme Semineri düzenlenecektir. Seminerde stres yönetimi ve verimli çalışma teknikleri konuşulacaktır. Seminer 16 Aralık 2026 saat 14:00'te Kültür Merkezi Amfisinde yapılacaktır.

Psikolojik Danışmanlık Merkezi"""),
    dict(days_ago=6.5, sender="Prof. Dr. Ayten Sarı - Elektrik-Elektronik Mühendisliği", subject="TÜBİTAK 2209-A Projesi İçin Öğrenci Aranıyor",
         body="""Sevgili öğrenciler,

Gömülü sistemler ve görüntü işleme laboratuvarımızda yürütülecek TÜBİTAK 2209-A araştırma projesi için proje asistanı öğrenci arıyoruz. Proje kapsamında Raspberry Pi üzerinde nesne tanıma yapan düşük güçlü bir kamera sistemi geliştirilecektir.

Yalnızca 3. ve 4. sınıf Elektrik-Elektronik Mühendisliği ve Bilgisayar Mühendisliği öğrencileri başvurabilir. Python ve OpenCV bilgisi gereklidir. İlgilenen öğrencilerin CV'lerini 14 Aralık 2026 tarihine kadar e-posta ile göndermeleri gerekmektedir.

Prof. Dr. Ayten Sarı"""),
    dict(days_ago=7, sender="Kültür ve Sanat Kulübü", subject="Dönem Sonu Konseri",
         body="""Müzik severler! Kültür ve Sanat Kulübü'nün dönem sonu konseri 19 Aralık 2026 akşamı saat 19:30'da Açık Hava Sahnesinde. Kulübümüzün öğrenci grupları sahne alacak. Giriş ücretsizdir."""),
    dict(days_ago=7.5, sender="Kariyer Merkezi", subject="Kariyer Günleri 2026",
         body="""Değerli öğrencilerimiz,

Bu yıl 30'dan fazla firmanın katılacağı Kariyer Günleri 2026 etkinliği kampüsümüzde gerçekleştirilecektir. Firmalar staj ve yeni mezun iş fırsatlarını tanıtacak, CV değerlendirme masaları kurulacaktır. Tüm bölümlerden öğrenciler katılabilir.

Etkinlik 3 Aralık 2026 tarihinde Spor Salonu Fuayesinde yapılacaktır.

Kariyer Merkezi"""),
    dict(days_ago=8, sender="Yazılım Mühendisliği Bölümü", subject="Bitirme Projesi Konu Seçimi",
         body="""Yazılım Mühendisliği 4. sınıf öğrencilerinin dikkatine: bitirme projesi konu tercihleri 7 Aralık 2026 tarihine kadar danışman öğretim üyelerine iletilmelidir. Konu listesi bölüm panosunda yayımlanmıştır.

Yazılım Mühendisliği Bölüm Başkanlığı"""),
    dict(days_ago=8.5, sender="Tasarım Topluluğu", subject="UI/UX Tasarım Yarışması",
         body="""Tasarım Topluluğu olarak 'Kampüs İçin Tasarla' UI/UX tasarım yarışması düzenliyoruz. Katılımcılardan kampüs yaşamını kolaylaştıran bir mobil uygulamanın arayüz tasarımını Figma ile hazırlamaları bekleniyor. Dereceye girenlere ödül verilecektir. Tasarımların 20 Aralık 2026 tarihine kadar teslim edilmesi gerekmektedir.

Tasarım Topluluğu"""),
    dict(days_ago=9, sender="Veri Bilimi Topluluğu", subject="Kampüs Datathon",
         body="""Veri meraklıları, 24 saat sürecek Kampüs Datathon etkinliğinde ulaşım verileri üzerinden tahmin modelleri geliştireceğiz. Python, veri analizi ve makine öğrenmesi bilgisi olan öğrencilerin katılması önerilir. Datathon 10 Ocak 2027 tarihinde saat 09:00'da başlayacak. Etkinlik yeri daha sonra duyurulacaktır.

Veri Bilimi Topluluğu"""),
    dict(days_ago=9.5, sender="Spor Koordinatörlüğü", subject="Fakülteler Arası Voleybol Turnuvası",
         body="""Fakülteler arası voleybol turnuvası için takım kayıtları başladı. Her takım en az 6 oyuncudan oluşmalıdır. Kayıtlar 2 Aralık 2026 tarihinde sona erecektir. Maçlar Kapalı Spor Salonunda oynanacaktır.

Spor Koordinatörlüğü"""),
    dict(days_ago=10, sender="Uluslararası İlişkiler Ofisi", subject="Almanya Yaz Okulu Bursu",
         body="""Almanya'daki partner üniversitemizde düzenlenecek iki haftalık Yenilenebilir Enerji Yaz Okulu için tam burslu katılım imkânı sunulmaktadır. Programın dili İngilizcedir; en az B2 seviyesinde İngilizce bilgisi aranmaktadır. Almanca bilgisi avantaj sağlar. Yaz okulu 12 Temmuz 2027 tarihinde başlayacaktır. Son başvuru tarihi 15 Ocak 2027.

Uluslararası İlişkiler Ofisi"""),
    dict(days_ago=11, sender="Kütüphane ve Dokümantasyon Daire Başkanlığı", subject="Kütüphane Çalışma Saatleri",
         body="""Final dönemi boyunca merkez kütüphane 7 gün 24 saat açık olacaktır. Grup çalışma odaları için rezervasyon sistemi kullanılabilir."""),
    dict(days_ago=12, sender="Oyun Geliştirme Topluluğu", subject="Global Game Jam Kampüs Ayağı",
         body="""Oyun geliştiriciler, tasarımcılar ve müzisyenler! 48 saatlik game jam etkinliğimizde takımlar halinde sıfırdan oyun geliştireceğiz. Unity veya istediğiniz motoru kullanabilirsiniz. Etkinlik 22 Ocak 2027 saat 17:00'de Mühendislik Fakültesi D Blok Konferans Salonunda başlayacak. Kayıt için: https://gamejam.kampus.test

Oyun Geliştirme Topluluğu"""),
    dict(days_ago=13, sender="Kariyer Merkezi", subject="Siber Güvenlik Uzmanlık Sertifika Programı",
         body="""Değerli öğrencilerimiz, bir güvenlik firması iş birliğiyle Siber Güvenlik Uzmanlık Sertifika Programı açılmaktadır. Program ağ güvenliği, sızma testi ve Linux sistem güvenliği modüllerinden oluşmaktadır. Linux temel bilgisi gereklidir. Program sonunda başarılı olan katılımcılara sertifika verilecektir. Başvurular 20 Kasım 2026 tarihinde sona ermiştir; ikinci dönem için duyuru yapılacaktır.

Kariyer Merkezi"""),
    dict(days_ago=14, sender="Mühendislik Fakültesi Dekanlığı", subject="Teknofest Robotik Yarışmaları Bilgilendirme Toplantısı",
         body="""Teknofest kapsamında düzenlenen robotik ve otonom araç yarışmalarına katılmak isteyen öğrencilere yönelik bilgilendirme toplantısı yapılacaktır. Toplantıda takım kurma, danışman bulma ve ön rapor süreçleri anlatılacaktır. Arduino, elektronik ve motor kontrolü deneyimi olan öğrencilerin katılımı özellikle önerilir.

Tarih: 11 Aralık 2026
Saat: 16:00
Yer: Mühendislik Fakültesi Amfi 2

Mühendislik Fakültesi Dekanlığı"""),
    dict(days_ago=15, sender="İktisadi ve İdari Bilimler Fakültesi", subject="Finans ve Ekonomi Zirvesi",
         body="""İktisadi ve İdari Bilimler Fakültesi öğrencilerine yönelik Finans ve Ekonomi Zirvesi 17 Aralık 2026 tarihinde saat 10:00'da İİBF Konferans Salonunda yapılacaktır. Zirvede finans teknolojileri ve veri analizi konuları ele alınacaktır.

İİBF Dekanlığı"""),
    dict(days_ago=16, sender="Doğa Sporları Kulübü", subject="Hafta Sonu Kamp Gezisi",
         body="""Doğa Sporları Kulübü olarak hafta sonu kamp ve doğa yürüyüşü gezisi düzenliyoruz. Ulaşım kulüp tarafından sağlanacaktır, kontenjan 25 kişidir. Ayrıntılar için kulüp odasına uğrayabilirsiniz."""),
    dict(days_ago=17, sender="Bilgi İşlem Daire Başkanlığı", subject="Öğrenci E-posta Sistemi Bakım Çalışması",
         body="""Öğrenci e-posta sistemi 30 Kasım 2026 tarihinde saat 02:00-05:00 arasında bakım nedeniyle erişime kapalı olacaktır.

Bilgi İşlem Daire Başkanlığı"""),
    dict(days_ago=18, sender="Yapay Zekâ Topluluğu", subject="Büyük Dil Modelleri Semineri",
         body="""Yapay Zekâ Topluluğu olarak 'Büyük Dil Modelleri Nasıl Çalışır?' semineri düzenliyoruz. Konuşmacımız makine öğrenmesi ve doğal dil işleme alanında çalışan bir araştırmacı olacak. Seminer 8 Aralık 2026 saat 18:00'de çevrimiçi olarak Google Meet üzerinden yapılacaktır. Katılım linki: https://meet.kampus.test/llm-seminer

Yapay Zekâ Topluluğu"""),
    # Tekrarlanan duyuru (Arduino atölyesinin hatırlatması)
    dict(days_ago=0.1, sender="Robotik Kulübü", subject="HATIRLATMA: Arduino ile Robotik Atölyesi",
         body="""Sevgili arkadaşlar,
Robotik Kulübü olarak başlangıç seviyesinde Arduino ile Robotik Atölyesi düzenliyoruz. Atölyede sensörler, motor kontrolü ve basit bir engelden kaçan robot yapımı uygulamalı olarak anlatılacak. Önceden deneyim gerekmez, malzemeler kulüp tarafından sağlanacaktır.

Tarih: 5 Aralık 2026
Saat: 13:30
Yer: Elektrik-Elektronik Laboratuvarı B Blok 104
Kontenjan 30 kişidir, kayıt için formu doldurun: https://forms.kampus.test/arduino-atolye

Robotik Kulübü"""),
]

# Canlı demoda içe aktarılacak, henüz sistemde olmayan sentetik e-postalar
DEMO_INBOX = [
    dict(id="demo-robot-yarisma", sender="Mekatronik Topluluğu", subject="Otonom Robot Yarışması 2027 Başvuruları Açıldı",
         body="""Değerli öğrencilerimiz,

Üniversitemiz Mekatronik Topluluğu ve Mühendislik Fakültesi iş birliğiyle bu yıl üçüncüsü düzenlenecek olan Otonom Robot Yarışması için başvurular açılmıştır. Yarışmada takımlar, labirent içinde engellerden kaçarak hedefe en kısa sürede ulaşan otonom robotlar tasarlayacaktır. Robotların Arduino veya Raspberry Pi tabanlı olması, sensör verilerini işleyerek motor kontrolünü kendi başına yapması beklenmektedir. Görüntü işleme kullanan takımlara ek puan verilecektir.

Yarışma 23 Ocak 2027 tarihinde saat 10:00'da Mühendislik Fakültesi Kapalı Spor Salonunda gerçekleştirilecektir. Takımlar 2 ile 4 kişiden oluşmalıdır ve her takımda en az bir mühendislik öğrencisi bulunması zorunludur. Dereceye giren ilk üç takıma toplam 60.000 TL ödül verilecek, ayrıca finalist takımlara sponsor firmalarda staj imkânı sunulacaktır.

Yarışmaya hazırlık amacıyla 9 Ocak 2027 tarihinde motor sürücüleri ve sensör kalibrasyonu üzerine bir ön eğitim de düzenlenecektir. Ön eğitime katılım zorunlu değildir ancak tavsiye edilir.

Başvurular 5 Ocak 2027 tarihine kadar https://robot.kampus.test/basvuru adresinden yapılabilir. Sorularınız için topluluk e-posta adresimize yazabilirsiniz.

Başarılar dileriz,
Mekatronik Topluluğu"""),
    dict(id="demo-mobil-staj", sender="Kariyer Merkezi", subject="Mobil Uygulama Geliştirici Stajyer Alımı",
         body="""Merhaba,

Bir fintech şirketi, mobil ekibine React Native ve TypeScript bilen stajyerler aramaktadır. Stajyerler gerçek bir ödeme uygulamasının arayüz geliştirmesinde görev alacak ve REST API entegrasyonu yapacaktır. Staj uzaktan veya hibrit olarak yapılabilir.

Yalnızca 3. ve 4. sınıf öğrencileri başvurabilir. Git kullanımı ve en az bir yayınlanmış ya da GitHub'da paylaşılmış mobil proje gereklidir.

Son başvuru: 18 Aralık 2026
Başvuru linki: https://kariyer.kampus.test/basvuru/mobil-staj

Kariyer Merkezi"""),
    dict(id="demo-genel", sender="Rektörlük", subject="Duyuru",
         body="""Değerli öğrencilerimiz, yeni yıl nedeniyle 1 Ocak 2027 tarihinde üniversitemizde eğitim öğretime ara verilecektir. Tüm idari birimler kapalı olacaktır.

Rektörlük"""),
    dict(id="demo-satranc-ai", sender="Satranç Topluluğu", subject="Satranç ve Yapay Zekâ Söyleşisi",
         body="""Satranç Topluluğu ve Yapay Zekâ Topluluğu ortaklığında satranç motorlarının nasıl çalıştığını anlatan bir söyleşi düzenliyoruz. Söyleşide arama algoritmaları ve derin öğrenme tabanlı satranç motorları konuşulacak. Söyleşi 15 Aralık 2026 saat 17:00'de Merkez Kütüphane Etkinlik Salonunda yapılacaktır. Herkes davetlidir."""),
]
