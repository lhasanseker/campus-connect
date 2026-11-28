import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList } from 'react-native';
import { AnnouncementCard } from '../components/AnnouncementCard';
import { EmptyState, ErrorState, Loading, notify } from '../components/ui';
import { S } from '../constants/theme';
import { api } from '../services/api';
import type { Announcement } from '../types/api';

export default function Saved() {
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try { setItems(await api.saved()); } catch (e: any) { setError(e.message); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const unsave = async (a: Announcement) => {
    try { await api.unsave(a.id); setItems(l => l?.filter(x => x.id !== a.id) ?? null); } catch (e: any) { notify('Hata', e.message); }
  };
  return (
    <FlatList data={items ?? []} keyExtractor={a => String(a.id)}
      contentContainerStyle={{ padding: S.xl, maxWidth: 760, width: '100%', alignSelf: 'center' }}
      renderItem={({ item }) => <AnnouncementCard a={item} onToggleSave={unsave} />}
      ListEmptyComponent={error ? <ErrorState message={error} onRetry={load} /> : !items ? <Loading />
        : <EmptyState icon="bookmark" title="Henüz kaydedilen duyuru yok" text="Duyuru kartlarındaki kaydet simgesiyle ilgilendiğin duyuruları buraya ekleyebilirsin." />} />
  );
}
