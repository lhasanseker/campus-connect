import { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { FACULTIES, FIELD_LABELS, OPTIONS } from '../constants/options';
import { C, GRADE_LABEL, S } from '../constants/theme';
import type { Profile, ProfileUpdate } from '../types/api';
import { Button, Card, Chip, Field, SectionTitle, TagPicker, styles } from './ui';

type TagKey = keyof typeof OPTIONS;

export function ProfileForm({ initial, onSubmit, submitLabel, compact }: {
  initial: Profile; onSubmit: (p: ProfileUpdate) => Promise<void>; submitLabel: string; compact?: boolean;
}) {
  const [f, setF] = useState<ProfileUpdate>({
    first_name: initial.first_name, last_name: initial.last_name, faculty: initial.faculty ?? '', department: initial.department ?? '',
    grade: initial.grade, about: initial.about ?? '', career_goals: initial.career_goals ?? '', github_url: initial.github_url ?? '',
    linkedin_url: initial.linkedin_url ?? '', contact_visible: initial.contact_visible, profile_visible: initial.profile_visible,
    interests: initial.interests, hobbies: initial.hobbies, skills: initial.skills, abilities: initial.abilities,
    technologies: initial.technologies, learning: initial.learning, opportunities: initial.opportunities,
    languages: initial.languages, collab: initial.collab,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = <K extends keyof ProfileUpdate>(k: K, v: ProfileUpdate[K]) => setF(s => ({ ...s, [k]: v }));

  const submit = async () => {
    setError('');
    if (!f.first_name?.trim() || !f.last_name?.trim() || !f.faculty?.trim() || !f.department?.trim() || !f.grade)
      return setError('Ad, soyad, fakülte, bölüm ve sınıf zorunludur.');
    setLoading(true);
    try { await onSubmit(f); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  const tagKeys: TagKey[] = compact ? ['interests', 'technologies', 'opportunities']
    : ['interests', 'hobbies', 'skills', 'abilities', 'technologies', 'learning', 'opportunities', 'languages', 'collab'];

  return (
    <ScrollView contentContainerStyle={{ padding: S.lg, paddingBottom: 60, maxWidth: 720, width: '100%', alignSelf: 'center' }}
      keyboardShouldPersistTaps="handled">
      <Card>
        <SectionTitle>Temel bilgiler</SectionTitle>
        <View style={{ flexDirection: 'row', gap: S.md }}>
          <View style={{ flex: 1 }}><Field label="Ad *" value={f.first_name ?? ''} onChangeText={v => set('first_name', v)} /></View>
          <View style={{ flex: 1 }}><Field label="Soyad *" value={f.last_name ?? ''} onChangeText={v => set('last_name', v)} /></View>
        </View>
        <Text style={styles.label}>Fakülte *</Text>
        <View style={[styles.row, { marginBottom: S.sm }]}>
          {FACULTIES.map(x => <Chip key={x} label={x} active={f.faculty === x} onPress={() => set('faculty', x)} />)}
        </View>
        <Field label="" value={f.faculty ?? ''} onChangeText={v => set('faculty', v)} placeholder="veya fakülteni yaz" />
        <Field label="Bölüm *" value={f.department ?? ''} onChangeText={v => set('department', v)} placeholder="ör. Bilgisayar Mühendisliği" />
        <Text style={styles.label}>Sınıf *</Text>
        <View style={[styles.row, { marginBottom: S.md }]}>
          {[1, 2, 3, 4, 5, 6].map(g => <Chip key={g} label={GRADE_LABEL[g]} active={f.grade === g} onPress={() => set('grade', g)} />)}
        </View>
        <Field label="Hakkımda" value={f.about ?? ''} onChangeText={v => set('about', v)} multiline placeholder="Kısaca kendinden bahset (isteğe bağlı)" />
        {!compact && <Field label="Kariyer hedefleri" value={f.career_goals ?? ''} onChangeText={v => set('career_goals', v)}
          placeholder="ör. Yapay zekâ mühendisi olmak" />}
      </Card>

      <Card>
        <SectionTitle>{compact ? 'Hızlı başlangıç (isteğe bağlı)' : 'İlgi, yetkinlik ve tercihler'}</SectionTitle>
        {compact && <Text style={[styles.hint, { marginBottom: S.md }]}>Seçimlerin, yapay zekânın sana uygun duyuruları ve öğrencileri bulmasını sağlar. Diğer alanları daha sonra profilinden ekleyebilirsin.</Text>}
        {tagKeys.map(k => (
          <TagPicker key={k} label={FIELD_LABELS[k]} options={OPTIONS[k]} value={(f[k] as string[]) ?? []} onChange={v => set(k, v)} />
        ))}
      </Card>

      {!compact && (
        <Card>
          <SectionTitle>Bağlantılar ve gizlilik</SectionTitle>
          <Field label="GitHub" value={f.github_url ?? ''} onChangeText={v => set('github_url', v)} autoCapitalize="none" placeholder="https://github.com/..." />
          <Field label="LinkedIn" value={f.linkedin_url ?? ''} onChangeText={v => set('linkedin_url', v)} autoCapitalize="none" placeholder="https://linkedin.com/in/..." />
          <Toggle label="E-posta adresim diğer öğrencilere görünsün" value={!!f.contact_visible} onChange={v => set('contact_visible', v)} />
          <Toggle label="Profilim network ve aramada görünsün" value={!!f.profile_visible} onChange={v => set('profile_visible', v)} />
        </Card>
      )}
      {error ? <Text style={{ color: C.danger, marginBottom: S.md }}>{error}</Text> : null}
      <Button title={submitLabel} onPress={submit} loading={loading} />
    </ScrollView>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable onPress={() => onChange(!value)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: S.sm }}>
      <Text style={{ color: C.text, flex: 1 }}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: C.primary }} />
    </Pressable>
  );
}
