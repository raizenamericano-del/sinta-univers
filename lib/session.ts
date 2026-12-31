import { cookies } from 'next/headers';

export const COOKIE_NAME = 'sinta_session';
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 jam

const SECRET =
  process.env.SINTA_SESSION_SECRET ?? 'sinta-universe-dev-secret-please-change-me-32chars';
const PIN_CODE = (process.env.SINTA_PIN ?? '312007').trim();

function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Constant-time-ish string comparison (length independent short-circuit). */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    // still compare to keep timing closer
    let diff = 1;
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    return diff === 0;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function checkPin(pin: unknown): boolean {
  if (typeof pin !== 'string') return false;
  return safeEqual(pin.trim(), PIN_CODE);
}

export async function createSessionToken(ttlMs = SESSION_TTL_MS): Promise<string> {
  const exp = Date.now() + ttlMs;
  const payload = `sinta.${exp}`;
  const sig = await crypto.subtle.sign('HMAC', await getKey(), new TextEncoder().encode(payload));
  return `${exp}.${toHex(sig)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [expRaw, sig] = token.split('.');
  if (!expRaw || !sig) return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = await crypto.subtle.sign(
    'HMAC',
    await getKey(),
    new TextEncoder().encode(`sinta.${expRaw}`)
  );
  return safeEqual(toHex(expected), sig);
}

/** Server-side check used by the root page to decide PIN screen vs. the experience. */
export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: Math.floor(SESSION_TTL_MS / 1000)
};
