import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { Button, Card, Chip, Field, FreeTagInput, confirmAsk, styles } from '../../components/ui';
import { FIELD_COLORS } from '../../constants/options';
import { C, S, STATUS_LABEL } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import type { Project, ProjectStatus } from '../../types/api';

export default function ProjectForm() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const nav = useNavigation();
  const { profile, refreshProfile } = useAuth();
  const existing = isNew ? undefined : profile?.projects.find(p => p.id === Number(id));
  const [f, setF] = useState<Partial<Project>>(existing ?? {
    title: '', description: '', status: 'idea', url: '', looking_for_teammates: false, technologies: [], required_skills: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = <K extends keyof Project>(k: K, v: Project[K]) => setF(s => ({ ...s, [k]: v }));
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  useEffect(() => { nav.setOptions({ title: isNew ? 'Proje ekle' : 'Projeyi düzenle' }); }, [isNew, nav]);

  if (!isNew && !existing) return <View style={styles.center}><Text style={styles.muted}>Proje bulunamadı veya size ait değil.</Text></View>;
  const showUrl = f.status !== 'idea';

  const save = async () => {
    setError('');
    if (!f.title || f.title.trim().length < 3) return setError('Proje başlığı en az 3 karakter olmalı');
    setLoading(true);
    try {
      // Fikir aşamasındaki projede bağlantı kaydedilmez (backend de aynı kuralı uygular)
      const body = { ...f, url: showUrl ? (f.url?.trim() || null) : null };
      isNew ? await api.createProject(body) : await api.updateProject(existing!.id, body);
      await refreshProfile();
      goBack();
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };
  const remove = async () => {
    if (!(await confirmAsk('Projeyi sil', `"${existing!.title}" silinsin mi?`))) return;
    try { await api.deleteProject(existing!.id); await refreshProfile(); goBack(); } catch (e: any) { setError(e.message); }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: S.lg, paddingBottom: 60, maxWidth: 720, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
      <Card>
        <Field label="Proje başlığı *" value={f.title ?? ''} onChangeText={v => set('title', v)} placeholder="Örn. Bitirme Tezi" />
        <Field label="Açıklama" value={f.description ?? ''} onChangeText={v => set('description', v)} multiline />
        <Text style={styles.label}>Durum</Text>
        <View style={[styles.row, { marginBottom: S.md }]}>
          {(Object.keys(STATUS_LABEL) as ProjectStatus[]).map(s => <Chip key={s} label={STATUS_LABEL[s]} active={f.status === s} onPress={() => set('status', s)} />)}
        </View>
        {showUrl ? (
          <Field label="Proje bağlantısı" value={f.url ?? ''} onChangeText={v => set('url', v)} autoCapitalize="none" placeholder="https://… (isteğe bağlı)" />
        ) : null}
        <FreeTagInput label="Kullanılan teknolojiler" placeholder="ör. Python" color={FIELD_COLORS.technology}
          value={f.technologies ?? []} onChange={v => set('technologies', v)} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: S.md }}>
          <Text style={{ color: C.text, fontWeight: '700' }}>Ekip arkadaşı arıyorum</Text>
          <Switch value={!!f.looking_for_teammates} onValueChange={v => set('looking_for_teammates', v)} trackColor={{ true: C.primary }} />
        </View>
        {f.looking_for_teammates ? (
          <FreeTagInput label="Aranan yetkinlikler" placeholder="ör. Backend geliştirme" color={FIELD_COLORS.skill}
            value={f.required_skills ?? []} onChange={v => set('required_skills', v)} />
        ) : null}
      </Card>
      {error ? <Text style={{ color: C.danger, marginBottom: S.md }}>{error}</Text> : null}
      <Button title={isNew ? 'Projeyi ekle' : 'Kaydet'} onPress={save} loading={loading} />
      {!isNew ? <Button title="Projeyi sil" variant="danger" onPress={remove} style={{ marginTop: S.md }} /> : null}
    </ScrollView>
  );
}
