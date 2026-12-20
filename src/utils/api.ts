// Thin API client with graceful backend detection for dual-mode operation
// (Connected Node + SQLite API vs. Offline Browser Demo Mode on GitHub Pages / standalone HTML).

const CONFIGURED_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '';
const TOKEN_KEY = 'foodbridge_auth_token_v3';

export interface ApiHealth {
  ok: boolean;
  mode: 'sqlite-api';
  aiLiveConfigured: boolean;
  aiModel: string;
}

export function getAuthToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

export async function probeApi(): Promise<{ base: string; health: ApiHealth } | null> {
  if (typeof window === 'undefined' || window.location.protocol === 'file:') {
    return null;
  }
  const base = CONFIGURED_BASE;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 1400);
  try {
    const res = await fetch(`${base}/api/health`, { signal: controller.signal });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiHealth;
    if (json && json.ok) return { base, health: json };
    return null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function apiFetch<T>(
  base: string,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}
