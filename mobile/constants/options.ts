// İş birliği durumu: yalnızca sabit seçenekler (backend app/vocab.py COLLAB_OPTIONS ile aynı)
export const COLLAB_OPTIONS = [
  'Proje tekliflerine açığım', 'Ekip arkadaşı arıyorum', 'Yeni bir projeye katılmak istiyorum', 'Akademik iş birliğine açığım',
  'Öğrenmeye açığım', 'Öğretmeye açığım', 'Mentorluk almaya açığım', 'Mentorluk vermeye açığım',
  'Bilgi ve deneyim paylaşmaya açığım', 'Yarışma ve hackathon ekibi arıyorum', 'Sosyal etkinliklere açığım',
  'Şu anda iş birliğine açık değilim',
];
export const NOT_OPEN = 'Şu anda iş birliğine açık değilim';

export type TagField = 'interests' | 'hobbies' | 'skills' | 'abilities' | 'technologies' | 'learning' | 'languages';
export const TAG_FIELDS: TagField[] = ['interests', 'hobbies', 'skills', 'abilities', 'technologies', 'learning', 'languages'];

export const FIELD_LABELS: Record<TagField | 'collab', string> = {
  interests: 'İlgi alanları',
  hobbies: 'Hobiler',
  skills: 'Yetkinlikler',
  abilities: 'Yetenekler',
  technologies: 'Teknolojiler',
  learning: 'Öğrenmek istediklerim',
  languages: 'Yabancı diller',
  collab: 'İş birliği durumu',
};

export const FIELD_PLACEHOLDERS: Record<TagField, string> = {
  interests: 'ör. Yapay zekâ', hobbies: 'ör. Satranç', skills: 'ör. Backend geliştirme', abilities: 'ör. Takım çalışması',
  technologies: 'ör. Python', learning: 'ör. Görüntü işleme', languages: 'ör. İngilizce B2',
};

// Kategori renkleri (profil satırları ve network eşleşme etiketleri ortak kullanır)
export const FIELD_COLORS: Record<string, string> = {
  interests: '#4F46E5', interest: '#4F46E5',
  hobbies: '#DB2777', hobby: '#DB2777',
  skills: '#0284C7', skill: '#0284C7',
  abilities: '#D97706', ability: '#D97706',
  technologies: '#7C3AED', technology: '#7C3AED',
  learning: '#0D9488',
  languages: '#475569', language: '#475569',
  collab: '#16A34A', complementary: '#16A34A',
  project: '#EA580C', academic: '#64748B',
};
