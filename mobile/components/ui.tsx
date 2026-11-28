import React, { useState } from 'react';
import {
  ActivityIndicator, Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import { matchesQuery } from '../constants/academics';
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

/** Yalnızca kullanıcının kendi yazdığı değerler: "Kendin ekle" + kaldırma; boş/tekrar engellenir */
export function FreeTagInput({ label, value, onChange, placeholder, color = C.primary }: {
  label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string; color?: string;
}) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const add = () => {
    const t = text.trim().replace(/\s+/g, ' ');
    if (!t) { setErr('Boş değer eklenemez'); return; }
    if (t.length > 50) { setErr('En fazla 50 karakter'); return; }
    if (value.some(v => v.toLocaleLowerCase('tr-TR') === t.toLocaleLowerCase('tr-TR'))) { setErr('Bu değer zaten ekli'); return; }
    onChange([...value, t]); setText(''); setErr('');
  };
  return (
    <View style={{ marginBottom: S.lg }}>
      <Text style={styles.label}>{label}</Text>
      {value.length ? (
        <View style={[styles.row, { marginBottom: S.sm }]}>
          {value.map(t => (
            <Pressable key={t} onPress={() => onChange(value.filter(x => x !== t))} accessibilityLabel={`${t} kaldır`}
              style={[styles.chip, { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: color + '14', borderColor: color + '40' }]}>
              <Text style={{ color, fontSize: 13, fontWeight: '600' }}>{t}</Text>
              <Text style={{ color, fontSize: 13, fontWeight: '800' }}>×</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: S.sm }}>
        <TextInput value={text} onChangeText={v => { setText(v); if (err) setErr(''); }} onSubmitEditing={add} blurOnSubmit={false}
          placeholder={placeholder ? `Kendin ekle… (${placeholder})` : 'Kendin ekle…'} placeholderTextColor="#94A3B8"
          style={[styles.input, { flex: 1, paddingVertical: 9 }]} />
        <Button title="Ekle" onPress={add} variant="ghost" small />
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
    <View style={{ marginBottom: S.md }}>
      <Text style={styles.label}>{label}</Text>
      <View>
        <TextInput
          value={open ? query : selected?.label ?? ''}
          onChangeText={t => { setQuery(t); if (!open) setOpen(true); }}
          onFocus={() => { setOpen(true); setQuery(''); }}
          onBlur={close}
          editable={!disabled}
          placeholder={open && selected ? selected.label : placeholder}
          placeholderTextColor={open && selected ? C.text : '#94A3B8'}
          style={[styles.input, { paddingRight: 36 }, open && { borderColor: C.primary }, disabled && { opacity: 0.5 }]}
        />
        <Text pointerEvents="none" style={{ position: 'absolute', right: 14, top: 13, color: C.muted }}>{open ? '▲' : '▼'}</Text>
      </View>
      {open ? (
        <View style={styles.dropdown}>
          <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" style={{ maxHeight: 220 }}>
            {filtered.length ? filtered.map(o => (
              <Pressable key={String(o.value)} onPress={() => { onChange(o.value); setOpen(false); setQuery(''); }}
                style={({ pressed, hovered }: any) => [styles.option, (pressed || hovered) && { backgroundColor: C.primarySoft },
                  o.value === value && { backgroundColor: C.primarySoft }]}>
                <Text style={{ color: o.value === value ? C.primary : C.text, fontWeight: o.value === value ? '700' : '500' }}>{o.label}</Text>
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
          <Text style={{ fontSize: 18, fontWeight: '800', color: C.text, textAlign: 'center' }}>{title}</Text>
          <Text style={{ color: C.muted, marginTop: S.sm, textAlign: 'center', lineHeight: 20 }}>{message}</Text>
          {error ? <Text style={{ color: C.danger, marginTop: S.md, textAlign: 'center' }}>{error}</Text> : null}
          <View style={{ flexDirection: 'row', gap: S.sm, marginTop: S.lg }}>
            <Button title={cancelText} variant="outline" onPress={onCancel} style={{ flex: 1 }} disabled={loading} />
            <Button title={confirmText} onPress={onConfirm} style={{ flex: 1 }} loading={loading} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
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
  dropdown: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: R.input, marginTop: 4,
    shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3, overflow: 'hidden' },
  option: { paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', alignItems: 'center', justifyContent: 'center', padding: S.xl },
  modalCard: { backgroundColor: C.card, borderRadius: 20, padding: S.xl, width: '100%', maxWidth: 380 },
  score: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center', minWidth: 62 },
});
