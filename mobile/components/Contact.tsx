import * as Clipboard from 'expo-clipboard';
import { Linking, View } from 'react-native';
import { S } from '../constants/theme';
import { Button, notify } from './ui';

export async function copyEmail(email: string) {
  try {
    await Clipboard.setStringAsync(email);
    notify('Kopyalandı', `${email} panoya kopyalandı.`);
  } catch {
    notify('E-posta adresi', email);
  }
}

/** Cihazın e-posta uygulamasını açar; e-posta asla otomatik gönderilmez. */
export async function openMail(email: string, toName: string, fromName?: string) {
  const subject = 'CampusConnect AI üzerinden tanışma';
  const body = `Merhaba ${toName},\n\nCampusConnect AI üzerinde profilini gördüm. Projelerin ve yetkinliklerin ilgimi çekti; birlikte çalışma fırsatı hakkında konuşmak isterim.\n\nSevgiler,\n${fromName ?? ''}`;
  const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try {
    const ok = await Linking.canOpenURL(url).catch(() => true);
    if (!ok) throw new Error('no-mail-app');
    await Linking.openURL(url);
  } catch {
    await copyEmail(email);
  }
}

export function ContactButtons({ email, toName, fromName }: { email: string | null; toName: string; fromName?: string }) {
  if (!email) return null;
  return (
    <View style={{ flexDirection: 'row', gap: S.sm }}>
      <Button title="E-posta ile Ulaş" icon="mail" onPress={() => openMail(email, toName, fromName)} style={{ flex: 1 }} />
      <Button title="Kopyala" icon="copy" variant="outline" onPress={() => copyEmail(email)} />
    </View>
  );
}
