import { cookies } from 'next/headers';
import { PROFILES, PROFILE_COOKIE, type ProfileKey } from './config';

const tokenCache = new Map<ProfileKey, { token: string; expiry: number }>();

export async function getActiveProfile(): Promise<ProfileKey> {
  try {
    const store = await cookies();
    const val = store.get(PROFILE_COOKIE)?.value;
    if (val === 'local' || val === 'server') return val;
  } catch {}
  return 'local';
}

export async function getOwuiToken(profile: ProfileKey): Promise<string> {
  const cached = tokenCache.get(profile);
  if (cached && Date.now() < cached.expiry) return cached.token;

  const cfg = PROFILES[profile];
  const res = await fetch(`${cfg.base}/api/v1/auths/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cfg.email, password: cfg.password }),
  });

  if (!res.ok) {
    tokenCache.delete(profile);
    throw new Error(`OWUI auth failed [${profile}]: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  const token = data.token as string;
  tokenCache.set(profile, { token, expiry: Date.now() + 55 * 60 * 1000 });
  return token;
}

export async function owuiFetch(
  path: string,
  init?: RequestInit,
  profile?: ProfileKey,
): Promise<Response> {
  const p = profile ?? await getActiveProfile();
  const token = await getOwuiToken(p);
  const res = await fetch(`${PROFILES[p].base}${path}`, {
    cache: 'no-store',
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...(init?.headers ?? {}) },
  });
  if (res.status === 401) {
    tokenCache.delete(p);
    const fresh = await getOwuiToken(p);
    return fetch(`${PROFILES[p].base}${path}`, {
      cache: 'no-store',
      ...init,
      headers: { Authorization: `Bearer ${fresh}`, ...(init?.headers ?? {}) },
    });
  }
  return res;
}

export async function getActiveKbId(profile?: ProfileKey): Promise<string> {
  const p = profile ?? await getActiveProfile();
  return PROFILES[p].kbId;
}

const FALLBACK_LOCAL_USER_ID = 'da14e68c-947b-42f5-a8c0-551a5933f29a';
const userIdCache = new Map<ProfileKey, string>();

export async function getOwuiUserId(profile?: ProfileKey): Promise<string> {
  const p = profile ?? await getActiveProfile();
  const cached = userIdCache.get(p);
  if (cached) return cached;

  try {
    const res = await owuiFetch('/api/v1/auths/', undefined, p);
    if (res.ok) {
      const data = await res.json() as { id?: string };
      if (data.id) {
        userIdCache.set(p, data.id);
        return data.id;
      }
    }
  } catch {}

  return FALLBACK_LOCAL_USER_ID;
}
