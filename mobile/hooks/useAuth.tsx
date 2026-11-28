import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setApiToken, setUnauthorizedHandler } from '../services/api';
import { getToken, setToken } from '../services/storage';
import type { Profile } from '../types/api';

interface AuthCtx {
  ready: boolean;
  token: string | null;
  profile: Profile | null;
  /** Profil her değiştiğinde artar; ekranlar öneri/duyuruları yeniden çekmek için dinler */
  version: number;
  login: (email: string, password: string) => Promise<void>;
  register: (b: Parameters<typeof api.register>[0]) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setProfile: (p: Profile) => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setTok] = useState<string | null>(null);
  const [profile, setProf] = useState<Profile | null>(null);
  const [version, setVersion] = useState(0);

  const applyToken = useCallback(async (t: string | null) => {
    setApiToken(t);
    await setToken(t);
    setTok(t);
  }, []);

  const logout = useCallback(async () => {
    await applyToken(null);
    setProf(null);
  }, [applyToken]);

  useEffect(() => {
    setUnauthorizedHandler(() => { logout(); });
    (async () => {
      const t = await getToken();
      if (t) {
        setApiToken(t);
        try {
          const p = await api.me();
          setProf(p);
          setTok(t);
        } catch {
          await applyToken(null);
        }
      }
      setReady(true);
    })();
  }, [applyToken, logout]);

  const afterAuth = useCallback(async (t: string) => {
    setApiToken(t);
    const p = await api.me();
    setProf(p);
    await applyToken(t);
  }, [applyToken]);

  const value = useMemo<AuthCtx>(() => ({
    ready, token, profile, version,
    login: async (email, password) => { const r = await api.login(email, password); await afterAuth(r.access_token); },
    register: async (b) => { const r = await api.register(b); await afterAuth(r.access_token); },
    logout,
    refreshProfile: async () => { setProf(await api.me()); setVersion(v => v + 1); },
    setProfile: (p) => { setProf(p); setVersion(v => v + 1); },
  }), [ready, token, profile, version, afterAuth, logout]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth AuthProvider içinde kullanılmalı');
  return c;
}
