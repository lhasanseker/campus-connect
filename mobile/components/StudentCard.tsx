import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { FIELD_COLORS } from '../constants/options';
import { C, GRADE_LABEL, S } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import type { StudentCard as SC } from '../types/api';
import { openMail } from './Contact';
import { Avatar, Button, Card, styles } from './ui';

/** Sade kart: yalnızca eşleşen alanlar renkli gösterilir; ayrıntılar Profili Gör ekranında */
export function StudentCard({ s }: { s: SC }) {
  const { profile } = useAuth();
  return (
    <Card style={{ padding: S.md }}>
      <View style={{ flexDirection: 'row', gap: S.md, alignItems: 'center' }}>
        <Avatar first={s.first_name} last={s.last_name} size={44} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: C.text }}>{s.first_name} {s.last_name}</Text>
          <Text style={{ color: C.muted, fontSize: 13 }}>{s.department}{s.grade != null ? ` · ${GRADE_LABEL[s.grade]}` : ''}</Text>
        </View>
      </View>
      {s.matches.length ? (
        <View style={[styles.row, { marginTop: S.sm }]}>
          {s.matches.map(m => {
            const color = FIELD_COLORS[m.type] ?? C.primary;
            return (
              <View key={m.type + m.value} style={{ backgroundColor: color + '14', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}>
                <Text style={{ color, fontSize: 12, fontWeight: '700' }}>{m.type === 'complementary' ? `🧩 ${m.value}` : m.value}</Text>
              </View>
            );
          })}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: S.sm, marginTop: S.md }}>
        <Button title="Profili Gör" small variant="outline" style={{ flex: 1 }} onPress={() => router.push(`/student/${s.user_id}`)} />
        {s.email ? <Button title="✉ E-posta ile Ulaş" small style={{ flex: 1 }}
          onPress={() => openMail(s.email!, s.first_name, profile ? `${profile.first_name} ${profile.last_name}` : undefined)} /> : null}
      </View>
    </Card>
  );
}
