export const FACULTIES = [
  'Mühendislik Fakültesi',
  'İktisadi ve İdari Bilimler Fakültesi',
  'Fen-Edebiyat Fakültesi',
  'Güzel Sanatlar ve Tasarım Fakültesi',
];

export const OPTIONS = {
  interests: ['Yapay zekâ', 'Siber güvenlik', 'Robotik', 'Mobil uygulama geliştirme', 'Web geliştirme', 'Veri bilimi',
    'Girişimcilik', 'Tasarım', 'Elektronik', 'Oyun geliştirme'],
  hobbies: ['Satranç', 'Spor', 'Kitap okuma', 'Müzik', 'Kampçılık', 'Fotoğrafçılık', 'Resim', 'Yüzme', 'Yabancı dil öğrenme'],
  skills: ['Backend geliştirme', 'Frontend geliştirme', 'Mobil uygulama geliştirme', 'Veritabanı yönetimi', 'Veri analizi',
    'Ağ güvenliği', 'Görüntü işleme', 'Elektronik devre tasarımı'],
  abilities: ['Takım çalışması', 'Liderlik', 'Sunum hazırlama', 'Problem çözme', 'Proje yönetimi', 'İletişim', 'Grafik tasarım'],
  technologies: ['Python', 'Java', 'JavaScript', 'TypeScript', 'React', 'React Native', 'Laravel', 'PHP', 'MySQL', 'Docker',
    'Linux', 'Arduino', 'OpenCV'],
  learning: ['Yapay zekâ', 'Backend geliştirme', 'Mobil uygulama geliştirme', 'Laravel', 'React Native', 'Docker', 'Veri analizi'],
  opportunities: ['Staj', 'İş fırsatları', 'Erasmus', 'Yurt dışı programları', 'Hackathon', 'Yarışma', 'Burs', 'Eğitim',
    'Sertifika programı', 'Akademik proje', 'Seminer', 'Sosyal etkinlik'],
  languages: ['İngilizce A2', 'İngilizce B1', 'İngilizce B2', 'İngilizce C1', 'Almanca A2', 'Almanca B1', 'Fransızca A2'],
  collab: ['Proje tekliflerine açığım', 'Ekip arkadaşı arıyorum', 'Öğrenmeye açığım', 'Bilgimi paylaşabilirim', 'Şu anda müsait değilim'],
};

export const FIELD_LABELS: Record<keyof typeof OPTIONS, string> = {
  interests: 'İlgi alanları',
  hobbies: 'Hobiler',
  skills: 'Yetkinlikler',
  abilities: 'Yetenekler',
  technologies: 'Teknolojiler',
  learning: 'Öğrenmek istediklerim',
  opportunities: 'Fırsat tercihleri',
  languages: 'Yabancı diller',
  collab: 'İş birliği durumu',
};
