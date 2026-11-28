import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { AnnouncementCard } from '../../components/AnnouncementCard';
import { Chip, EmptyState, ErrorState, Loading, notify } from '../../components/ui';
import { CATEGORY_COLORS, C, S } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import type { Announcement, Health } from '../../types/api';

type Filter = 'all' | 'personalized';

export default function Announcements() {
  const { version } = useAuth();
  const [filter, setFilter] = useState<Filter>('personalized');
  const [category, setCategory] = useState<string | undefined>();
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [health, setHealth] = useState<Health | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setItems(null);
    setError('');
    try { setItems(await api.announcements(filter, category)); } catch (e: any) { setError(e.message); }
  }, [filter, category]);

  useEffect(() => { load(); }, [load, version]);
  useEffect(() => { api.health().then(setHealth).catch(() => {}); }, []);
  // Detaydan dönünce okundu/kaydet durumunu sessizce tazele
  useFocusEffect(useCallback(() => { if (items) load(true); }, [load])); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSave = async (a: Announcement) => {
    try {
      a.is_saved ? await api.unsave(a.id) : await api.save(a.id);
      setItems(list => list?.map(x => x.id === a.id ? { ...x, is_saved: !a.is_saved } : x) ?? null);
    } catch (e: any) { notify('Hata', e.message); }
  };

  const header = (
    <View>
      <View style={{ flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 12, padding: 4, marginBottom: S.md }}>
        {(['personalized', 'all'] as Filter[]).map(f => (
          <Pressable key={f} onPress={() => setFilter(f)} style={{ flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center',
            backgroundColor: filter === f ? C.card : 'transparent' }}>
            <Text style={{ fontWeight: '800', color: filter === f ? (f === 'personalized' ? C.ai : C.primary) : C.muted }}>
              {f === 'personalized' ? '✨ Kişiselleştirilmiş' : 'Tümü'}
            </Text>
          </Pressable>
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: S.md }}>
        <Chip label="Tüm kategoriler" active={!category} onPress={() => setCategory(undefined)} small />
        {Object.keys(CATEGORY_COLORS).map(c => <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} small />)}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: S.sm, marginBottom: S.md }}>
        <Pressable onPress={() => router.push('/saved')} style={{ flex: 1, backgroundColor: C.card, borderRadius: 12, padding: 10, borderWidth: 1, borderColor: C.border }}>
          <Text style={{ fontWeight: '700', color: C.text, textAlign: 'center' }}>★ Kaydedilenler</Text>
        </Pressable>
        {health?.demo_mode ? (
          <Pressable onPress={() => router.push('/demo-import')} style={{ flex: 1, backgroundColor: C.aiSoft, borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#DDD6FE' }}>
            <Text style={{ fontWeight: '700', color: C.ai, textAlign: 'center' }}>📥 Demo: e-posta aktar</Text>
          </Pressable>
        ) : null}
      </View>
      {filter === 'personalized' && items ? (
        <Text style={{ color: C.muted, fontSize: 12, marginBottom: S.sm }}>
          Profiline göre yapay zekâ ile seçilen {items.length} duyuru · skorlar algoritmik profil uyum skorudur
          {health ? ` · ${health.ai_mode === 'embedding' ? 'çok dilli embedding modeli' : 'TF-IDF yedek modu'}` : ''}
        </Text>
      ) : null}
    </View>
  );

  return (
    <FlatList
      data={items ?? []}
      keyExtractor={a => String(a.id)}
      contentContainerStyle={{ padding: S.lg, maxWidth: 760, width: '100%', alignSelf: 'center' }}
      ListHeaderComponent={header}
      renderItem={({ item }) => <AnnouncementCard a={item} personalized={filter === 'personalized'} onToggleSave={toggleSave} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(true); setRefreshing(false); }} />}
      ListEmptyComponent={error ? <ErrorState message={error} onRetry={() => load()} /> : !items ? <Loading text="Duyurular analiz ediliyor…" />
        : <EmptyState icon="📭" title={filter === 'personalized' ? 'Sana uygun duyuru bulunamadı' : 'Duyuru yok'}
            text={filter === 'personalized' ? 'Profiline ilgi alanı, teknoloji ve fırsat tercihleri ekleyerek önerileri geliştirebilirsin.' : undefined} />}
    />
  );
}
