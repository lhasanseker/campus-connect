import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, Easing, LayoutChangeEvent, Modal, Platform, Pressable, ScrollView, StyleSheet, Text,
  TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { matchesQuery } from '../constants/academics';
import { C, DUR, ICON, R, S, SHADOW, T, avatarColor } from '../constants/theme';

export type IconName = React.ComponentProps<typeof Feather>['name'];
/** Tek ikon seti (Feather, outline, 1.5–2px çizgi) */
export function Icon({ name, size = ICON.md, color = C.muted }: { name: IconName; size?: number; color?: string }) {
  return <Feather name={name} size={size} color={color} />;
}

export function notify(title: string, msg?: string) {
  if (Platform.OS === 'web') window.alert(msg ? `${title}\n\n${msg}` : title);
  else Alert.alert(title, msg);
}

export function confirmAsk(title: string, msg: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${msg}`));
  return new Promise(res => Alert.alert(title, msg, [
    { text: 'Vazgeç', style: 'cancel', onPress: () => res(false) },
    { text: 'Evet', style: 'destructive', onPress: () => res(true) },
  ]));
}

export function Avatar({ first, last, size = 44 }: { first: string; last: string; size?: number }) {
  const initials = `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toLocaleUpperCase('tr-TR');
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColor(first + last),
      alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '600', fontSize: size * 0.36, letterSpacing: 0.3 }}>{initials}</Text>
    </View>
  );
}

/** Yalnızca etkileşimli seçimler için (filtre, seçim). Salt okunur bilgi için TextList kullanılır. */
export function Chip({ label, active, onPress, small }: {
  label: string; active?: boolean; onPress?: () => void; tone?: any; small?: boolean;
}) {
  const Comp: any = onPress ? Pressable : View;
  return (
    <Comp onPress={onPress} style={({ pressed }: any) => [styles.chip, small && styles.chipSmall,
      active ? { backgroundColor: C.primary, borderColor: C.primary } : { backgroundColor: C.card, borderColor: C.border },
      pressed && { opacity: 0.75 }]}>
      <Text style={{ color: active ? '#fff' : C.textSecondary, fontSize: small ? 12 : 13, fontWeight: '500' }}>{label}</Text>
    </Comp>
  );
}

/** Salt okunur liste: düz metin, orta nokta ile ayrılmış (buton/rozet görünümü yok) */
export function ChipRow({ items, max }: { items: string[]; tone?: any; max?: number; small?: boolean }) {
  if (!items?.length) return null;
  const shown = max ? items.slice(0, max) : items;
  const extra = max && items.length > max ? `  +${items.length - max}` : '';
  return <Text style={T.meta}>{shown.join('  ·  ')}{extra}</Text>;
}

/** "Başlık" + virgülle ayrılmış değerler */
export function TextList({ label, values, style }: { label: string; values: string[]; style?: any }) {
  if (!values?.length) return null;
  return (
    <View style={style}>
      <Text style={[T.caption, { fontWeight: '500', marginBottom: 2 }]}>{label}</Text>
      <Text style={{ fontSize: 14, lineHeight: 20, color: C.text }}>{values.join(', ')}</Text>
    </View>
  );
}

export function Button({ title, onPress, variant = 'primary', loading, disabled, style, small, icon }: {
  title: string; onPress: () => void; variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'text'; loading?: boolean;
  disabled?: boolean; style?: ViewStyle; small?: boolean; icon?: IconName;
}) {
  const v = {
    primary: { bg: C.primary, fg: '#fff', bd: C.primary },
    outline: { bg: C.card, fg: C.text, bd: C.borderStrong },
    ghost: { bg: C.subtle, fg: C.text, bd: C.subtle },
    danger: { bg: C.card, fg: C.danger, bd: '#E9C9CE' },
    text: { bg: 'transparent', fg: C.navy, bd: 'transparent' },
  }[variant];
  return (
    <Pressable onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [styles.btn, small && styles.btnSmall, { backgroundColor: v.bg, borderColor: v.bd },
        { opacity: disabled ? 0.45 : pressed ? 0.82 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }, style]}>
      {loading ? <ActivityIndicator color={v.fg} /> : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon ? <Icon name={icon} size={small ? 15 : 17} color={v.fg} /> : null}
          <Text style={{ color: v.fg, fontWeight: '600', fontSize: small ? 14 : 15 }}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({ name, onPress, label, color = C.text, size = 20 }: { name: IconName; onPress: () => void; label: string; color?: string; size?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={label} hitSlop={8}
      style={({ pressed }) => [styles.iconBtn, pressed && { backgroundColor: C.subtle, transform: [{ scale: 0.95 }] }]}>
      <Icon name={name} size={size} color={color} />
    </Pressable>
  );
}

export function Field({ label, hint, error, ...props }: TextInputProps & { label: string; hint?: string; error?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: S.lg }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput placeholderTextColor={C.faint} {...props}
        onFocus={e => { setFocus(true); props.onFocus?.(e); }} onBlur={e => { setFocus(false); props.onBlur?.(e); }}
        style={[styles.input, focus && styles.inputFocus, props.multiline && { minHeight: 88, textAlignVertical: 'top' }, error && { borderColor: C.danger }, props.style]} />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      {error ? <Text style={[styles.hint, { color: C.danger }]}>{error}</Text> : null}
    </View>
  );
}

export function Card({ children, style, onPress, highlight }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[]; onPress?: () => void; highlight?: boolean }) {
  if (!onPress) return <View style={[styles.card, style as any]}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style as any, pressed && { backgroundColor: '#FBFBFC', transform: [{ scale: 0.995 }] }]}>
      {children}
    </Pressable>
  );
}

export function Divider({ style }: { style?: ViewStyle }) {
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: C.border }, style]} />;
}

/** Yükleme: sade skeleton kartları (hafif nabız) */
export function Loading({ text }: { text?: string }) {
  const op = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(op, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(op, { toValue: 0.55, duration: 700, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [op]);
  return (
    <Animated.View style={{ opacity: op, paddingTop: S.sm }} accessibilityLabel={text ?? 'Yükleniyor'}>
      {[0, 1, 2].map(i => (
        <View key={i} style={[styles.card, { gap: 10 }]}>
          <View style={[styles.sk, { width: '30%', height: 10 }]} />
          <View style={[styles.sk, { width: '75%', height: 16 }]} />
          <View style={[styles.sk, { width: '100%', height: 12 }]} />
          <View style={[styles.sk, { width: '60%', height: 12 }]} />
        </View>
      ))}
    </Animated.View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <View style={styles.stateIcon}><Icon name="alert-circle" size={22} color={C.danger} /></View>
      <Text style={[T.bodyStrong, { textAlign: 'center' }]}>Bir sorun oluştu</Text>
      <Text style={[T.meta, { textAlign: 'center' }]}>{message}</Text>
      {onRetry ? <Button title="Tekrar dene" onPress={onRetry} variant="outline" small style={{ marginTop: S.md }} /> : null}
    </View>
  );
}

export function EmptyState({ icon = 'search', title, text }: { icon?: IconName | string; title: string; text?: string }) {
  return (
    <View style={styles.center}>
      <View style={styles.stateIcon}><Icon name={(icon as IconName)} size={22} color={C.navy} /></View>
      <Text style={[T.bodyStrong, { textAlign: 'center' }]}>{title}</Text>
      {text ? <Text style={[T.meta, { textAlign: 'center', maxWidth: 300 }]}>{text}</Text> : null}
    </View>
  );
}

/** Küçük ve zarif uyum göstergesi */
export function ScoreBadge({ score, label = 'uyum' }: { score: number; label?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: C.navy }}>%{Math.round(score)}</Text>
      <Text style={T.caption}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: S.xl, marginBottom: S.md }}>
      <Text style={T.section}>{children}</Text>{right}
    </View>
  );
}

/** Sekme ekranlarının büyük başlığı (safe area dahil) */
export function AppHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + S.md, paddingHorizontal: S.xl, paddingBottom: S.md, backgroundColor: C.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={T.screenTitle}>{title}</Text>
          {subtitle ? <Text style={[T.meta, { marginTop: 2 }]}>{subtitle}</Text> : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>{right}</View>
      </View>
    </View>
  );
}

export function ProfileAvatarButton({ first, last }: { first: string; last: string }) {
  return (
    <Pressable onPress={() => router.push('/profile')} accessibilityLabel="Profilim" hitSlop={8}
      style={({ pressed }) => [{ marginLeft: 4 }, pressed && { opacity: 0.8, transform: [{ scale: 0.96 }] }]}>
      <Avatar first={first} last={last} size={36} />
    </Pressable>
  );
}

export function SearchBar({ value, onChangeText, placeholder }: { value: string; onChangeText: (t: string) => void; placeholder: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={[styles.search, focus && { borderColor: C.navy, backgroundColor: C.card }]}>
      <Icon name="search" size={17} color={focus ? C.navy : C.faint} />
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.faint}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} autoCorrect={false}
        style={{ flex: 1, fontSize: 15, color: C.text, paddingVertical: 11, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) }} />
      {value ? <IconButton name="x" size={16} color={C.muted} label="Aramayı temizle" onPress={() => onChangeText('')} /> : null}
    </View>
  );
}

/** Yarı saydam, kayan göstergeli segment kontrol (Liquid Glass esinli) */
export function SegmentedControl<K extends string>({ options, value, onChange }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  const [w, setW] = useState(0);
  const idx = Math.max(0, options.findIndex(o => o.key === value));
  const x = useRef(new Animated.Value(idx)).current;
  useEffect(() => {
    Animated.timing(x, { toValue: idx, duration: DUR.base, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [idx, x]);
  const segW = w ? (w - 8) / options.length : 0;
  return (
    <View style={styles.segment} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
      {segW ? (
        <Animated.View style={[styles.segmentThumb, { width: segW, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, segW] }) }] }]} />
      ) : null}
      {options.map(o => (
        <Pressable key={o.key} onPress={() => onChange(o.key)} style={({ pressed }) => [{ flex: 1, paddingVertical: 9, alignItems: 'center' }, pressed && { opacity: 0.7 }]}>
          <Text style={{ fontSize: 14, fontWeight: o.key === value ? '600' : '500', color: o.key === value ? C.text : C.muted }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Yalnızca kullanıcının kendi yazdığı değerler: "Kendin ekle" + kaldırma; boş/tekrar engellenir */
export function FreeTagInput({ label, value, onChange, placeholder }: {
  label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string; color?: string;
}) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [focus, setFocus] = useState(false);
  const add = () => {
    const t = text.trim().replace(/\s+/g, ' ');
    if (!t) { setErr('Boş değer eklenemez'); return; }
    if (t.length > 50) { setErr('En fazla 50 karakter'); return; }
    if (value.some(v => v.toLocaleLowerCase('tr-TR') === t.toLocaleLowerCase('tr-TR'))) { setErr('Bu değer zaten ekli'); return; }
    onChange([...value, t]); setText(''); setErr('');
  };
  return (
    <View style={{ marginBottom: S.xl }}>
      <Text style={styles.label}>{label}</Text>
      {value.length ? (
        <View style={[styles.row, { marginBottom: S.sm }]}>
          {value.map(t => (
            <Pressable key={t} onPress={() => onChange(value.filter(x => x !== t))} accessibilityLabel={`${t} kaldır`}
              style={({ pressed }) => [styles.editTag, pressed && { opacity: 0.7 }]}>
              <Text style={{ color: C.text, fontSize: 13 }}>{t}</Text>
              <Icon name="x" size={13} color={C.muted} />
            </Pressable>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: S.sm }}>
        <TextInput value={text} onChangeText={v => { setText(v); if (err) setErr(''); }} onSubmitEditing={add} blurOnSubmit={false}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          placeholder={placeholder ? `Kendin ekle… (${placeholder})` : 'Kendin ekle…'} placeholderTextColor={C.faint}
          style={[styles.input, focus && styles.inputFocus, { flex: 1, paddingVertical: 10 }]} />
        <Button title="Ekle" onPress={add} variant="ghost" small icon="plus" />
      </View>
      {err ? <Text style={[styles.hint, { color: C.danger }]}>{err}</Text> : null}
    </View>
  );
}

/** Aranabilir açılır seçim: dokununca liste açılır, yazdıkça Türkçe duyarlı filtrelenir, seçince kapanır */
export function SearchableSelect<T extends string | number>({ label, options, value, onChange, placeholder, disabled, emptyText }: {
  label: string; options: { value: T; label: string }[]; value: T | null | undefined; onChange: (v: T) => void;
  placeholder?: string; disabled?: boolean; emptyText?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = options.find(o => o.value === value);
  const filtered = options.filter(o => matchesQuery(o.label, query));
  const close = () => setTimeout(() => { setOpen(false); setQuery(''); }, 180);
  return (
    <View style={{ marginBottom: S.lg }}>
      <Text style={styles.label}>{label}</Text>
      <View>
        <TextInput
          value={open ? query : selected?.label ?? ''}
          onChangeText={t => { setQuery(t); if (!open) setOpen(true); }}
          onFocus={() => { setOpen(true); setQuery(''); }}
          onBlur={close}
          editable={!disabled}
          placeholder={open && selected ? selected.label : placeholder}
          placeholderTextColor={open && selected ? C.text : C.faint}
          style={[styles.input, { paddingRight: 40 }, open && styles.inputFocus, disabled && { opacity: 0.5 }]}
        />
        <View pointerEvents="none" style={{ position: 'absolute', right: 14, top: 14 }}>
          <Icon name={open ? 'chevron-up' : 'chevron-down'} size={17} color={C.muted} />
        </View>
      </View>
      {open ? (
        <View style={styles.dropdown}>
          <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" style={{ maxHeight: 232 }}>
            {filtered.length ? filtered.map(o => (
              <Pressable key={String(o.value)} onPress={() => { onChange(o.value); setOpen(false); setQuery(''); }}
                style={({ pressed, hovered }: any) => [styles.option, (pressed || hovered) && { backgroundColor: C.bgSecondary }]}>
                <Text style={{ color: C.text, fontWeight: o.value === value ? '600' : '400', flex: 1 }}>{o.label}</Text>
                {o.value === value ? <Icon name="check" size={16} color={C.primary} /> : null}
              </Pressable>
            )) : <Text style={[styles.option, { color: C.muted }]}>{emptyText ?? 'Eşleşen seçenek yok'}</Text>}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

/** Ekranın ortasında, arka planı karartılmış onay penceresi */
export function ConfirmModal({ visible, title, message, confirmText, cancelText, onConfirm, onCancel, onDismiss, loading, error }: {
  visible: boolean; title: string; message: string; confirmText: string; cancelText: string;
  onConfirm: () => void; onCancel: () => void; onDismiss: () => void; loading?: boolean; error?: string;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <Pressable style={styles.overlay} onPress={onDismiss}>
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <Text style={[T.cardTitle, { textAlign: 'center', fontSize: 18 }]}>{title}</Text>
          <Text style={[T.body, { marginTop: S.sm, textAlign: 'center' }]}>{message}</Text>
          {error ? <Text style={{ color: C.danger, marginTop: S.md, textAlign: 'center' }}>{error}</Text> : null}
          <View style={{ flexDirection: 'row', gap: S.sm, marginTop: S.xl }}>
            <Button title={cancelText} variant="outline" onPress={onCancel} style={{ flex: 1 }} disabled={loading} />
            <Button title={confirmText} onPress={onConfirm} style={{ flex: 1 }} loading={loading} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export const styles = StyleSheet.create({
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: R.pill, borderWidth: 1 },
  chipSmall: { paddingHorizontal: 11, paddingVertical: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  btn: { paddingVertical: 13, paddingHorizontal: 18, borderRadius: R.input, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  btnSmall: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 10 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: C.text, marginBottom: 7 },
  hint: { fontSize: 12, color: C.muted, marginTop: 5, lineHeight: 16 },
  input: { backgroundColor: C.bgSecondary, borderWidth: 1, borderColor: C.border, borderRadius: R.input, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15, color: C.text, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  inputFocus: { borderColor: C.navy, backgroundColor: C.card },
  card: { backgroundColor: C.card, borderRadius: R.card, padding: S.lg, borderWidth: 1, borderColor: C.border, marginBottom: S.md, ...SHADOW },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: S.xxl, gap: S.sm, minHeight: 260 },
  stateIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.subtle, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  muted: { color: C.muted, fontSize: 14 },
  section: T.section,
  sk: { backgroundColor: C.subtle, borderRadius: 6 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.bgSecondary, borderWidth: 1, borderColor: C.border,
    borderRadius: R.input, paddingLeft: 14, paddingRight: 4 },
  segment: { flexDirection: 'row', backgroundColor: 'rgba(241,243,246,0.85)', borderRadius: 12, padding: 4, borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(16,28,50,0.08)' },
  segmentThumb: { position: 'absolute', top: 4, left: 4, bottom: 4, borderRadius: 9, backgroundColor: '#FFFFFF', ...SHADOW,
    borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(16,28,50,0.06)' },
  editTag: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
    backgroundColor: C.subtle, borderWidth: 1, borderColor: C.border },
  dropdown: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: R.input, marginTop: 6, overflow: 'hidden', ...SHADOW },
  option: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
  overlay: { flex: 1, backgroundColor: 'rgba(11,20,36,0.42)', alignItems: 'center', justifyContent: 'center', padding: S.xxl },
  modalCard: { backgroundColor: C.card, borderRadius: R.sheet, padding: S.xxl, width: '100%', maxWidth: 380 },
  score: {},
});
