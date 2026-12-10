import { NextResponse } from 'next/server';
import { dbCreateFeedback } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getClientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) {
    const first = fwd.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function sanitizePagePath(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const parsed = new URL(trimmed);
      return (parsed.pathname || '/').slice(0, 300);
    }
  } catch {
    // Fall through to plain path sanitization
  }
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return clean.slice(0, 300);
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`feedback:${ip}`, 15, 10 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many feedback submissions. Please wait a few minutes and try again.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    // Lightweight honeypot anti-spam check
    const honeypot = typeof body.ke_hp_check === 'string' ? body.ke_hp_check.trim() : '';
    if (honeypot.length > 0) {
      return NextResponse.json({ ok: true, id: 0 });
    }

    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
    if (rawMessage.length < 3) {
      return NextResponse.json(
        { error: 'Please write at least a few characters so we know what to improve.' },
        { status: 400 }
      );
    }
    if (rawMessage.length > 4000) {
      return NextResponse.json(
        { error: 'Feedback is too long (maximum 4,000 characters).' },
        { status: 400 }
      );
    }

    const rawEmail = typeof body.email === 'string' ? body.email.trim() : '';
    if (rawEmail && (!EMAIL_RE.test(rawEmail) || rawEmail.length > 200)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address or leave it blank.' },
        { status: 400 }
      );
    }

    const pagePath = sanitizePagePath(body.pagePath);
    const pageContext =
      typeof body.pageContext === 'string' && body.pageContext.trim()
        ? body.pageContext.trim().slice(0, 200)
        : null;

    const result = await dbCreateFeedback({
      message: rawMessage,
      email: rawEmail || null,
      pagePath,
      pageContext,
    });

    return NextResponse.json(
      { ok: true, id: result.id, duplicate: result.duplicate },
      { status: result.duplicate ? 200 : 201 }
    );
  } catch (err) {
    console.error('[feedback POST]', err);
    return NextResponse.json(
      { error: 'Could not save your feedback right now. Please try again.' },
      { status: 500 }
    );
  }
}
