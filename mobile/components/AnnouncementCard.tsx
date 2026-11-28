import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { daysLeft, fmtDate, relTime } from '../constants/format';
import { C, S, T } from '../constants/theme';
import type { Announcement } from '../types/api';
import { Card, Icon, IconName, ScoreBadge } from './ui';

/** Yalnızca gerçekten dikkat gerektiren durumlar (yaklaşan / geçmiş son başvuru) */
export function DeadlineBadge({ a }: { a: Announcement }) {
  if (a.deadline_status === 'passed') return <Text style={[T.caption, { color: C.faint }]}>Başvuru kapandı</Text>;
  if (a.deadline_status === 'soon') {
    const d = daysLeft(a.deadline);
    return <Text style={[T.caption, { color: C.danger, fontWeight: '600' }]}>{d === 0 ? 'Son gün bugün' : `Son ${d} gün`}</Text>;
  }
  return null;
}

export function InfoLine({ icon, label, value, danger }: { icon: IconName; label: string; value: string | null | undefined; danger?: boolean }) {
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 6 }} accessibilityLabel={`${label}: ${value}`}>
      <View style={{ paddingTop: 2 }}><Icon name={icon} size={14} color={danger ? C.danger : C.faint} /></View>
      <Text style={[T.meta, { flex: 1, color: danger ? C.danger : C.textSecondary }]}>{value}</Text>
    </View>
  );
}

export function AnnouncementCard({ a, personalized, onToggleSave }: { a: Announcement; personalized?: boolean; onToggleSave: (a: Announcement) => void }) {
  const m = a.match;
  const passed = a.deadline_status === 'passed';
  const when = [fmtDate(a.event_date), a.event_time].filter(Boolean).join(', ');
  return (
    <Card onPress={() => router.push(`/announcement/${a.id}`)} style={passed ? { opacity: 0.65 } : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {!a.is_read ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.primary }} /> : null}
        <Text style={[T.overline, { flex: 1 }]} numberOfLines={1}>{a.category}</Text>
        <DeadlineBadge a={a} />
      </View>
      <Text style={[T.cardTitle, { marginTop: 8 }]}>{a.title}</Text>
      <Text style={[T.body, { marginTop: 6 }]} numberOfLines={4}>{a.summary}</Text>

      {(when || a.location || a.deadline) ? (
        <View style={{ marginTop: S.sm }}>
          <InfoLine icon="calendar" label="Tarih" value={when || null} />
          <InfoLine icon="map-pin" label="Yer" value={a.location} />
          <InfoLine icon="clock" label="Son başvuru" value={a.deadline ? `Son başvuru ${fmtDate(a.deadline)}` : null} danger={a.deadline_status === 'soon'} />
        </View>
      ) : null}

      {personalized && m?.reasons?.length ? (
        <View style={{ backgroundColor: C.bgSecondary, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, marginTop: S.md }}>
          <Text style={[T.meta, { color: C.navy }]} numberOfLines={2}>{m.reasons[0]}</Text>
        </View>
      ) : null}
      {m && !m.eligible ? <Text style={[T.caption, { color: C.danger, marginTop: S.sm }]}>{m.eligibility_note}</Text> : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: S.md, gap: S.md }}>
        <Text style={T.caption}>{a.sender ? `${a.sender} · ` : ''}{relTime(a.received_at)}</Text>
        <View style={{ flex: 1 }} />
        {personalized && m ? <ScoreBadge score={m.score} /> : null}
        <Pressable onPress={() => onToggleSave(a)} hitSlop={10} accessibilityLabel={a.is_saved ? 'Kaydedildi' : 'Kaydet'}
          style={({ pressed }) => [{ padding: 2 }, pressed && { transform: [{ scale: 0.9 }] }]}>
          <Icon name="bookmark" size={18} color={a.is_saved ? C.primary : C.faint} />
        </Pressable>
        <Icon name="chevron-right" size={18} color={C.faint} />
      </View>
    </Card>
  );
}
