import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { StudentCard } from '../../components/StudentCard';
import { EmptyState, ErrorState, Loading, styles as ui } from '../../components/ui';
import { C, S } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import type { StudentCard as SC } from '../../types/api';

export default function Network() {
  const { version } = useAuth();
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
    <FlatList
      data={items ?? []}
      keyExtractor={s => String(s.user_id)}
      contentContainerStyle={{ padding: S.lg, maxWidth: 760, width: '100%', alignSelf: 'center' }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={{ marginBottom: S.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput value={q} onChangeText={setQ} placeholder="Öğrenci, yetkinlik, teknoloji veya proje ara… (ör. React Native)"
              placeholderTextColor="#94A3B8" style={[ui.input, { flex: 1 }]} autoCorrect={false} />
            {q ? <Pressable onPress={() => setQ('')} style={{ position: 'absolute', right: 12 }} hitSlop={10}>
              <Text style={{ fontSize: 18, color: C.muted }}>✕</Text></Pressable> : null}
          </View>
          {searching && items ? (
            <Text style={{ color: C.muted, fontSize: 13, marginTop: S.sm, fontWeight: '600' }}>{items.length} sonuç bulundu</Text>
          ) : null}
        </View>
      }
      renderItem={({ item }) => <StudentCard s={item} />}
      ListEmptyComponent={error ? <ErrorState message={error} onRetry={() => load(q)} /> : !items ? <Loading />
        : <EmptyState icon="🔍" title={searching ? 'Sonuç bulunamadı' : 'Henüz öneri yok'}
            text={searching ? 'Farklı bir anahtar kelime dene.' : 'Profiline ilgi alanı ve teknoloji ekle.'} />}
    />
  );
}
