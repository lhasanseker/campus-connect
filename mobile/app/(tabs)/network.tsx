import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { StudentCard } from '../../components/StudentCard';
import { AppHeader, EmptyState, ErrorState, Loading, ProfileAvatarButton, SearchBar } from '../../components/ui';
import { C, S, T } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import type { StudentCard as SC } from '../../types/api';

export default function Network() {
  const { version, profile } = useAuth();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<SC[] | null>(null);
  const [error, setError] = useState('');
  const reqId = useRef(0);
  const searching = q.trim().length >= 2;

  const load = useCallback(async (query: string) => {
    const id = ++reqId.current;
    setItems(null); setError('');
    try {
      const r = query.trim().length >= 2 ? await api.search(query.trim()) : await api.recommendations();
      if (id === reqId.current) setItems(r);
    } catch (e: any) { if (id === reqId.current) setError(e.message); }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(q), q ? 300 : 0);
    return () => clearTimeout(t);
  }, [q, version, load]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <AppHeader title="Network" subtitle="Kampüsteki doğru insanlar"
        right={profile ? <ProfileAvatarButton first={profile.first_name} last={profile.last_name} /> : null} />
      <FlatList
        data={items ?? []}
        keyExtractor={s => String(s.user_id)}
        contentContainerStyle={{ paddingHorizontal: S.xl, paddingBottom: 120, maxWidth: 760, width: '100%', alignSelf: 'center' }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ marginBottom: S.md }}>
            <SearchBar value={q} onChangeText={setQ} placeholder="Öğrenci, yetkinlik, teknoloji veya proje ara" />
            {searching && items ? <Text style={[T.meta, { marginTop: S.md }]}>{items.length} sonuç bulundu</Text> : null}
            {!searching ? <Text style={[T.section, { marginTop: S.xl, fontSize: 17 }]}>Senin için öneriler</Text> : null}
          </View>
        }
        renderItem={({ item }) => <StudentCard s={item} searching={searching} />}
        ListEmptyComponent={error ? <ErrorState message={error} onRetry={() => load(q)} /> : !items ? <Loading />
          : <EmptyState icon={searching ? 'search' : 'users'} title={searching ? 'Sonuç bulunamadı' : 'Henüz öneri yok'}
              text={searching ? 'Farklı bir anahtar kelime dene.' : 'Profiline ilgi alanı ve teknoloji ekle.'} />}
      />
    </View>
  );
}
