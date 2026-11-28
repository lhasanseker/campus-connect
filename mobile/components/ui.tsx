import React, { useState } from 'react';
import {
  ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import { C, R, S, avatarColor } from '../constants/theme';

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
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.38 }}>{initials}</Text>
    </View>
  );
}

export function Chip({ label, active, onPress, tone = 'default', small }: {
  label: string; active?: boolean; onPress?: () => void; tone?: 'default' | 'ai' | 'success' | 'danger' | 'warn' | 'primary'; small?: boolean;
}) {
  const tones = {
    default: [C.bg, C.text, C.border], ai: [C.aiSoft, C.ai, '#DDD6FE'], success: [C.successSoft, C.success, '#BBF7D0'],
    danger: [C.dangerSoft, C.danger, '#FECACA'], warn: [C.warnSoft, C.warn, '#FDE68A'], primary: [C.primarySoft, C.primary, '#C7D2FE'],
  }[tone];
  const bg = active ? C.primary : tones[0];
  const fg = active ? '#fff' : tones[1];
  const Comp: any = onPress ? Pressable : View;
  return (
    <Comp onPress={onPress} style={[styles.chip, small && styles.chipSmall, { backgroundColor: bg, borderColor: active ? C.primary : tones[2] }]}>
      <Text style={{ color: fg, fontSize: small ? 11 : 13, fontWeight: '600' }}>{label}</Text>
    </Comp>
  );
}

export function ChipRow({ items, tone, max, small }: { items: string[]; tone?: any; max?: number; small?: boolean }) {
  if (!items?.length) return null;
  const shown = max ? items.slice(0, max) : items;
  return (
    <View style={styles.row}>
      {shown.map(t => <Chip key={t} label={t} tone={tone} small={small} />)}
      {max && items.length > max ? <Chip label={`+${items.length - max}`} small={small} /> : null}
    </View>
  );
}

export function Button({ title, onPress, variant = 'primary', loading, disabled, style, small }: {
  title: string; onPress: () => void; variant?: 'primary' | 'outline' | 'ghost' | 'danger'; loading?: boolean;
  disabled?: boolean; style?: ViewStyle; small?: boolean;
}) {
  const v = {
    primary: { bg: C.primary, fg: '#fff', bd: C.primary }, outline: { bg: C.card, fg: C.primary, bd: C.primary },
    ghost: { bg: C.primarySoft, fg: C.primary, bd: C.primarySoft }, danger: { bg: C.card, fg: C.danger, bd: C.danger },
  }[variant];
  return (
    <Pressable onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [styles.btn, small && styles.btnSmall, { backgroundColor: v.bg, borderColor: v.bd, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, style]}>
      {loading ? <ActivityIndicator color={v.fg} /> : <Text style={{ color: v.fg, fontWeight: '700', fontSize: small ? 13 : 15 }}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, hint, error, ...props }: TextInputProps & { label: string; hint?: string; error?: string }) {
  return (
    <View style={{ marginBottom: S.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor="#94A3B8" {...props}
        style={[styles.input, props.multiline && { minHeight: 80, textAlignVertical: 'top' }, error && { borderColor: C.danger }, props.style]} />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      {error ? <Text style={[styles.hint, { color: C.danger }]}>{error}</Text> : null}
    </View>
  );
}

export function Card({ children, style, onPress, highlight }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void; highlight?: boolean }) {
  const Comp: any = onPress ? Pressable : View;
  return <Comp onPress={onPress} style={[styles.card, highlight && { borderColor: '#DDD6FE', backgroundColor: '#FDFCFF' }, style]}>{children}</Comp>;
}

export function Loading({ text = 'Yükleniyor…' }: { text?: string }) {
  return <View style={styles.center}><ActivityIndicator color={C.primary} size="large" /><Text style={styles.muted}>{text}</Text></View>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={{ fontSize: 32 }}>⚠️</Text>
      <Text style={[styles.muted, { textAlign: 'center' }]}>{message}</Text>
      {onRetry ? <Button title="Tekrar dene" onPress={onRetry} variant="outline" small style={{ marginTop: S.md }} /> : null}
    </View>
  );
}

export function EmptyState({ icon = '🔍', title, text }: { icon?: string; title: string; text?: string }) {
  return (
    <View style={styles.center}>
      <Text style={{ fontSize: 36 }}>{icon}</Text>
      <Text style={{ fontWeight: '700', fontSize: 16, color: C.text, marginTop: S.sm }}>{title}</Text>
      {text ? <Text style={[styles.muted, { textAlign: 'center' }]}>{text}</Text> : null}
    </View>
  );
}

export function ScoreBadge({ score, label = 'Profil uyumu' }: { score: number; label?: string }) {
  const color = score >= 60 ? C.success : score >= 38 ? C.ai : C.muted;
  return (
    <View style={[styles.score, { borderColor: color }]}>
      <Text style={{ color, fontWeight: '800', fontSize: 14 }}>%{Math.round(score)}</Text>
      <Text style={{ color, fontSize: 9, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: S.lg, marginBottom: S.sm }}>
      <Text style={styles.section}>{children}</Text>{right}
    </View>
  );
}

/** Hazır seçenekler + serbest ekleme ile çoklu etiket seçici */
export function TagPicker({ label, options, value, onChange }: { label: string; options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  const [custom, setCustom] = useState('');
  const all = [...options, ...value.filter(v => !options.includes(v))];
  const toggle = (t: string) => onChange(value.includes(t) ? value.filter(x => x !== t) : [...value, t]);
  const add = () => {
    const t = custom.trim();
    if (t && !value.some(v => v.toLocaleLowerCase('tr-TR') === t.toLocaleLowerCase('tr-TR'))) onChange([...value, t]);
    setCustom('');
  };
  return (
    <View style={{ marginBottom: S.lg }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>{all.map(t => <Chip key={t} label={t} active={value.includes(t)} onPress={() => toggle(t)} />)}</View>
      <View style={{ flexDirection: 'row', gap: S.sm, marginTop: S.sm }}>
        <TextInput value={custom} onChangeText={setCustom} onSubmitEditing={add} placeholder="Kendin ekle…"
          placeholderTextColor="#94A3B8" style={[styles.input, { flex: 1, paddingVertical: 8 }]} />
        <Button title="Ekle" onPress={add} variant="ghost" small />
      </View>
    </View>
  );
}

export const styles = StyleSheet.create({
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: R.chip, borderWidth: 1 },
  chipSmall: { paddingHorizontal: 8, paddingVertical: 3 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  btn: { paddingVertical: 13, paddingHorizontal: 18, borderRadius: R.input, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 12 },
  label: { fontSize: 13, fontWeight: '700', color: C.text, marginBottom: 6 },
  hint: { fontSize: 12, color: C.muted, marginTop: 4 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: R.input, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: C.text },
  card: { backgroundColor: C.card, borderRadius: R.card, padding: S.lg, borderWidth: 1, borderColor: C.border, marginBottom: S.md,
    shadowColor: '#0F172A', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: S.xl, gap: S.sm, minHeight: 240 },
  muted: { color: C.muted, fontSize: 14 },
  section: { fontSize: 16, fontWeight: '800', color: C.text },
  score: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center', minWidth: 62 },
});
