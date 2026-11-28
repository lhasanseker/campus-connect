"""Kategori tanımları ve etiket sözlüğü (AI analizinde aday terimler; sonuçlar sabit değildir)."""

CATEGORIES = {
    "Staj ve iş fırsatları": {
        "proto": "Şirketlerde yaz stajı, uzun dönem staj, yarı zamanlı iş, kariyer ve işe alım fırsatı, stajyer alımı",
        "kw": ["staj", "stajyer", "işe alım", "iş ilanı", "kariyer", "pozisyon", "yarı zamanlı", "tam zamanlı", "istihdam"],
        "opps": ["Staj", "İş fırsatları"],
    },
    "Hackathon ve yarışmalar": {
        "proto": "Hackathon, proje yarışması, kodlama yarışması, ödüllü takım yarışması, ideathon",
        "kw": ["hackathon", "game jam", "yarışma", "ideathon", "ödül", "datathon", "takım halinde", "jüri", "finalist", "teknofest"],
        "opps": ["Hackathon", "Yarışma"],
    },
    "Burslar": {
        "proto": "Öğrencilere burs programı, karşılıksız burs, başarı bursu, maddi destek başvurusu",
        "kw": ["burs", "bursu", "burslu", "maddi destek", "karşılıksız"],
        "opps": ["Burs"],
    },
    "Erasmus ve yurt dışı fırsatları": {
        "proto": "Erasmus öğrenim hareketliliği, yurt dışında değişim programı, yaz okulu, uluslararası program",
        "kw": ["erasmus", "yurt dışı", "yurtdışı", "değişim program", "hareketlilik", "exchange", "yaz okulu", "uluslararası"],
        "opps": ["Erasmus", "Yurt dışı programları"],
    },
    "Eğitim ve sertifika programları": {
        "proto": "Eğitim programı, atölye, kurs, bootcamp, sertifikalı eğitim, uygulamalı workshop",
        "kw": ["eğitim", "sertifika", "kurs", "atölye", "workshop", "bootcamp", "eğitmen", "uygulamalı"],
        "opps": ["Eğitim", "Sertifika programı"],
    },
    "Seminer ve konferanslar": {
        "proto": "Seminer, konferans, söyleşi, panel, konuşmacı sunumu, zirve",
        "kw": ["seminer", "konferans", "söyleşi", "panel", "konuşmacı", "zirve", "sempozyum", "webinar"],
        "opps": ["Seminer"],
    },
    "Akademik projeler": {
        "proto": "Akademik araştırma projesi, TÜBİTAK projesi, laboratuvarda araştırma asistanı, öğretim üyesi ile proje",
        "kw": ["araştırma projesi", "tübitak", "2209", "araştırma", "laboratuvar", "proje asistanı", "öğretim üyesi", "akademik"],
        "opps": ["Akademik proje"],
    },
    "Öğrenci topluluğu etkinlikleri": {
        "proto": "Öğrenci kulübü ve topluluk etkinliği, kulüp tanışma toplantısı, topluluk üyelik",
        "kw": ["kulüp", "kulübü", "topluluk", "topluluğu", "üye alımı", "tanışma toplantısı"],
        "opps": ["Sosyal etkinlik"],
    },
    "Sosyal etkinlikler": {
        "proto": "Sosyal etkinlik, konser, turnuva, gezi, kamp, spor etkinliği, film gösterimi, festival",
        "kw": ["konser", "turnuva", "gezi", "kamp", "festival", "film", "spor", "satranç", "müzik", "sergi", "tiyatro"],
        "opps": ["Sosyal etkinlik"],
    },
    "Genel üniversite duyuruları": {
        "proto": "Genel üniversite duyurusu, akademik takvim, sınav programı, kayıt yenileme, ders seçimi, idari bilgilendirme",
        "kw": ["sınav", "kayıt yenileme", "ders seçimi", "akademik takvim", "harç", "danışman", "mezuniyet", "bilgilendirme", "ders programı"],
        "opps": [],
    },
}
GENERAL = "Genel üniversite duyuruları"

# Etiket sözlüğü: görünen ad -> metinde aranacak eş anlamlılar (normalize, küçük harf)
TAG_ALIASES = {
    "Yapay zekâ": ["yapay zeka", "makine öğrenmesi", "derin öğrenme", "machine learning", "llm"],
    "Siber güvenlik": ["siber güvenlik", "ctf", "sızma testi", "ağ güvenliği"],
    "Robotik": ["robotik", "robot"],
    "Mobil uygulama geliştirme": ["mobil uygulama", "mobil geliştirme", "android", "ios"],
    "Web geliştirme": ["web geliştirme", "web uygulama", "frontend", "full stack", "fullstack"],
    "Veri bilimi": ["veri bilimi", "veri analizi", "data science", "datathon", "büyük veri"],
    "Girişimcilik": ["girişimcilik", "girişim", "startup", "yatırımcı"],
    "Tasarım": ["tasarım", "ui/ux", "ux", "figma"],
    "Elektronik": ["elektronik", "devre", "gömülü sistem", "pcb"],
    "Oyun geliştirme": ["oyun geliştir", "unity", "game jam", "oyun motoru"],
    "Bulut bilişim": ["bulut", "cloud", "aws", "azure"],
    "Python": ["python"],
    "Java": ["java "],
    "JavaScript": ["javascript"],
    "TypeScript": ["typescript"],
    "React": ["react "],
    "React Native": ["react native"],
    "Laravel": ["laravel"],
    "PHP": ["php"],
    "MySQL": ["mysql", "sql"],
    "Docker": ["docker", "kubernetes"],
    "Linux": ["linux"],
    "Arduino": ["arduino"],
    "OpenCV": ["opencv"],
    "Görüntü işleme": ["görüntü işleme", "bilgisayarlı görü", "computer vision"],
    "Backend geliştirme": ["backend", "rest api", "sunucu tarafı"],
    "Satranç": ["satranç"],
    "Müzik": ["müzik", "konser"],
    "Fotoğrafçılık": ["fotoğraf"],
    "Spor": ["spor", "turnuva", "futbol", "basketbol", "voleybol"],
    "Kampçılık": ["kamp ", "doğa yürüyüşü"],
    "Kitap okuma": ["kitap", "edebiyat", "okuma grubu"],
    "Yabancı dil": ["ingilizce", "almanca", "toefl", "ielts", "yds"],
    "Sunum hazırlama": ["sunum"],
    "Liderlik": ["liderlik"],
}

# İş birliği durumu — yalnızca bu sabit seçenekler (PROJECT.md Ek B-5)
COLLAB_OPTIONS = [
    "Proje tekliflerine açığım", "Ekip arkadaşı arıyorum", "Yeni bir projeye katılmak istiyorum",
    "Akademik iş birliğine açığım", "Öğrenmeye açığım", "Öğretmeye açığım", "Mentorluk almaya açığım",
    "Mentorluk vermeye açığım", "Bilgi ve deneyim paylaşmaya açığım", "Yarışma ve hackathon ekibi arıyorum",
    "Sosyal etkinliklere açığım", "Şu anda iş birliğine açık değilim",
]
NOT_OPEN = "Şu anda iş birliğine açık değilim"
# Eski değer → yeni değer (mevcut veritabanı için veri kaybı olmadan geçiş)
COLLAB_MIGRATION = {"Bilgimi paylaşabilirim": "Bilgi ve deneyim paylaşmaya açığım", "Şu anda müsait değilim": NOT_OPEN}
