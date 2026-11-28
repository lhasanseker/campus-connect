// Akademik birim veri seti (sentetik kampüs; Türkiye'deki yaygın fakülte/bölüm adlarıyla)
export const ACADEMICS: Record<string, string[]> = {
  'Mühendislik Fakültesi': ['Bilgisayar Mühendisliği', 'Yazılım Mühendisliği', 'Elektrik-Elektronik Mühendisliği', 'Makine Mühendisliği',
    'Endüstri Mühendisliği', 'İnşaat Mühendisliği', 'Kimya Mühendisliği', 'Mekatronik Mühendisliği', 'Biyomedikal Mühendisliği',
    'Gıda Mühendisliği', 'Çevre Mühendisliği', 'Harita Mühendisliği', 'Malzeme Bilimi ve Mühendisliği', 'Uçak Mühendisliği'],
  'Mimarlık Fakültesi': ['Mimarlık', 'İç Mimarlık', 'Şehir ve Bölge Planlama', 'Peyzaj Mimarlığı'],
  'Tıp Fakültesi': ['Tıp'],
  'Diş Hekimliği Fakültesi': ['Diş Hekimliği'],
  'Eczacılık Fakültesi': ['Eczacılık'],
  'Veteriner Fakültesi': ['Veterinerlik'],
  'Sağlık Bilimleri Fakültesi': ['Hemşirelik', 'Ebelik', 'Fizyoterapi ve Rehabilitasyon', 'Beslenme ve Diyetetik', 'Sağlık Yönetimi',
    'Odyoloji'],
  'Fen-Edebiyat Fakültesi': ['Matematik', 'Fizik', 'Kimya', 'Biyoloji', 'Moleküler Biyoloji ve Genetik', 'İstatistik', 'Psikoloji',
    'Sosyoloji', 'Tarih', 'Türk Dili ve Edebiyatı', 'İngiliz Dili ve Edebiyatı', 'Felsefe', 'Coğrafya', 'Arkeoloji'],
  'İktisadi ve İdari Bilimler Fakültesi': ['İşletme', 'Ekonomi', 'Kamu Yönetimi', 'Uluslararası İlişkiler', 'Siyaset Bilimi',
    'Maliye', 'Yönetim Bilişim Sistemleri', 'Çalışma Ekonomisi ve Endüstri İlişkileri'],
  'Hukuk Fakültesi': ['Hukuk'],
  'Eğitim Fakültesi': ['Bilgisayar ve Öğretim Teknolojileri Öğretmenliği', 'Matematik Öğretmenliği', 'Fen Bilgisi Öğretmenliği',
    'İngilizce Öğretmenliği', 'Okul Öncesi Öğretmenliği', 'Sınıf Öğretmenliği', 'Rehberlik ve Psikolojik Danışmanlık',
    'Türkçe Öğretmenliği', 'Özel Eğitim Öğretmenliği'],
  'İletişim Fakültesi': ['Gazetecilik', 'Halkla İlişkiler ve Tanıtım', 'Radyo, Televizyon ve Sinema', 'Yeni Medya ve İletişim'],
  'Güzel Sanatlar ve Tasarım Fakültesi': ['Grafik Tasarım', 'Endüstriyel Tasarım', 'Resim', 'Müzik', 'Moda ve Tekstil Tasarımı',
    'Görsel İletişim Tasarımı', 'Sahne Sanatları'],
  'Spor Bilimleri Fakültesi': ['Antrenörlük Eğitimi', 'Beden Eğitimi ve Spor Öğretmenliği', 'Spor Yöneticiliği', 'Rekreasyon'],
  'Turizm Fakültesi': ['Turizm İşletmeciliği', 'Gastronomi ve Mutfak Sanatları', 'Turizm Rehberliği'],
  'Ziraat Fakültesi': ['Tarla Bitkileri', 'Bahçe Bitkileri', 'Tarım Ekonomisi', 'Bitki Koruma', 'Zootekni', 'Toprak Bilimi ve Bitki Besleme'],
  'Su Ürünleri Fakültesi': ['Su Ürünleri Mühendisliği'],
  'İlahiyat Fakültesi': ['İlahiyat'],
  'Havacılık ve Uzay Bilimleri Fakültesi': ['Pilotaj', 'Havacılık Yönetimi', 'Uzay Mühendisliği'],
};

export const FACULTIES = Object.keys(ACADEMICS);
export const ALL_DEPARTMENTS = [...new Set(Object.values(ACADEMICS).flat())].sort((a, b) => a.localeCompare(b, 'tr'));

export const GRADES = [
  { value: 0, label: 'Hazırlık' }, { value: 1, label: '1. sınıf' }, { value: 2, label: '2. sınıf' }, { value: 3, label: '3. sınıf' },
  { value: 4, label: '4. sınıf' }, { value: 5, label: '5. sınıf' }, { value: 6, label: '6. sınıf' },
];

/** Türkçe duyarlı normalize (İ/I, â) */
export function trNorm(s: string) {
  return s.toLocaleLowerCase('tr-TR').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').trim();
}

/** Yazılan ifade: seçeneğin başı veya herhangi bir kelimesinin başı ile eşleşir ("m" → Mimarlık, Mühendislik) */
export function matchesQuery(option: string, query: string) {
  const q = trNorm(query);
  if (!q) return true;
  const o = trNorm(option);
  return o.startsWith(q) || o.split(/[\s\-,]+/).some(w => w.startsWith(q));
}
