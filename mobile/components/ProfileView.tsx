import { router } from 'expo-router';
import { Linking, Text, View } from 'react-native';
import { FIELD_COLORS, FIELD_LABELS } from '../constants/options';
import { C, GRADE_LABEL, S, STATUS_LABEL } from '../constants/theme';
import type { Profile } from '../types/api';
import { Avatar, Button, Card, Chip, ChipRow, SectionTitle } from './ui';

const ROWS = ['interests', 'hobbies', 'skills', 'abilities', 'technologies', 'learning', 'languages', 'collab'] as const;

/** Kendi profilim ve başka öğrenci profili için ortak, kompakt ve metin ağırlıklı görünüm */
export function ProfileView({ p, own, actions }: { p: Profile; own?: boolean; actions?: React.ReactNode }) {
  const rows = ROWS.filter(k => p[k]?.length);
  return (
    <View>
      <Card>
        <View style={{ flexDirection: 'row', gap: S.md, alignItems: 'center' }}>
          <Avatar first={p.first_name} last={p.last_name} size={60} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 19, fontWeight: '800', color: C.text }}>{p.first_name} {p.last_name}</Text>
            <Text style={{ color: C.muted }}>{p.department}{p.grade != null ? ` · ${GRADE_LABEL[p.grade]}` : ''}</Text>
            <Text style={{ color: C.muted, fontSize: 12 }}>{p.faculty}</Text>
          </View>
        </View>
        {p.email ? <Text style={{ color: C.primary, marginTop: S.sm, fontWeight: '600' }}>{p.email}</Text> : null}
        {p.about ? <Text style={{ color: C.text, marginTop: S.sm, lineHeight: 20 }}>{p.about}</Text> : null}
        {p.career_goals ? <Text style={{ color: C.muted, marginTop: 4 }}>🎯 {p.career_goals}</Text> : null}
        {p.linkedin_url ? <Text style={{ color: C.primary, marginTop: 4, fontWeight: '600' }} onPress={() => Linking.openURL(p.linkedin_url!)}>LinkedIn ↗</Text> : null}
        {actions ? <View style={{ marginTop: S.md }}>{actions}</View> : null}

        {rows.length ? (
          <View style={{ marginTop: S.lg, paddingTop: S.md, borderTopWidth: 1, borderTopColor: C.border, gap: 8 }}>
            {rows.map(k => (
              <Text key={k} style={{ lineHeight: 21, fontSize: 14 }}>
                <Text style={{ fontWeight: '800', color: C.text }}>{FIELD_LABELS[k]}: </Text>
                <Text style={{ color: FIELD_COLORS[k], fontWeight: '600' }}>{p[k].join(', ')}</Text>
              </Text>
            ))}
          </View>
        ) : null}
      </Card>

      <SectionTitle right={own ? <Button title="+ Proje Ekle" small onPress={() => router.push('/project/new')} /> : undefined}>
        Projeler ({p.projects.length})
      </SectionTitle>
      {p.projects.length === 0 ? <Text style={{ color: C.muted, marginBottom: S.md }}>Henüz paylaşılan proje yok.</Text> : null}
      {p.projects.map(pr => (
        <Card key={pr.id} onPress={own ? () => router.push(`/project/${pr.id}`) : undefined} style={{ padding: S.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: S.sm }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: C.text, flex: 1 }}>{pr.title}</Text>
            <Chip small label={STATUS_LABEL[pr.status]} tone={pr.status === 'done' ? 'success' : pr.status === 'in_progress' ? 'primary' : 'warn'} />
          </View>
          {pr.description ? <Text style={{ color: C.text, marginTop: 4, fontSize: 13 }}>{pr.description}</Text> : null}
          {pr.technologies.length ? <View style={{ marginTop: 6 }}><ChipRow items={pr.technologies} small tone="primary" /></View> : null}
          {pr.looking_for_teammates ? (
            <Text style={{ marginTop: 6, fontSize: 13 }}>
              <Text style={{ color: C.success, fontWeight: '800' }}>👥 Ekip arkadaşı aranıyor</Text>
              {pr.required_skills.length ? <Text style={{ color: C.text }}>: {pr.required_skills.join(', ')}</Text> : null}
            </Text>
          ) : null}
          {pr.url && pr.status !== 'idea' ? <Text style={{ color: C.primary, marginTop: 6, fontSize: 13 }} onPress={() => Linking.openURL(pr.url!)}>{pr.url}</Text> : null}
          {own ? <Text style={{ color: C.primary, fontWeight: '700', marginTop: 6, fontSize: 12 }}>Düzenle ›</Text> : null}
        </Card>
      ))}
    </View>
  );
}
