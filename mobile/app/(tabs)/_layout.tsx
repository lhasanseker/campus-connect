import { Tabs, router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../../components/ui';
import { C, DUR, SHADOW_FLOAT } from '../../constants/theme';

const ICONS: Record<string, IconName> = { index: 'bell', network: 'users' };

/** Yüzen, yarı saydam alt navigasyon (Liquid Glass esinli; Expo Go uyumlu, native modül yok) */
function FloatingTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const x = useRef(new Animated.Value(state.index)).current;
  useEffect(() => { Animated.timing(x, { toValue: state.index, duration: DUR.base, useNativeDriver: true }).start(); }, [state.index, x]);
  const W = 132;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar}>
        <Animated.View style={[styles.thumb, { width: W, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, W] }) }] }]} />
        {state.routes.map((route: any, i: number) => {
          const focused = state.index === i;
          const label = descriptors[route.key].options.title ?? route.name;
          return (
            <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}
              onPress={() => {
                if (focused) return;
                if (navigation?.navigate) navigation.navigate(route.name);
                else router.navigate(route.name === 'index' ? '/' : `/${route.name}` as any);
              }}
              style={({ pressed }) => [styles.item, { width: W }, pressed && { opacity: 0.7 }]}>
              <Icon name={ICONS[route.name] ?? 'circle'} size={18} color={focused ? C.primary : C.faint} />
              <Text style={{ fontSize: 13, fontWeight: focused ? '600' : '500', color: focused ? C.primary : C.muted }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={props => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg }, animation: 'fade' }}>
      <Tabs.Screen name="index" options={{ title: 'Duyurular' }} />
      <Tabs.Screen name="network" options={{ title: 'Network' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row', padding: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.88)',
    borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(16,28,50,0.12)', ...SHADOW_FLOAT,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(18px) saturate(160%)' } as any : {}),
  },
  thumb: { position: 'absolute', top: 5, left: 5, bottom: 5, borderRadius: 999, backgroundColor: C.selected },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 11 },
});
