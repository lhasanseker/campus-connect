import { Platform } from 'react-native';

/** CampusConnect tasarım sistemi — beyaz zemin, siyah/lacivert/antrasit/gri; renk yalnızca işlev taşır */
export const C = {
  // yüzeyler
  bg: '#FFFFFF',
  bgSecondary: '#F7F8FA',
  card: '#FFFFFF',
  subtle: '#F1F3F6',
  selected: '#E8EDF4',
  border: '#E5E7EB',
  borderStrong: '#D0D5DD',
  // metin
  text: '#111827',
  textSecondary: '#475467',
  muted: '#667085',
  faint: '#98A2B3',
  // aksiyon
  primary: '#101C32',
  primaryDark: '#0B1424',
  navy: '#344764',
  primarySoft: '#E8EDF4',
  // durum
  danger: '#A12D3D',
  dangerSoft: '#FAF0F1',
  success: '#426B57',
  successSoft: '#EEF4F0',
  warn: '#A12D3D',
  warnSoft: '#FAF0F1',
  // geriye dönük adlar (eski "ai" vurgusu artık lacivert)
  ai: '#344764',
  aiSoft: '#F1F3F6',
  primaryDarkText: '#0B1424',
};

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };
export const R = { card: 14, chip: 8, input: 12, pill: 999, sheet: 22 };

export const T = {
  screenTitle: { fontSize: 29, fontWeight: '700' as const, letterSpacing: -0.6, color: C.text },
  section: { fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.3, color: C.text },
  cardTitle: { fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.2, color: C.text, lineHeight: 23 },
  body: { fontSize: 15, lineHeight: 22, color: C.textSecondary },
  bodyStrong: { fontSize: 15, lineHeight: 22, color: C.text, fontWeight: '500' as const },
  meta: { fontSize: 13, lineHeight: 18, color: C.muted },
  caption: { fontSize: 12, lineHeight: 16, color: C.muted },
  overline: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.6, color: C.muted, textTransform: 'uppercase' as const },
  label: { fontSize: 13, fontWeight: '600' as const, color: C.text },
};

export const SHADOW = Platform.select({
  web: { boxShadow: '0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.03)' } as any,
  default: { shadowColor: '#101828', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
});
export const SHADOW_FLOAT = Platform.select({
  web: { boxShadow: '0 8px 30px rgba(16,24,40,0.10), 0 1px 2px rgba(16,24,40,0.06)' } as any,
  default: { shadowColor: '#101828', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
});

export const ICON = { sm: 14, md: 18, lg: 22 };
export const DUR = { fast: 150, base: 200, slow: 250 };

/** Avatarlar: yalnızca lacivert/antrasit tonları (rastgele renk yok) */
const AVATAR_TONES = ['#101C32', '#344764', '#1F2937', '#475467'];
export function avatarColor(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

/** Kategori renkleri kaldırıldı — kategori nötr metin olarak gösterilir */
export const CATEGORY_COLORS: Record<string, string> = {
  'Staj ve iş fırsatları': C.muted, 'Hackathon ve yarışmalar': C.muted, 'Burslar': C.muted,
  'Erasmus ve yurt dışı fırsatları': C.muted, 'Eğitim ve sertifika programları': C.muted, 'Seminer ve konferanslar': C.muted,
  'Akademik projeler': C.muted, 'Öğrenci topluluğu etkinlikleri': C.muted, 'Sosyal etkinlikler': C.muted,
  'Genel üniversite duyuruları': C.muted,
};

export const GRADE_LABEL: Record<number, string> = { 0: 'Hazırlık', 1: '1. sınıf', 2: '2. sınıf', 3: '3. sınıf', 4: '4. sınıf', 5: '5. sınıf', 6: '6. sınıf' };
export const STATUS_LABEL: Record<string, string> = { idea: 'Fikir aşamasında', in_progress: 'Geliştirme aşamasında', done: 'Tamamlandı' };
