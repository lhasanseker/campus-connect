import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { CATEGORY_COLORS, C, S } from '../constants/theme';
import { daysLeft, fmtDate, relTime } from '../constants/format';
import type { Announcement } from '../types/api';
import { Card, Chip, ChipRow, ScoreBadge } from './ui';

export function DeadlineBadge({ a }: { a: Announcement }) {
  if (a.deadline_status === 'passed') return <Chip small tone="default" label="Başvuru süresi doldu" />;
  if (a.deadline_status === 'soon') {
    const d = daysLeft(a.deadline);
    return <Chip small tone="danger" label={d === 0 ? '⏰ Son gün bugün' : `⏰ Son ${d} gün`} />;
  }
  return null;
}

export function InfoLine({ icon, label, value }: { icon: string; label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
      <Text style={{ width: 18 }}>{icon}</Text>
      <Text style={{ color: C.muted, fontSize: 13 }}>{label}: </Text>
      <Text style={{ color: C.text, fontSize: 13, flex: 1, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

export function AnnouncementCard({ a, personalized, onToggleSave }: { a: Announcement; personalized?: boolean; onToggleSave: (a: Announcement) => void }) {
  const catColor = CATEGORY_COLORS[a.category] ?? C.muted;
  const m = a.match;
  const passed = a.deadline_status === 'passed';
  return (
    <Card onPress={() => router.push(`/announcement/${a.id}`)} highlight={personalized} style={passed ? { opacity: 0.7 } : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
        {!a.is_read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.primary }} />}
        <Text style={{ color: catColor, fontWeight: '800', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4 }}>{a.category}</Text>
        <Text style={{ color: C.muted, fontSize: 11 }}>· {relTime(a.received_at)}</Text>
        <View style={{ flex: 1 }} />
        <DeadlineBadge a={a} />
      </View>
      <View style={{ flexDirection: 'row', gap: S.md }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: a.is_read ? '700' : '800', color: C.text }}>{a.title}</Text>
          {a.sender ? <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{a.sender}</Text> : null}
        </View>
        {personalized && m ? <ScoreBadge score={m.score} /> : null}
      </View>
      <View style={{ backgroundColor: C.aiSoft, borderRadius: 10, padding: 10, marginTop: S.sm }}>
        <Text style={{ color: C.ai, fontSize: 11, fontWeight: '800', marginBottom: 2 }}>✨ AI ÖZETİ</Text>
        <Text style={{ color: C.text, fontSize: 14, lineHeight: 20 }}>{a.summary}</Text>
      </View>
      <InfoLine icon="📅" label="Tarih" value={[fmtDate(a.event_date), a.event_time].filter(Boolean).join(' · ') || null} />
      <InfoLine icon="📍" label="Yer" value={a.location} />
      <InfoLine icon="⏳" label="Son başvuru" value={fmtDate(a.deadline)} />
      <InfoLine icon="🎯" label="Hedef kitle" value={a.target_audience} />
      {m && !m.eligible ? <Text style={{ color: C.danger, fontSize: 12, marginTop: 6, fontWeight: '600' }}>⚠ {m.eligibility_note}</Text> : null}
      {personalized && m?.reasons?.length ? (
        <View style={{ marginTop: S.sm }}>
          <Text style={{ color: C.ai, fontSize: 12, fontWeight: '700' }}>Neden önerildi?</Text>
          <Text style={{ color: C.text, fontSize: 13, marginTop: 2 }}>{m.reasons[0]}</Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: S.md, gap: S.sm }}>
        <View style={{ flex: 1 }}><ChipRow items={a.tags} max={3} small tone="primary" /></View>
        <Pressable onPress={() => onToggleSave(a)} hitSlop={10}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: a.is_saved ? C.primary : C.muted }}>{a.is_saved ? '★ Kaydedildi' : '☆ Kaydet'}</Text>
        </Pressable>
        <Text style={{ color: C.primary, fontWeight: '700', fontSize: 13 }}>Detaylar ›</Text>
      </View>
    </Card>
  );
}
