import { usePreventRemove } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { ACADEMICS, ALL_DEPARTMENTS, FACULTIES, GRADES } from '../constants/academics';
import { COLLAB_OPTIONS, FIELD_COLORS, FIELD_LABELS, FIELD_PLACEHOLDERS, NOT_OPEN, TAG_FIELDS, TagField } from '../constants/options';
import { C, S } from '../constants/theme';
import type { Profile, ProfileUpdate } from '../types/api';
import { Button, Card, Chip, ConfirmModal, Field, FreeTagInput, SearchableSelect, SectionTitle, styles } from './ui';

function toForm(p: Profile): ProfileUpdate {
  return {
    first_name: p.first_name, last_name: p.last_name, faculty: p.faculty ?? '', department: p.department ?? '',
    grade: p.grade, about: p.about ?? '', career_goals: p.career_goals ?? '', linkedin_url: p.linkedin_url ?? '',
    contact_visible: p.contact_visible, profile_visible: p.profile_visible,
    interests: p.interests, hobbies: p.hobbies, skills: p.skills, abilities: p.abilities, technologies: p.technologies,
    learning: p.learning, languages: p.languages, collab: p.collab,
  };
}

/** Karşılaştırma için normalize: kırpılmış metinler; değişiklik geri alınırsa "kirli" sayılmaz */
const snapshot = (f: ProfileUpdate) =>
  JSON.stringify(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])));

export function ProfileForm({ initial, onSave, onDone, submitLabel, compact, guardUnsaved }: {
  initial: Profile; onSave: (p: ProfileUpdate) => Promise<void>; onDone?: () => void; submitLabel: string;
  compact?: boolean; guardUnsaved?: boolean;
}) {
  const [f, setF] = useState<ProfileUpdate>(() => toForm(initial));
  const initialSnap = useRef(snapshot(toForm(initial)));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [modalError, setModalError] = useState('');
  const pendingAction = useRef<null | (() => void)>(null);
  const dirty = snapshot(f) !== initialSnap.current;

  const set = <K extends keyof ProfileUpdate>(k: K, v: ProfileUpdate[K]) => setF(s => ({ ...s, [k]: v }));

  const deptOptions = useMemo(() => {
    const list = f.faculty && ACADEMICS[f.faculty] ? ACADEMICS[f.faculty] : ALL_DEPARTMENTS;
    const opts = list.map(d => ({ value: d, label: d }));
    // Daha önce kaydedilmiş, listede olmayan bölüm korunur
    if (f.department && !list.includes(f.department)) opts.unshift({ value: f.department, label: f.department });
    return opts;
  }, [f.faculty, f.department]);
  const facultyOptions = useMemo(() => {
    const opts = FACULTIES.map(x => ({ value: x, label: x }));
    if (f.faculty && !FACULTIES.includes(f.faculty)) opts.unshift({ value: f.faculty, label: f.faculty });
    return opts;
  }, [f.faculty]);

  const chooseFaculty = (fac: string) => setF(s => ({
    ...s, faculty: fac,
    // Fakülte değişince geçersiz bölüm temizlenir
    department: s.department && ACADEMICS[fac]?.includes(s.department) ? s.department : '',
  }));

  const toggleCollab = (opt: string) => setF(s => {
    const cur = s.collab ?? [];
    if (cur.includes(opt)) return { ...s, collab: cur.filter(x => x !== opt) };
    if (opt === NOT_OPEN) return { ...s, collab: [NOT_OPEN] };           // diğerleriyle birlikte seçilemez
    return { ...s, collab: [...cur.filter(x => x !== NOT_OPEN), opt] };
  });

  const validate = () => {
    if (!f.first_name?.trim() || !f.last_name?.trim() || !f.faculty?.trim() || !f.department?.trim() || f.grade == null)
      return 'Ad, soyad, fakülte, bölüm ve sınıf zorunludur.';
    return '';
  };
  const payload = (): ProfileUpdate => (compact ? {
    first_name: f.first_name, last_name: f.last_name, faculty: f.faculty, department: f.department, grade: f.grade,
    about: f.about, interests: f.interests, technologies: f.technologies,
  } : f);

  // Kaydedilmemiş değişiklik koruması: geri butonu, cihazın geri hareketi, ekrandan ayrılma (web'de sayfa kapatma da)
  const [leaving, setLeaving] = useState<null | (() => void)>(null);
  usePreventRemove(!!guardUnsaved && dirty && !leaving, ({ repeat }) => {
    pendingAction.current = repeat;
    setModalError('');
    setModal(true);
  });
  // Koruma kapandıktan (render sonrası) sonra bekleyen gezinmeyi sürdür
  useEffect(() => { if (leaving) leaving(); }, [leaving]);

  const leave = () => {
    setModal(false);
    const go = pendingAction.current ?? onDone ?? (() => {});
    setLeaving(() => go);
  };

  const submit = async () => {
    setError('');
    const v = validate();
    if (v) return setError(v);
    setLoading(true);
    try {
      await onSave(payload());
      initialSnap.current = snapshot(f);
      setLeaving(() => onDone ?? (() => {}));
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  const saveFromModal = async () => {
    const v = validate();
    if (v) return setModalError(v);
    setLoading(true);
    try { await onSave(payload()); leave(); }
    catch (e: any) { setModalError(`Kaydedilemedi: ${e.message}`); }
    finally { setLoading(false); }
  };

  const tagKeys: TagField[] = compact ? ['interests', 'technologies'] : TAG_FIELDS;

  return (
    <>
      <ScrollView contentContainerStyle={{ padding: S.lg, paddingBottom: 60, maxWidth: 720, width: '100%', alignSelf: 'center' }}
        keyboardShouldPersistTaps="handled">
        <Card>
          <SectionTitle>Temel bilgiler</SectionTitle>
          <View style={{ flexDirection: 'row', gap: S.md }}>
            <View style={{ flex: 1 }}><Field label="Ad *" value={f.first_name ?? ''} onChangeText={v => set('first_name', v)} /></View>
            <View style={{ flex: 1 }}><Field label="Soyad *" value={f.last_name ?? ''} onChangeText={v => set('last_name', v)} /></View>
          </View>
          <SearchableSelect label="Fakülte *" placeholder="Fakülte seç veya yaz" options={facultyOptions}
            value={f.faculty || null} onChange={chooseFaculty} />
          <SearchableSelect label="Bölüm *" placeholder={f.faculty ? 'Bölüm seç veya yaz' : 'Önce fakülte seç'} options={deptOptions}
            value={f.department || null} onChange={v => set('department', v)} disabled={!f.faculty} />
          <SearchableSelect label="Sınıf *" placeholder="Sınıf seç" options={GRADES} value={f.grade ?? null} onChange={v => set('grade', v)} />
          <Field label="Hakkımda" value={f.about ?? ''} onChangeText={v => set('about', v)} multiline placeholder="Kısaca kendinden bahset (isteğe bağlı)" />
          {!compact && <Field label="Kariyer hedefleri" value={f.career_goals ?? ''} onChangeText={v => set('career_goals', v)}
            placeholder="ör. Yapay zekâ mühendisi olmak" />}
        </Card>

        <Card>
          <SectionTitle>{compact ? 'İlgi alanları ve teknolojiler (isteğe bağlı)' : 'İlgi alanları ve yetkinlikler'}</SectionTitle>
          {tagKeys.map(k => (
            <FreeTagInput key={k} label={FIELD_LABELS[k]} placeholder={FIELD_PLACEHOLDERS[k]} color={FIELD_COLORS[k]}
              value={(f[k] as string[]) ?? []} onChange={v => set(k, v)} />
          ))}
        </Card>

        {!compact && (
          <Card>
            <SectionTitle>{FIELD_LABELS.collab}</SectionTitle>
            <View style={styles.row}>
              {COLLAB_OPTIONS.map(o => <Chip key={o} label={o} active={(f.collab ?? []).includes(o)} onPress={() => toggleCollab(o)} small />)}
            </View>
            <SectionTitle>Bağlantılar ve gizlilik</SectionTitle>
            <Field label="LinkedIn" value={f.linkedin_url ?? ''} onChangeText={v => set('linkedin_url', v)} autoCapitalize="none" placeholder="https://linkedin.com/in/..." />
            <Toggle label="E-posta adresim diğer öğrencilere görünsün" value={!!f.contact_visible} onChange={v => set('contact_visible', v)} />
            <Toggle label="Profilim network ve aramada görünsün" value={!!f.profile_visible} onChange={v => set('profile_visible', v)} />
          </Card>
        )}
        {error ? <Text style={{ color: C.danger, marginBottom: S.md }}>{error}</Text> : null}
        <Button title={submitLabel} onPress={submit} loading={loading} />
      </ScrollView>
      <ConfirmModal visible={modal} title="Kaydedilmemiş değişiklikler" message="Profilinizde yaptığınız değişiklikleri henüz kaydetmediniz."
        confirmText="Kaydet" cancelText="Vazgeç" onConfirm={saveFromModal} onCancel={leave}
        onDismiss={() => { if (!loading) setModal(false); }} loading={loading} error={modalError} />
    </>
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
