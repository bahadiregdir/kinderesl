import { NextResponse } from 'next/server';
import { dbDeleteUserDataByEmail, isDatabaseConfigured } from '@/lib/db';
import {
  sendDataDeletionVerificationEmail,
  verifyDeletionToken,
} from '@/lib/email';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
      KinderESL Privacy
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

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const cleanEmail =
      typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';

    if (!EMAIL_RE.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const emailResult = await sendDataDeletionVerificationEmail(cleanEmail);
    if (!emailResult.sent) {
      return NextResponse.json(
        { error: emailResult.error || 'Could not send verification email.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'A confirmation link has been sent to your email address.',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Request failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = (searchParams.get('email') || '').trim().toLowerCase();
  const token = (searchParams.get('token') || '').trim();

  if (!email || !token || !verifyDeletionToken(email, token)) {
    return renderHtmlPage(
      'Invalid Link — KinderESL',
      'Invalid or expired link',
      'Please submit a new data deletion request at kinderesl.com/privacy-request.',
      400
    );
  }

  if (isDatabaseConfigured()) {
    await dbDeleteUserDataByEmail(email);
  }

  return renderHtmlPage(
    'Data Deleted — KinderESL',
    'Your data has been deleted',
    `Any newsletter subscription and printable request records associated with <strong>${escapeHtml(email)}</strong> have been permanently removed from our database.`,
    200
  );
}
