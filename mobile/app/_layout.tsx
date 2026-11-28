import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Loading } from '../components/ui';
import { C } from '../constants/theme';
import { AuthProvider, useAuth } from '../hooks/useAuth';

function RootStack() {
  const { ready, token, profile } = useAuth();
  if (!ready) return <Loading text="CampusConnect AI açılıyor…" />;
  const authed = !!token && !!profile;
  const completed = authed && profile!.completed;
  return (
    <Stack screenOptions={{ headerTintColor: C.primary, headerTitleStyle: { color: C.text, fontWeight: '700' },
      contentStyle: { backgroundColor: C.bg }, headerShadowVisible: false, headerStyle: { backgroundColor: C.card } }}>
      <Stack.Protected guard={!authed}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: 'Kayıt ol' }} />
      </Stack.Protected>
      <Stack.Protected guard={authed && !completed}>
        <Stack.Screen name="onboarding" options={{ title: 'Profilini oluştur', headerBackVisible: false }} />
      </Stack.Protected>
      <Stack.Protected guard={completed}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="announcement/[id]" options={{ title: 'Duyuru detayı' }} />
        <Stack.Screen name="saved" options={{ title: 'Kaydedilen duyurular' }} />
        <Stack.Screen name="student/[id]" options={{ title: 'Öğrenci profili' }} />
        <Stack.Screen name="profile/index" options={{ title: 'Profilim' }} />
        <Stack.Screen name="profile/edit" options={{ title: 'Profili düzenle' }} />
        <Stack.Screen name="project/[id]" options={{ title: 'Proje' }} />
        <Stack.Screen name="demo-import" options={{ title: 'Demo: E-posta aktar', presentation: 'modal' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootStack />
    </AuthProvider>
  );
}
