import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { C, GRADE_LABEL, S } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import type { StudentCard as SC } from '../types/api';
import { ContactButtons } from './Contact';
import { Avatar, Button, Card, Chip, ChipRow, ScoreBadge } from './ui';

export function StudentCard({ s }: { s: SC }) {
  const { profile } = useAuth();
  const m = s.match;
  const comp = m?.kind === 'complementary';
  return (
    <Card highlight={!!m}>
      <View style={{ flexDirection: 'row', gap: S.md, alignItems: 'center' }}>
        <Avatar first={s.first_name} last={s.last_name} size={48} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: C.text }}>{s.first_name} {s.last_name}</Text>
          <Text style={{ color: C.muted, fontSize: 13 }}>{s.department}{s.grade ? ` · ${GRADE_LABEL[s.grade]}` : ''}</Text>
        </View>
        {m ? <ScoreBadge score={m.score} /> : null}
      </View>
      {comp ? <View style={{ marginTop: S.sm }}><Chip small tone="success" label="🧩 Tamamlayıcı yetkinlik" /></View> : null}
      {s.about ? <Text style={{ color: C.text, marginTop: S.sm, fontSize: 13 }} numberOfLines={2}>{s.about}</Text> : null}
      {m?.reasons?.length ? (
        <View style={{ backgroundColor: comp ? C.successSoft : C.aiSoft, borderRadius: 10, padding: 10, marginTop: S.sm }}>
          <Text style={{ color: comp ? C.success : C.ai, fontSize: 11, fontWeight: '800' }}>✨ NEDEN ÖNERİLDİ?</Text>
          {m.reasons.slice(0, 2).map(r => <Text key={r} style={{ color: C.text, fontSize: 13, marginTop: 2 }}>{r}</Text>)}
        </View>
      ) : null}
      <View style={{ marginTop: S.sm, gap: 6 }}>
        <ChipRow items={s.interests} max={3} small />
        <ChipRow items={[...s.technologies, ...s.skills]} max={5} small tone="primary" />
        <ChipRow items={s.collab.filter(c => c !== 'Şu anda müsait değilim')} small tone="success" />
        {s.collab.includes('Şu anda müsait değilim') ? <ChipRow items={['Şu anda müsait değil']} small tone="warn" /> : null}
      </View>
      <View style={{ marginTop: S.md, gap: S.sm }}>
        <Button title="Profili Gör" small variant="outline" onPress={() => router.push(`/student/${s.user_id}`)} />
        <ContactButtons email={s.email} toName={s.first_name} fromName={profile ? `${profile.first_name} ${profile.last_name}` : undefined} />
      </View>
    </Card>
  );
}
