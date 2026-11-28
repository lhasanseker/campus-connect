import { router } from 'expo-router';
import { Linking, Text, View } from 'react-native';
import { FIELD_LABELS } from '../constants/options';
import { C, GRADE_LABEL, S, STATUS_LABEL } from '../constants/theme';
import type { Profile } from '../types/api';
import { Avatar, Button, Card, Chip, ChipRow, SectionTitle } from './ui';

const TONES: Record<string, any> = { technologies: 'primary', skills: 'primary', collab: 'success', learning: 'ai' };

export function ProfileView({ p, own, contact }: { p: Profile; own?: boolean; contact?: React.ReactNode }) {
  const keys = ['interests', 'hobbies', 'skills', 'abilities', 'technologies', 'learning', 'languages', 'opportunities', 'collab'] as const;
  return (
    <View>
      <Card>
        <View style={{ alignItems: 'center' }}>
          <Avatar first={p.first_name} last={p.last_name} size={76} />
          <Text style={{ fontSize: 21, fontWeight: '800', color: C.text, marginTop: S.sm }}>{p.first_name} {p.last_name}</Text>
          <Text style={{ color: C.muted, textAlign: 'center' }}>{p.department}{p.grade ? ` · ${GRADE_LABEL[p.grade]}` : ''}</Text>
          <Text style={{ color: C.muted, fontSize: 12 }}>{p.faculty}</Text>
          {p.email ? <Text style={{ color: C.primary, marginTop: 4, fontWeight: '600' }}>{p.email}</Text>
            : <Text style={{ color: C.muted, marginTop: 4, fontSize: 12 }}>İletişim e-postası gizli</Text>}
        </View>
        {p.about ? <Text style={{ color: C.text, marginTop: S.md, lineHeight: 20 }}>{p.about}</Text> : null}
        {p.career_goals ? <Text style={{ color: C.muted, marginTop: S.sm }}>🎯 {p.career_goals}</Text> : null}
        <View style={{ flexDirection: 'row', gap: S.sm, marginTop: S.md, flexWrap: 'wrap' }}>
          {p.github_url ? <Chip label="GitHub ↗" onPress={() => Linking.openURL(p.github_url!)} /> : null}
          {p.linkedin_url ? <Chip label="LinkedIn ↗" onPress={() => Linking.openURL(p.linkedin_url!)} /> : null}
        </View>
        {contact ? <View style={{ marginTop: S.md }}>{contact}</View> : null}
      </Card>
      <Card>
        {keys.filter(k => own || k !== 'opportunities').map(k => p[k]?.length ? (
          <View key={k} style={{ marginBottom: S.md }}>
            <Text style={{ fontWeight: '700', color: C.muted, fontSize: 12, marginBottom: 6 }}>{FIELD_LABELS[k].toLocaleUpperCase('tr-TR')}</Text>
            <ChipRow items={p[k]} tone={TONES[k]} />
          </View>
        ) : null)}
        {keys.every(k => !p[k]?.length) ? <Text style={{ color: C.muted }}>Henüz etiket eklenmemiş.</Text> : null}
      </Card>
      <SectionTitle right={own ? <Button title="+ Proje Ekle" small onPress={() => router.push('/project/new')} /> : undefined}>
        Projeler ({p.projects.length})
      </SectionTitle>
      {p.projects.length === 0 ? <Card><Text style={{ color: C.muted }}>Henüz paylaşılan proje yok.</Text></Card> : null}
      {p.projects.map(pr => (
        <Card key={pr.id} onPress={own ? () => router.push(`/project/${pr.id}`) : undefined}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: S.sm }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: C.text, flex: 1 }}>{pr.title}</Text>
            <Chip small label={STATUS_LABEL[pr.status]} tone={pr.status === 'done' ? 'success' : pr.status === 'in_progress' ? 'primary' : 'warn'} />
          </View>
          {pr.description ? <Text style={{ color: C.text, marginTop: 6 }}>{pr.description}</Text> : null}
          <View style={{ marginTop: S.sm }}><ChipRow items={pr.technologies} small tone="primary" /></View>
          {pr.looking_for_teammates ? (
            <View style={{ backgroundColor: C.successSoft, borderRadius: 10, padding: 10, marginTop: S.sm }}>
              <Text style={{ color: C.success, fontWeight: '800', fontSize: 12 }}>👥 EKİP ARKADAŞI ARANIYOR</Text>
              {pr.required_skills.length ? <Text style={{ color: C.text, marginTop: 2 }}>{pr.required_skills.join(', ')}</Text> : null}
            </View>
          ) : null}
          {pr.url ? <Text style={{ color: C.primary, marginTop: S.sm }} onPress={() => Linking.openURL(pr.url!)}>{pr.url}</Text> : null}
          {own ? <Text style={{ color: C.primary, fontWeight: '700', marginTop: S.sm, fontSize: 13 }}>Düzenle ›</Text> : null}
        </Card>
      ))}
    </View>
  );
}
