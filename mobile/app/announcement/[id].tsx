import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { DeadlineBadge, InfoLine } from '../../components/AnnouncementCard';
import { Button, Card, ChipRow, ErrorState, Loading, ScoreBadge, SectionTitle, notify } from '../../components/ui';
import { fmtDate } from '../../constants/format';
import { CATEGORY_COLORS, C, S } from '../../constants/theme';
import { api } from '../../services/api';
import type { AnnouncementDetail } from '../../types/api';

const GROUP_LABEL: Record<string, string> = { interests: 'İlgi alanları', skilltech: 'Yetkinlik & teknoloji', academic: 'Akademik uygunluk',
  opportunity: 'Fırsat tercihleri', projects: 'Projeler', career: 'Kariyer & öğrenme' };

/** Orijinal e-posta metni; içindeki bağlantılar korunur ve tıklanabilir */
function LinkifiedText({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s<>()"']+)/g);
  return (
    <Text style={{ color: C.text, marginTop: S.sm, lineHeight: 20 }}>
      {parts.map((part, i) => {
        if (!/^https?:\/\//.test(part)) return <Text key={i}>{part}</Text>;
        const trail = part.match(/[.,;:!?]+$/)?.[0] ?? '';
        const url = trail ? part.slice(0, -trail.length) : part;
        return (
          <Text key={i}>
            <Text style={{ color: C.primary, textDecorationLine: 'underline' }} onPress={() => Linking.openURL(url)}>{url}</Text>{trail}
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

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!a) return <Loading />;
  const m = a.match;
  const toggleSave = async () => {
    try { a.is_saved ? await api.unsave(a.id) : await api.save(a.id); setA({ ...a, is_saved: !a.is_saved }); }
    catch (e: any) { notify('Hata', e.message); }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: S.lg, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text style={{ color: CATEGORY_COLORS[a.category] ?? C.muted, fontWeight: '800', fontSize: 12, textTransform: 'uppercase' }}>{a.category}</Text>
          <DeadlineBadge a={a} />
        </View>
        <Text style={{ fontSize: 21, fontWeight: '800', color: C.text, marginTop: 6 }}>{a.title}</Text>
        {a.sender ? <Text style={{ color: C.muted, marginTop: 2 }}>{a.sender}</Text> : null}
        <View style={{ backgroundColor: C.aiSoft, borderRadius: 12, padding: 12, marginTop: S.md }}>
          <Text style={{ color: C.ai, fontSize: 11, fontWeight: '800' }}>✨ AI ÖZETİ</Text>
          <Text style={{ color: C.text, fontSize: 15, lineHeight: 22, marginTop: 4 }}>{a.summary}</Text>
        </View>
        <SectionTitle>Çıkarılan bilgiler</SectionTitle>
        <InfoLine icon="📅" label="Etkinlik tarihi" value={fmtDate(a.event_date)} />
        <InfoLine icon="🕒" label="Saat" value={a.event_time} />
        <InfoLine icon="📍" label="Yer" value={a.location} />
        <InfoLine icon="⏳" label="Son başvuru" value={fmtDate(a.deadline)} />
        <InfoLine icon="🎯" label="Hedef kitle" value={a.target_audience} />
        <InfoLine icon="📋" label="Koşullar" value={a.requirements} />
        <View style={{ marginTop: S.md }}><ChipRow items={a.tags} tone="primary" small /></View>
        <Button title={a.is_saved ? '★ Kaydedildi' : '☆ Kaydet'} onPress={toggleSave} variant="outline" style={{ marginTop: S.lg }} />
      </Card>

      {m ? (
        <Card highlight>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: C.ai }}>Neden önerildi?</Text>
            <ScoreBadge score={m.score} />
          </View>
          {!m.eligible ? <Text style={{ color: C.danger, fontWeight: '700', marginTop: S.sm }}>⚠ {m.eligibility_note}</Text> : null}
          {m.reasons.length ? m.reasons.map(r => <Text key={r} style={{ color: C.text, marginTop: 6 }}>• {r}</Text>)
            : <Text style={{ color: C.muted, marginTop: 6 }}>Profilinle belirgin bir eşleşme bulunamadı.</Text>}
          <View style={{ marginTop: S.md, gap: 4 }}>
            {Object.entries(m.breakdown).map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ width: 140, fontSize: 12, color: C.muted }}>{GROUP_LABEL[k] ?? k}</Text>
                <View style={{ flex: 1, height: 6, backgroundColor: '#EDE9FE', borderRadius: 3 }}>
                  <View style={{ width: `${v}%`, height: 6, backgroundColor: C.ai, borderRadius: 3 }} />
                </View>
                <Text style={{ width: 32, fontSize: 11, color: C.muted, textAlign: 'right' }}>{v}</Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      <Card>
        <Pressable onPress={() => setShowOriginal(s => !s)} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: C.text }}>📧 Orijinal e-posta</Text>
          <Text style={{ color: C.primary, fontWeight: '700' }}>{showOriginal ? 'Gizle' : 'Göster'}</Text>
        </Pressable>
        {showOriginal ? (
          <View style={{ marginTop: S.md }}>
            <Text style={{ color: C.muted, fontSize: 12 }}>Konu: {a.original_subject}</Text>
            <LinkifiedText text={a.original_content} />
          </View>
        ) : null}
      </Card>
    </ScrollView>
  );
}
