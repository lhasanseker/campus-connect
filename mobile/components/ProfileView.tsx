import { router } from 'expo-router';
import { Linking, Pressable, Text, View } from 'react-native';
import { FIELD_LABELS } from '../constants/options';
import { C, GRADE_LABEL, S, STATUS_LABEL, T } from '../constants/theme';
import type { Profile, Project } from '../types/api';
import { Avatar, Button, Card, Divider, Icon } from './ui';

const ROWS = ['interests', 'hobbies', 'skills', 'abilities', 'technologies', 'learning', 'languages'] as const;

function Section({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={{ paddingVertical: S.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: S.sm }}>
        <Text style={T.overline}>{title}</Text>{right}
      </View>
      {children}
    </View>
  );
}

const STATUS_DOT: Record<string, string> = { idea: C.faint, in_progress: C.navy, done: C.success };

export function ProjectCard({ pr, own }: { pr: Project; own?: boolean }) {
  return (
    <Card onPress={own ? () => router.push(`/project/${pr.id}`) : undefined} style={{ marginBottom: S.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: S.sm }}>
        <Text style={[T.cardTitle, { flex: 1, fontSize: 16 }]}>{pr.title}</Text>
        {own ? <Icon name="edit-2" size={15} color={C.faint} /> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: STATUS_DOT[pr.status] }} />
        <Text style={T.caption}>{STATUS_LABEL[pr.status]}</Text>
      </View>
      {pr.description ? <Text style={[T.body, { marginTop: S.sm, fontSize: 14, lineHeight: 20 }]}>{pr.description}</Text> : null}
      {pr.technologies.length ? <Text style={[T.meta, { marginTop: S.sm }]}>{pr.technologies.join('  ·  ')}</Text> : null}
      {pr.looking_for_teammates ? (
        <Text style={[T.meta, { marginTop: S.sm, color: C.text }]}>
          <Text style={{ fontWeight: '600' }}>Ekip arkadaşı aranıyor</Text>
          {pr.required_skills.length ? <Text style={{ color: C.textSecondary }}>{`  —  ${pr.required_skills.join(', ')}`}</Text> : null}
        </Text>
      ) : null}
      {pr.url && pr.status !== 'idea' ? (
        <Pressable onPress={() => Linking.openURL(pr.url!)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: S.sm }}>
          <Icon name="link" size={13} color={C.navy} />
          <Text style={[T.meta, { color: C.navy }]} numberOfLines={1}>{pr.url.replace(/^https?:\/\//, '')}</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

/** Kendi profilim ve başka öğrenci profili için ortak portfolyo görünümü */
export function ProfileView({ p, own, actions }: { p: Profile; own?: boolean; actions?: React.ReactNode }) {
  const rows = ROWS.filter(k => p[k]?.length);
  const collab = p.collab ?? [];
  return (
    <View>
      <View style={{ alignItems: 'center', paddingTop: S.sm, paddingBottom: S.xl }}>
        <Avatar first={p.first_name} last={p.last_name} size={76} />
        <Text style={[T.screenTitle, { fontSize: 25, marginTop: S.md, textAlign: 'center' }]}>{p.first_name} {p.last_name}</Text>
        <Text style={[T.body, { marginTop: 2, textAlign: 'center', color: C.text }]}>{p.department}</Text>
        <Text style={[T.meta, { textAlign: 'center' }]}>{[p.faculty, p.grade != null ? GRADE_LABEL[p.grade] : null].filter(Boolean).join(' · ')}</Text>
        {collab.length ? <Text style={[T.meta, { marginTop: S.sm, textAlign: 'center', color: C.navy }]}>{collab.join(' · ')}</Text> : null}
        {actions ? <View style={{ alignSelf: 'stretch', marginTop: S.lg }}>{actions}</View> : null}
      </View>

      <Divider />
      {p.about ? <Section title="Hakkında"><Text style={[T.body, { color: C.text }]}>{p.about}</Text></Section> : null}
      {p.about && rows.length ? <Divider /> : null}

      {rows.length ? (
        <View style={{ paddingVertical: S.lg, gap: S.md }}>
          {rows.map(k => (
            <View key={k} style={{ flexDirection: 'row', gap: S.md }}>
              <Text style={[T.meta, { width: 112 }]}>{FIELD_LABELS[k]}</Text>
              <Text style={{ flex: 1, fontSize: 14, lineHeight: 20, color: C.text }}>{p[k].join(', ')}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {p.career_goals ? <><Divider /><Section title="Kariyer hedefleri"><Text style={[T.body, { color: C.text }]}>{p.career_goals}</Text></Section></> : null}

      {(p.email || p.linkedin_url) ? (
        <>
          <Divider />
          <Section title="Bağlantılar">
            <View style={{ gap: S.sm }}>
              {p.email ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Icon name="mail" size={15} color={C.muted} /><Text style={[T.meta, { color: C.text }]}>{p.email}</Text>
                </View>
              ) : null}
              {p.linkedin_url ? (
                <Pressable onPress={() => Linking.openURL(p.linkedin_url!)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Icon name="linkedin" size={15} color={C.navy} /><Text style={[T.meta, { color: C.navy }]}>LinkedIn profili</Text>
                </Pressable>
              ) : null}
            </View>
          </Section>
        </>
      ) : null}

      <Divider />
      <Section title={`Projeler · ${p.projects.length}`}
        right={own ? <Button title="Proje ekle" icon="plus" small variant="text" onPress={() => router.push('/project/new')} /> : undefined}>
        {p.projects.length === 0 ? <Text style={T.meta}>Henüz paylaşılan proje yok.</Text> : null}
        {p.projects.map(pr => <ProjectCard key={pr.id} pr={pr} own={own} />)}
      </Section>
    </View>
  );
}
