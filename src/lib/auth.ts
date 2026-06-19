export const COOKIE_NAME = 'cnc_session';

const SECRET = process.env.AUTH_SECRET ?? 'change-me-default-secret-key';

async function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

function toBase64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64url(s: string): Uint8Array {
  return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
}

export async function makeSessionToken(payload: Record<string, unknown>): Promise<string> {
  const key = await getKey();
  const enc = new TextEncoder();
  const dataBytes = enc.encode(JSON.stringify(payload));
  const data = toBase64url(dataBytes);
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  const sig = toBase64url(new Uint8Array(sigBuf));
  return `${data}.${sig}`;
}

export async function verifySessionToken(token: string): Promise<Record<string, unknown> | null> {
  try {
    const dot = token.lastIndexOf('.');
    if (dot < 1) return null;
    const data = token.slice(0, dot);
    const sig = token.slice(dot + 1);
    const key = await getKey();
    const sigBytes = fromBase64url(sig);
    const sigBuf: ArrayBuffer = sigBytes.buffer.slice(sigBytes.byteOffset, sigBytes.byteOffset + sigBytes.byteLength) as ArrayBuffer;
    const valid = await crypto.subtle.verify('HMAC', key, sigBuf, new TextEncoder().encode(data));
    if (!valid) return null;
    const payload = JSON.parse(atob(data.replace(/-/g, '+').replace(/_/g, '/'))) as Record<string, unknown>;
    if (typeof payload.exp === 'number' && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}
