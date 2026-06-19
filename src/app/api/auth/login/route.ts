import { NextResponse } from 'next/server';
import { makeSessionToken, COOKIE_NAME } from '@/lib/auth';
import { PROFILES } from '@/lib/config';
import type { ProfileKey } from '@/lib/config';

export async function POST(request: Request) {
  const { email, password, profile: profileParam } = await request.json() as {
    email: string;
    password: string;
    profile?: ProfileKey;
  };

  if (!email || !password) {
    return NextResponse.json({ error: 'Email и пароль обязательны' }, { status: 400 });
  }

  // Try to authenticate against OWUI — first try the requested profile, then all profiles
  const profilesToTry: ProfileKey[] = profileParam
    ? [profileParam]
    : ['local', 'server'];

  let owuiToken = '';
  let owuiUser: { role?: string; name?: string; email?: string } = {};
  let successProfile: ProfileKey | null = null;
  const errors: string[] = [];

  for (const p of profilesToTry) {
    const cfg = PROFILES[p];
    try {
      const res = await fetch(`${cfg.base}/api/v1/auths/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        const data = await res.json() as { token?: string; role?: string; name?: string; email?: string };
        owuiToken = data.token ?? '';
        owuiUser = { role: data.role, name: data.name, email: data.email };
        successProfile = p;
        break;
      } else {
        errors.push(`${p}: ${res.status}`);
      }
    } catch (e) {
      errors.push(`${p}: ${String(e)}`);
    }
  }

  if (!owuiToken || !successProfile) {
    return NextResponse.json(
      { error: `Неверные учётные данные OWUI (${errors.join(', ')})` },
      { status: 401 }
    );
  }

  // Only allow admin users (optional — remove role check to allow all OWUI users)
  if (owuiUser.role && owuiUser.role !== 'admin') {
    return NextResponse.json(
      { error: `Доступ запрещён: нужна роль admin (у вас: ${owuiUser.role})` },
      { status: 403 }
    );
  }

  const token = await makeSessionToken({
    email: owuiUser.email ?? email,
    name: owuiUser.name ?? email,
    role: owuiUser.role ?? 'user',
    profile: successProfile,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  const response = NextResponse.json({
    ok: true,
    name: owuiUser.name,
    profile: successProfile,
  });

  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });

  return response;
}
