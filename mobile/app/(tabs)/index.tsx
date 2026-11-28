import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, View } from 'react-native';
import { AnnouncementCard } from '../../components/AnnouncementCard';
import { AppHeader, Chip, EmptyState, ErrorState, IconButton, Loading, ProfileAvatarButton, SegmentedControl, notify } from '../../components/ui';
import { C, CATEGORY_COLORS, S } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import type { Announcement, Health } from '../../types/api';

type Filter = 'all' | 'personalized';

export default function Announcements() {
  const { version, profile } = useAuth();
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
    <View style={{ marginBottom: S.md }}>
      <SegmentedControl value={filter} onChange={setFilter}
        options={[{ key: 'personalized', label: 'Kişiselleştirilmiş' }, { key: 'all', label: 'Tümü' }]} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingTop: S.md }}>
        <Chip label="Tüm kategoriler" active={!category} onPress={() => setCategory(undefined)} small />
        {Object.keys(CATEGORY_COLORS).map(c => <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} small />)}
      </ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <AppHeader title="Duyurular" subtitle="Doğru fırsat, doğru zaman"
        right={<>
          {health?.demo_mode ? <IconButton name="download" label="Demo: e-posta aktar" onPress={() => router.push('/demo-import')} /> : null}
          <IconButton name="bookmark" label="Kaydedilenler" onPress={() => router.push('/saved')} />
          {profile ? <ProfileAvatarButton first={profile.first_name} last={profile.last_name} /> : null}
        </>} />
      <FlatList
        data={items ?? []}
        keyExtractor={a => String(a.id)}
        contentContainerStyle={{ paddingHorizontal: S.xl, paddingBottom: 120, maxWidth: 760, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={header}
        renderItem={({ item }) => <AnnouncementCard a={item} personalized={filter === 'personalized'} onToggleSave={toggleSave} />}
        refreshControl={<RefreshControl tintColor={C.muted} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(true); setRefreshing(false); }} />}
        ListEmptyComponent={error ? <ErrorState message={error} onRetry={() => load()} /> : !items ? <Loading />
          : <EmptyState icon="inbox" title={filter === 'personalized' ? 'Sana uygun duyuru bulunamadı' : 'Duyuru yok'}
              text={filter === 'personalized' ? 'Profiline ilgi alanı ve teknoloji ekleyerek önerileri geliştirebilirsin.' : undefined} />}
      />
    </View>
  );
}
