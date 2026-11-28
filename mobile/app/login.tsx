import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Button, Card, Field } from '../components/ui';
import { C, S } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError('');
    if (!email || !password) return setError('E-posta ve şifre gerekli');
    setLoading(true);
    try { await login(email.trim(), password); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: S.xl, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        <View style={{ alignItems: 'center', marginBottom: S.xl }}>
          <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800' }}>CC</Text>
          </View>
          <Text style={{ fontSize: 26, fontWeight: '800', color: C.text, marginTop: S.md }}>CampusConnect <Text style={{ color: C.ai }}>AI</Text></Text>
          <Text style={{ color: C.muted, marginTop: 4 }}>Doğru insan, doğru fırsat, doğru zaman.</Text>
        </View>
        <Card>
          <Field label="Üniversite e-postası" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"
            placeholder="ad.soyad@ogr.kampus.test" />
          <Field label="Şifre" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" onSubmitEditing={submit} />
          {error ? <Text style={{ color: C.danger, marginBottom: S.md }}>{error}</Text> : null}
          <Button title="Giriş yap" onPress={submit} loading={loading} />
          <Link href="/register" style={{ textAlign: 'center', color: C.primary, fontWeight: '700', marginTop: S.lg }}>
            Hesabın yok mu? Kayıt ol
          </Link>
        </Card>
        <Text style={{ color: C.muted, fontSize: 12, textAlign: 'center' }}>
          Demo hesabı: elif.yilmaz@ogr.kampus.test · Demo1234!{'\n'}Tüm veriler sentetiktir.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
