import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Card, Field, Icon } from '../components/ui';
import { C, S } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const [f, setF] = useState({ first_name: '', last_name: '', email: '', password: '', password_confirm: '' });
  const [consent, setConsent] = useState(false);
  const [domain, setDomain] = useState('ogr.kampus.test');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => { api.health().then(h => setDomain(h.allowed_domain)).catch(() => {}); }, []);
  const set = (k: keyof typeof f) => (v: string) => setF(s => ({ ...s, [k]: v }));

  const submit = async () => {
    setError('');
    const email = f.email.trim().toLowerCase();
    if (!f.first_name.trim() || !f.last_name.trim()) return setError('Ad ve soyad gerekli');
    if (!email.endsWith('@' + domain)) return setError(`Yalnızca üniversite e-posta adresi kabul edilir (@${domain})`);
    if (f.password.length < 8) return setError('Şifre en az 8 karakter olmalı');
    if (f.password !== f.password_confirm) return setError('Şifreler eşleşmiyor');
    if (!consent) return setError('Devam etmek için profil görünürlüğü ve iletişim onayı gerekli');
    setLoading(true);
    try { await register({ ...f, email, consent }); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: S.xl, maxWidth: 520, width: '100%', alignSelf: 'center' }}>
      <Card>
        <View style={{ flexDirection: 'row', gap: S.md }}>
          <View style={{ flex: 1 }}><Field label="Ad" value={f.first_name} onChangeText={set('first_name')} /></View>
          <View style={{ flex: 1 }}><Field label="Soyad" value={f.last_name} onChangeText={set('last_name')} /></View>
        </View>
        <Field label="Üniversite e-postası" value={f.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address"
          placeholder={`ad.soyad@${domain}`} hint="Kişisel e-posta adresleri (Gmail, Outlook vb.) kabul edilmez. Bu demo alan adı kontrolü yapar; e-posta sahipliğini doğrulamaz." />
        <Field label="Şifre" value={f.password} onChangeText={set('password')} secureTextEntry hint="En az 8 karakter" />
        <Field label="Şifre tekrar" value={f.password_confirm} onChangeText={set('password_confirm')} secureTextEntry />
        <Pressable onPress={() => setConsent(c => !c)} style={{ flexDirection: 'row', gap: S.sm, alignItems: 'flex-start', marginBottom: S.lg }}>
          <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.primary, backgroundColor: consent ? C.primary : C.card,
            alignItems: 'center', justifyContent: 'center' }}>
            {consent ? <Icon name="check" size={14} color="#fff" /> : null}
          </View>
          <Text style={{ flex: 1, color: C.text, fontSize: 13 }}>
            Profilimin diğer öğrencilere görünmesini ve üniversite e-posta adresimle bana ulaşılabilmesini onaylıyorum.
          </Text>
        </Pressable>
        {error ? <Text style={{ color: C.danger, marginBottom: S.md }}>{error}</Text> : null}
        <Button title="Kayıt ol" onPress={submit} loading={loading} />
      </Card>
    </ScrollView>
  );
}
