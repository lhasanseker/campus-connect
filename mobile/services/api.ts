import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type {
  Announcement, AnnouncementDetail, AuthResponse, DemoSample, Health, Match, Profile, ProfileUpdate, Project, StudentCard,
} from '../types/api';

function resolveBase(): string {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env) return env.replace(/\/$/, '');
  if (Platform.OS === 'web' && typeof window !== 'undefined') return `http://${window.location.hostname}:8000`;
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return host ? `http://${host}:8000` : 'http://localhost:8000';
}

export const API_BASE = resolveBase();
let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setApiToken(t: string | null) { token = t; }
export function setUnauthorizedHandler(fn: () => void) { onUnauthorized = fn; }

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, `Sunucuya bağlanılamadı (${API_BASE}). Backend çalışıyor mu?`);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized();
    let msg = 'Bir hata oluştu';
    if (data?.detail) {
      msg = typeof data.detail === 'string' ? data.detail
        : Array.isArray(data.detail) ? data.detail.map((d: any) => d.msg?.replace('Value error, ', '')).join('\n') : msg;
    }
    throw new ApiError(res.status, msg);
  }
  return data as T;
}

const enc = encodeURIComponent;
export const api = {
  health: () => req<Health>('GET', '/health'),
  register: (b: { first_name: string; last_name: string; email: string; password: string; password_confirm: string; consent: boolean }) =>
    req<AuthResponse>('POST', '/auth/register', b),
  login: (email: string, password: string) => req<AuthResponse>('POST', '/auth/login', { email, password }),
  me: () => req<Profile>('GET', '/profile/me'),
  updateMe: (b: ProfileUpdate) => req<Profile>('PUT', '/profile/me', b),
  profile: (id: number) => req<Profile>('GET', `/profiles/${id}`),
  myProjects: () => req<Project[]>('GET', '/projects/me'),
  createProject: (b: Partial<Project>) => req<Project>('POST', '/projects', b),
  updateProject: (id: number, b: Partial<Project>) => req<Project>('PUT', `/projects/${id}`, b),
  deleteProject: (id: number) => req<void>('DELETE', `/projects/${id}`),
  announcements: (filter: 'all' | 'personalized', category?: string) =>
    req<Announcement[]>('GET', `/announcements?filter=${filter}${category ? `&category=${enc(category)}` : ''}`),
  announcement: (id: number) => req<AnnouncementDetail>('GET', `/announcements/${id}`),
  saved: () => req<Announcement[]>('GET', '/announcements/saved'),
  save: (id: number) => req<void>('POST', `/announcements/${id}/save`),
  unsave: (id: number) => req<void>('DELETE', `/announcements/${id}/save`),
  markRead: (id: number) => req<void>('POST', `/announcements/${id}/read`),
  recommendations: () => req<StudentCard[]>('GET', '/network/recommendations'),
  search: (q: string) => req<StudentCard[]>('GET', `/network/search?q=${enc(q)}`),
  demoSamples: () => req<DemoSample[]>('GET', '/demo/emails/samples'),
  demoImport: (b: { sample_id?: string; subject?: string; sender?: string; body?: string }) =>
    req<{ email_id: number; announcement: AnnouncementDetail; match: Match | null }>('POST', '/demo/emails/import', b),
};
