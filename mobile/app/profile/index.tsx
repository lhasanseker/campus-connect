import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import { ProfileView } from '../../components/ProfileView';
import { Button, Loading, confirmAsk } from '../../components/ui';
import { S } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';

export default function MyProfile() {
  const { profile, refreshProfile, logout } = useAuth();
  useFocusEffect(useCallback(() => { refreshProfile().catch(() => {}); }, [])); // eslint-disable-line react-hooks/exhaustive-deps
  if (!profile) return <Loading />;
  return (
    <ScrollView contentContainerStyle={{ padding: S.lg, paddingHorizontal: S.xl, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
      <ProfileView p={profile} own actions={<Button title="Profili düzenle" icon="edit-2" variant="outline" onPress={() => router.push('/profile/edit')} />} />
      <View style={{ marginTop: S.xl }}>
        <Button title="Çıkış yap" icon="log-out" variant="danger" onPress={async () => { if (await confirmAsk('Çıkış', 'Çıkış yapmak istiyor musun?')) logout(); }} />
      </View>
    </ScrollView>
  );
}
