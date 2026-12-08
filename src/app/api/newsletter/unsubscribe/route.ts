import { NextResponse } from 'next/server';
import { dbDeleteSubscriber, isDatabaseConfigured } from '@/lib/db';
import { verifyUnsubscribeToken } from '@/lib/email';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderHtmlPage(title: string, heading: string, message: string, status = 200) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0; padding:24px; background-color:#FAF8F3; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0f172a; display:flex; align-items:center; justify-content:center; min-height:100vh; box-sizing:border-box;">
  <div style="max-width:460px; width:100%; background:#ffffff; border:1px solid #d0e3e3; border-radius:20px; padding:32px 28px; text-align:center; box-shadow:0 12px 30px rgba(15,23,42,0.06);">
    <div style="display:inline-block; background-color:#2E6B6B; color:#ffffff; font-size:12px; font-weight:800; letter-spacing:0.06em; text-transform:uppercase; padding:6px 14px; border-radius:999px; margin-bottom:16px;">
      KinderESL
    </div>
    <h1 style="margin:0 0 12px; font-size:22px; line-height:1.3; font-weight:800; color:#0f172a;">
      ${escapeHtml(heading)}
    </h1>
    <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:#475569;">
      ${message}
    </p>
    <a href="https://kinderesl.com" style="display:inline-block; background-color:#F2B544; color:#0f172a; font-size:14px; font-weight:800; text-decoration:none; padding:11px 22px; border-radius:10px;">
      Back to KinderESL &rarr;
    </a>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function handleUnsubscribe(request: Request): Promise<{
  ok: boolean;
  email: string;
  removed: boolean;
  error?: string;
}> {
  const { searchParams } = new URL(request.url);
  const email = (searchParams.get('email') || '').trim().toLowerCase();
  const token = (searchParams.get('token') || '').trim();

  if (!email || !token || !verifyUnsubscribeToken(email, token)) {
    return {
      ok: false,
      email,
      removed: false,
      error: 'This unsubscribe link is invalid or incomplete.',
    };
  }

  const removed = isDatabaseConfigured() ? await dbDeleteSubscriber(email) : false;
  return { ok: true, email, removed };
}

export async function GET(request: Request) {
  const result = await handleUnsubscribe(request);
  if (!result.ok) {
    return renderHtmlPage(
      'Invalid Unsubscribe Link — KinderESL',
      'Invalid unsubscribe link',
      escapeHtml(result.error || 'Please use the link directly from your email.'),
      400
    );
  }

  return renderHtmlPage(
    'Unsubscribed — KinderESL',
    "You've been unsubscribed",
    `<strong>${escapeHtml(result.email)}</strong> has been removed from our weekly printable email list. You can always still use all free tools, worksheets, and smartboard games anytime at kinderesl.com.`,
    200
  );
}

/**
 * Supports RFC 8058 one-click unsubscribe (List-Unsubscribe-Post).
 */
export async function POST(request: Request) {
  const result = await handleUnsubscribe(request);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, unsubscribed: true });
}
