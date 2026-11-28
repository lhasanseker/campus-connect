import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { DeadlineBadge, InfoLine } from '../../components/AnnouncementCard';
import { Button, Divider, ErrorState, Icon, Loading, ScoreBadge, notify } from '../../components/ui';
import { fmtDate } from '../../constants/format';
import { C, S, T } from '../../constants/theme';
import { api } from '../../services/api';
import type { AnnouncementDetail } from '../../types/api';

const GROUP_LABEL: Record<string, string> = { interests: 'İlgi alanları', skilltech: 'Yetkinlik ve teknoloji', academic: 'Akademik uygunluk',
  projects: 'Projeler', career: 'Kariyer ve öğrenme' };

/** Orijinal e-posta metni; içindeki bağlantılar korunur ve tıklanabilir */
function LinkifiedText({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s<>()"']+)/g);
  return (
    <Text style={[T.body, { color: C.text, marginTop: S.sm }]}>
      {parts.map((part, i) => {
        if (!/^https?:\/\//.test(part)) return <Text key={i}>{part}</Text>;
        const trail = part.match(/[.,;:!?]+$/)?.[0] ?? '';
        const url = trail ? part.slice(0, -trail.length) : part;
        return (
          <Text key={i}>
            <Text style={{ color: C.navy, textDecorationLine: 'underline' }} onPress={() => Linking.openURL(url)}>{url}</Text>{trail}
          </Text>
        );
      })}
    </Text>
  );
}

export default function AnnouncementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [a, setA] = useState<AnnouncementDetail | null>(null);
  const [error, setError] = useState('');
  const [showOriginal, setShowOriginal] = useState(false);

  const load = async () => {
    setError('');
    try {
      const d = await api.announcement(Number(id));
      setA(d);
      if (!d.is_read) api.markRead(d.id).catch(() => {});
    } catch (e: any) { setError(e.message); }
  };
  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const wrap = { padding: S.xl, paddingBottom: 60, maxWidth: 760, width: '100%' as const, alignSelf: 'center' as const };
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!a) return <View style={wrap}><Loading /></View>;
  const m = a.match;
  const toggleSave = async () => {
    try { a.is_saved ? await api.unsave(a.id) : await api.save(a.id); setA({ ...a, is_saved: !a.is_saved }); }
    catch (e: any) { notify('Hata', e.message); }
  };

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={wrap}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={[T.overline, { flex: 1 }]}>{a.category}</Text>
        <DeadlineBadge a={a} />
      </View>
      <Text style={[T.screenTitle, { fontSize: 25, lineHeight: 31, marginTop: S.sm }]}>{a.title}</Text>
      {a.sender ? <Text style={[T.meta, { marginTop: 4 }]}>{a.sender}</Text> : null}

      <Text style={[T.body, { fontSize: 16, lineHeight: 24, color: C.text, marginTop: S.xl }]}>{a.summary}</Text>

      <View style={{ marginTop: S.lg, paddingVertical: S.sm }}>
        <InfoLine icon="calendar" label="Etkinlik tarihi" value={fmtDate(a.event_date)} />
        <InfoLine icon="clock" label="Saat" value={a.event_time} />
        <InfoLine icon="map-pin" label="Yer" value={a.location} />
        <InfoLine icon="flag" label="Son başvuru" value={a.deadline ? `Son başvuru ${fmtDate(a.deadline)}` : null} danger={a.deadline_status === 'soon'} />
        <InfoLine icon="users" label="Hedef kitle" value={a.target_audience} />
        <InfoLine icon="check-square" label="Koşullar" value={a.requirements} />
      </View>
      {a.tags.length ? <Text style={[T.caption, { marginTop: S.sm }]}>{a.tags.join('  ·  ')}</Text> : null}

      <Button title={a.is_saved ? 'Kaydedildi' : 'Kaydet'} icon="bookmark" onPress={toggleSave}
        variant={a.is_saved ? 'primary' : 'outline'} style={{ marginTop: S.xl }} />

      {m ? (
        <View style={{ marginTop: S.xxl }}>
          <Divider />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: S.xl }}>
            <Text style={T.section}>Neden önerildi</Text>
            <ScoreBadge score={m.score} label="profil uyumu" />
          </View>
          {!m.eligible ? <Text style={[T.meta, { color: C.danger, marginTop: S.sm }]}>{m.eligibility_note}</Text> : null}
          {m.reasons.length ? m.reasons.map(r => <Text key={r} style={[T.body, { marginTop: S.sm }]}>{r}</Text>)
            : <Text style={[T.meta, { marginTop: S.sm }]}>Profilinle belirgin bir eşleşme bulunamadı.</Text>}
          <View style={{ marginTop: S.lg, gap: 10 }}>
            {Object.entries(m.breakdown).filter(([k]) => GROUP_LABEL[k]).map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={[T.caption, { width: 140 }]}>{GROUP_LABEL[k]}</Text>
                <View style={{ flex: 1, height: 3, backgroundColor: C.subtle, borderRadius: 2 }}>
                  <View style={{ width: `${v}%`, height: 3, backgroundColor: C.navy, borderRadius: 2 }} />
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={{ marginTop: S.xxl }}>
        <Divider />
        <Pressable onPress={() => setShowOriginal(s => !s)} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', paddingVertical: S.lg }, pressed && { opacity: 0.7 }]}>
          <Icon name="mail" size={17} color={C.text} />
          <Text style={[T.bodyStrong, { flex: 1, marginLeft: 10 }]}>Orijinal e-posta</Text>
          <Icon name={showOriginal ? 'chevron-up' : 'chevron-down'} size={18} color={C.muted} />
        </Pressable>
        {showOriginal ? (
          <View style={{ backgroundColor: C.bgSecondary, borderRadius: 12, padding: S.lg }}>
            <Text style={T.caption}>Konu: {a.original_subject}</Text>
            <LinkifiedText text={a.original_content} />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
