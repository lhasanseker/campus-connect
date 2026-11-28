import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const KEY = 'cc_token';

export async function getToken(): Promise<string | null> {
  if (Platform.OS === 'web') return typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
  return SecureStore.getItemAsync(KEY);
}

export async function setToken(token: string | null) {
  if (Platform.OS === 'web') {
    if (typeof localStorage === 'undefined') return;
    token ? localStorage.setItem(KEY, token) : localStorage.removeItem(KEY);
    return;
  }
  token ? await SecureStore.setItemAsync(KEY, token) : await SecureStore.deleteItemAsync(KEY);
}
