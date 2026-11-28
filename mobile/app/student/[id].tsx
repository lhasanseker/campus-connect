import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { ContactButtons } from '../../components/Contact';
import { ProfileView } from '../../components/ProfileView';
import { ErrorState, Loading } from '../../components/ui';
import { S } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import type { Profile } from '../../types/api';

export default function Student() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile: me } = useAuth();
  const [p, setP] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); api.profile(Number(id)).then(setP).catch(e => setError(e.message)); };
  useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!p) return <Loading />;
  return (
    <ScrollView contentContainerStyle={{ padding: S.xl, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
      <ProfileView p={p} actions={<ContactButtons email={p.email} toName={p.first_name} fromName={me ? `${me.first_name} ${me.last_name}` : undefined} />} />
    </ScrollView>
  );
}
