import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, Card, Field, Loading, ScoreBadge, SectionTitle, notify } from '../components/ui';
import { InfoLine } from '../components/AnnouncementCard';
import { fmtDate } from '../constants/format';
import { C, S, T } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import type { AnnouncementDetail, DemoSample, Match } from '../types/api';

/** DEMO EKRANI: sentetik bir e-postayı sisteme aktarır; analiz backend'de o anda çalışır. */
export default function DemoImport() {
  const { setProfile, profile } = useAuth();
  const [samples, setSamples] = useState<DemoSample[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<{ a: AnnouncementDetail; m: Match | null; ms: number } | null>(null);
  const [custom, setCustom] = useState({ subject: '', sender: '', body: '' });

  const loadSamples = () => api.demoSamples().then(setSamples).catch(e => notify('Hata', e.message));
  useEffect(() => { loadSamples(); }, []);

  const run = async (payload: Parameters<typeof api.demoImport>[0], key: string) => {
    setBusy(key); setResult(null);
    const t0 = Date.now();
    try {
      const r = await api.demoImport(payload);
      setResult({ a: r.announcement, m: r.match, ms: Date.now() - t0 });
      loadSamples();
      if (profile) setProfile(profile); // duyuru listelerini tazele
    } catch (e: any) { notify('Aktarılamadı', e.message); } finally { setBusy(null); }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: S.lg, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
      <Text style={{ color: C.muted, marginBottom: S.md }}>
        Bu ekran canlı demo içindir. Seçilen sentetik e-posta posta kutusuna eklenir ve yapay zekâ analizi o anda çalışır (sonuçlar önceden hazırlanmamıştır).
      </Text>
      <SectionTitle>Demo posta kutusu</SectionTitle>
      {!samples ? <Loading /> : samples.map(s => (
        <Card key={s.sample_id} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
          <View style={{ flex: 1 }}>
            <Text style={T.bodyStrong}>{s.subject}</Text>
            <Text style={T.caption}>{s.sender}</Text>
          </View>
          {s.imported ? <Text style={[T.meta, { color: C.success }]}>Aktarıldı</Text>
            : <Button title="Aktar & analiz et" small loading={busy === s.sample_id} onPress={() => run({ sample_id: s.sample_id }, s.sample_id)} />}
        </Card>
      ))}

      {result ? (
        <Card highlight>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={T.overline}>Analiz sonucu · {result.a.analysis_ms} ms</Text>
            {result.m ? <ScoreBadge score={result.m.score} /> : null}
          </View>
          <Text style={[T.cardTitle, { marginTop: 6 }]}>{result.a.title}</Text>
          <Text style={{ color: C.muted }}>{result.a.category}</Text>
          <Text style={{ color: C.text, marginTop: S.sm }}>{result.a.summary}</Text>
          <InfoLine icon="calendar" label="Tarih" value={[fmtDate(result.a.event_date), result.a.event_time].filter(Boolean).join(' · ') || null} />
          <InfoLine icon="map-pin" label="Yer" value={result.a.location} />
          <InfoLine icon="flag" label="Son başvuru" value={fmtDate(result.a.deadline)} />
          <InfoLine icon="users" label="Hedef kitle" value={result.a.target_audience} />
          <InfoLine icon="check-square" label="Koşullar" value={result.a.requirements} />
          {result.m ? <Text style={{ marginTop: S.sm, color: result.m.eligible ? C.success : C.danger, fontWeight: '700' }}>
            {result.m.eligible ? (result.m.score >= 38 ? '→ Kişiselleştirilmiş akışında gösterilecek' : '→ Profil uyumu düşük; yalnızca Tümü sekmesinde')
              : result.m.eligibility_note}
          </Text> : null}
          <Button title="Duyuruyu aç" variant="outline" style={{ marginTop: S.md }} onPress={() => router.push(`/announcement/${result.a.id}`)} />
        </Card>
      ) : null}

      <SectionTitle>Veya kendi sentetik e-postanı yapıştır</SectionTitle>
      <Card>
        <Field label="Konu" value={custom.subject} onChangeText={v => setCustom(c => ({ ...c, subject: v }))} />
        <Field label="Gönderen birim" value={custom.sender} onChangeText={v => setCustom(c => ({ ...c, sender: v }))} />
        <Field label="E-posta metni" value={custom.body} onChangeText={v => setCustom(c => ({ ...c, body: v }))} multiline style={{ minHeight: 140 }} />
        <Button title="Aktar & analiz et" loading={busy === 'custom'} onPress={() => run(custom, 'custom')} />
      </Card>
    </ScrollView>
  );
}
