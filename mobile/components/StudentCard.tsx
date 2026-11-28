import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { C, GRADE_LABEL, S, T } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import type { CardMatch, StudentCard as SC } from '../types/api';
import { openMail } from './Contact';
import { Avatar, Button, Card, ScoreBadge, TextList } from './ui';

const GROUPS: { types: CardMatch['type'][]; rec: string; search: string }[] = [
  { types: ['complementary'], rec: 'Projen için aradığın yetkinlikler', search: 'Yetkinlikler' },
  { types: ['interest'], rec: 'Ortak ilgi alanlarınız', search: 'İlgi alanları' },
  { types: ['technology'], rec: 'Ortak teknolojiler', search: 'Teknolojiler' },
  { types: ['skill', 'ability'], rec: 'Ortak yetkinlikler', search: 'Yetkinlikler' },
  { types: ['learning'], rec: 'İkinizin de öğrenmek istedikleri', search: 'Öğrenmek istedikleri' },
  { types: ['hobby'], rec: 'Ortak hobiler', search: 'Hobiler' },
  { types: ['project'], rec: 'Projeler', search: 'Projeler' },
  { types: ['academic'], rec: 'Akademik', search: 'Akademik' },
];

/** Sade kart: yalnızca eşleşen bilgiler düz metin olarak; ayrıntılar Profili Gör ekranında */
export function StudentCard({ s, searching }: { s: SC; searching?: boolean }) {
  const { profile } = useAuth();
  const groups = GROUPS.map(g => ({ label: searching ? g.search : g.rec, values: s.matches.filter(m => g.types.includes(m.type)).map(m => m.value) }))
    .filter(g => g.values.length)
    .reduce<{ label: string; values: string[] }[]>((acc, g) => {
      const ex = acc.find(x => x.label === g.label);
      ex ? ex.values.push(...g.values) : acc.push(g);
      return acc;
    }, []);
  return (
    <Card>
      <View style={{ flexDirection: 'row', gap: S.md, alignItems: 'center' }}>
        <Avatar first={s.first_name} last={s.last_name} size={44} />
        <View style={{ flex: 1 }}>
          <Text style={T.cardTitle}>{s.first_name} {s.last_name}</Text>
          <Text style={T.meta}>{s.department}{s.grade != null ? ` · ${GRADE_LABEL[s.grade]}` : ''}</Text>
        </View>
        {s.match ? <ScoreBadge score={s.match.score} /> : null}
      </View>
      {groups.length ? (
        <View style={{ marginTop: S.md, gap: S.sm }}>
          {groups.slice(0, 3).map(g => <TextList key={g.label} label={g.label} values={g.values} />)}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: S.sm, marginTop: S.lg }}>
        <Button title="Profili Gör" small variant="outline" style={{ flex: 1 }} onPress={() => router.push(`/student/${s.user_id}`)} />
        {s.email ? <Button title="E-posta ile Ulaş" icon="mail" small style={{ flex: 1.3 }}
          onPress={() => openMail(s.email!, s.first_name, profile ? `${profile.first_name} ${profile.last_name}` : undefined)} /> : null}
      </View>
    </Card>
  );
}
