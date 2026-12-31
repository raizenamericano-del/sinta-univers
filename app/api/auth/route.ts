import { NextResponse } from 'next/server';
import {
  COOKIE_NAME,
  checkPin,
  createSessionToken,
  sessionCookieOptions
} from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Very light in-memory throttle: 8 attempts / 60s per IP. */
const attempts = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 8;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) {
    attempts.set(ip, { count: 1, first: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'local';

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, message: 'Terlalu banyak percobaan. Coba lagi sebentar ya ♡' },
      { status: 429 }
    );
  }

  let pin: unknown;
  try {
    const body = (await request.json()) as { pin?: unknown };
    pin = body?.pin;
  } catch {
    return NextResponse.json({ ok: false, message: 'Format salah.' }, { status: 400 });
  }

  if (!checkPin(pin)) {
    return NextResponse.json(
      { ok: false, message: 'Oopsie! Itu bukan kunci menuju universe ini ♡' },
      { status: 401 }
    );
  }

  const token = await createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE_NAME, token, sessionCookieOptions);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE_NAME, '', { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
