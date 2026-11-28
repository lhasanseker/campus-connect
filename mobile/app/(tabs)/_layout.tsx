import { Tabs, router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { Avatar } from '../../components/ui';
import { C } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';

function ProfileButton() {
  const { profile } = useAuth();
  if (!profile) return null;
  return (
    <Pressable onPress={() => router.push('/profile')} style={{ marginRight: 16 }} accessibilityLabel="Profilim">
      <Avatar first={profile.first_name} last={profile.last_name} size={34} />
    </Pressable>
  );
}

const icon = (glyph: string) => ({ focused }: { focused: boolean }) =>
  <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{glyph}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerRight: () => <ProfileButton />, headerTitleStyle: { fontWeight: '800', color: C.text },
      headerShadowVisible: false, tabBarActiveTintColor: C.primary, tabBarInactiveTintColor: C.muted,
      tabBarLabelStyle: { fontWeight: '700', fontSize: 12 }, sceneStyle: { backgroundColor: C.bg },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Duyurular', headerTitle: 'CampusConnect AI', tabBarIcon: icon('📢') }} />
      <Tabs.Screen name="network" options={{ title: 'Network', tabBarIcon: icon('🤝') }} />
    </Tabs>
  );
}
