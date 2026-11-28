export const C = {
  primary: '#4F46E5',
  primaryDark: '#4338CA',
  primarySoft: '#EEF2FF',
  ai: '#7C3AED',
  aiSoft: '#F5F3FF',
  bg: '#F8FAFC',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  warn: '#D97706',
  warnSoft: '#FEF3C7',
};

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const R = { card: 16, chip: 999, input: 12 };

const AVATAR_COLORS = ['#4F46E5', '#0EA5E9', '#16A34A', '#D97706', '#DB2777', '#7C3AED', '#0D9488', '#EA580C'];
export function avatarColor(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export const CATEGORY_COLORS: Record<string, string> = {
  'Staj ve iş fırsatları': '#0EA5E9',
  'Hackathon ve yarışmalar': '#7C3AED',
  'Burslar': '#16A34A',
  'Erasmus ve yurt dışı fırsatları': '#0D9488',
  'Eğitim ve sertifika programları': '#D97706',
  'Seminer ve konferanslar': '#DB2777',
  'Akademik projeler': '#4F46E5',
  'Öğrenci topluluğu etkinlikleri': '#EA580C',
  'Sosyal etkinlikler': '#EC4899',
  'Genel üniversite duyuruları': '#64748B',
};

export const GRADE_LABEL: Record<number, string> = { 0: 'Hazırlık', 1: '1. sınıf', 2: '2. sınıf', 3: '3. sınıf', 4: '4. sınıf', 5: '5. sınıf', 6: '6. sınıf' };
export const STATUS_LABEL: Record<string, string> = { idea: 'Fikir aşamasında', in_progress: 'Geliştirme aşamasında', done: 'Tamamlandı' };
