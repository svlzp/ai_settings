import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { PROFILES, PROFILE_COOKIE, type ProfileKey } from '@/lib/config';
import { getOwuiToken } from '@/lib/owui';

export async function GET() {
  try {
    const store = await cookies();
    const val = store.get(PROFILE_COOKIE)?.value;
    const profile: ProfileKey = val === 'server' ? 'server' : 'local';

    // Test connection
    let connected = false;
    let error = '';
    try {
      await getOwuiToken(profile);
      connected = true;
    } catch (e) {
      error = String(e);
    }

    return NextResponse.json({
      profile,
      label: PROFILES[profile].label,
      base: PROFILES[profile].base,
      connected,
      error,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { profile } = await req.json() as { profile: ProfileKey };
    if (profile !== 'local' && profile !== 'server') {
      return NextResponse.json({ error: 'Invalid profile' }, { status: 400 });
    }

    // Test connection before switching
    let connected = false;
    let connError = '';
    try {
      await getOwuiToken(profile);
      connected = true;
    } catch (e) {
      connError = String(e);
    }

    const res = NextResponse.json({
      ok: true,
      profile,
      label: PROFILES[profile].label,
      base: PROFILES[profile].base,
      connected,
      warning: connected ? undefined : `Не удалось подключиться: ${connError}`,
    });

    res.cookies.set(PROFILE_COOKIE, profile, {
      httpOnly: false,
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
    });

    return res;
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
