import { createHmac, timingSafeEqual } from 'crypto';
import { buildWelcomeEmail } from '@/lib/email-templates';

const DEFAULT_FROM_EMAIL = 'KinderESL — Free ESL & Pre-K Resources <hello@kinderesl.com>';
const DEFAULT_REPLY_TO = 'hello@kinderesl.com';
const SITE_URL = 'https://kinderesl.com';

export interface SendEmailResult {
  sent: boolean;
  id?: string;
  error?: string;
}

function getUnsubscribeSecret(): string {
  return (
    process.env.UNSUBSCRIBE_SECRET?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    process.env.RESEND_API_KEY?.trim() ||
    'kinderesl-unsub-fallback'
  );
}

/**
 * Generates an HMAC-SHA256 signature token for a subscriber email address.
 */
export function createUnsubscribeToken(email: string): string {
  const cleanEmail = email.trim().toLowerCase();
  return createHmac('sha256', getUnsubscribeSecret())
    .update(cleanEmail)
    .digest('hex')
    .slice(0, 32);
}

/**
 * Constant-time verification of an unsubscribe token.
 */
export function verifyUnsubscribeToken(email: string, token: string): boolean {
  const cleanEmail = email.trim().toLowerCase();
  const cleanToken = token.trim().toLowerCase();
  if (!cleanEmail || !cleanToken) return false;

  const expected = createUnsubscribeToken(cleanEmail);
  if (expected.length !== cleanToken.length) return false;

  return timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(cleanToken, 'utf8'));
}

/**
 * Builds the signed one-click unsubscribe URL for a subscriber.
 */
export function buildUnsubscribeUrl(email: string): string {
  const cleanEmail = email.trim().toLowerCase();
  const token = createUnsubscribeToken(cleanEmail);
  const params = new URLSearchParams({ email: cleanEmail, token });
  return `${SITE_URL}/api/newsletter/unsubscribe?${params.toString()}`;
}

/**
 * Sends the KinderESL welcome email via Resend REST API.
 * Gracefully returns `{ sent: false, error }` without throwing so signups never fail.
 */
export async function sendWelcomeEmail(to: string): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, error: 'RESEND_API_KEY is not configured' };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const unsubscribeUrl = buildUnsubscribeUrl(to);
  const { subject, html, text } = buildWelcomeEmail({ unsubscribeUrl });

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: DEFAULT_REPLY_TO,
        subject,
        html,
        text,
        headers: {
          'List-Unsubscribe': `<${unsubscribeUrl}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }),
    });

    const data = (await res.json()) as { id?: string; message?: string };
    if (!res.ok) {
      return {
        sent: false,
        error: data.message || `Resend HTTP ${res.status}`,
      };
    }

    return { sent: true, id: data.id };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Failed to send email',
    };
  }
}

export function createDeletionToken(email: string): string {
  const cleanEmail = email.trim().toLowerCase();
  return createHmac('sha256', getUnsubscribeSecret())
    .update(`delete:${cleanEmail}`)
    .digest('hex')
    .slice(0, 32);
}

export function verifyDeletionToken(email: string, token: string): boolean {
  const cleanEmail = email.trim().toLowerCase();
  const cleanToken = token.trim().toLowerCase();
  if (!cleanEmail || !cleanToken) return false;

  const expected = createDeletionToken(cleanEmail);
  if (expected.length !== cleanToken.length) return false;

  return timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(cleanToken, 'utf8'));
}

export async function sendDataDeletionVerificationEmail(to: string): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, error: 'RESEND_API_KEY is not configured' };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const cleanEmail = to.trim().toLowerCase();
  const token = createDeletionToken(cleanEmail);
  const params = new URLSearchParams({ email: cleanEmail, token });
  const confirmUrl = `${SITE_URL}/api/privacy/delete?${params.toString()}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Confirm Data Deletion — KinderESL</title></head>
<body style="margin:0; padding:24px; background-color:#FAF8F3; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0f172a;">
  <div style="max-width:520px; margin:0 auto; background:#ffffff; border:1px solid #d0e3e3; border-radius:18px; padding:28px;">
    <h1 style="margin:0 0 12px; font-size:20px; color:#0f172a;">Confirm your KinderESL data deletion request</h1>
    <p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:#475569;">
      We received a request to permanently delete any newsletter subscription or printable request records associated with <strong>${cleanEmail}</strong>.
    </p>
    <p style="margin:0 0 22px;">
      <a href="${confirmUrl}" style="display:inline-block; background-color:#2E6B6B; color:#ffffff; font-size:14px; font-weight:700; text-decoration:none; padding:11px 20px; border-radius:10px;">
        Confirm Permanent Data Deletion
      </a>
    </p>
    <p style="margin:0; font-size:12px; line-height:1.5; color:#64748b;">
      If you did not request this, you can safely ignore this email and no changes will be made.
    </p>
  </div>
</body>
</html>`;

  const text = [
    'Confirm your KinderESL data deletion request',
    '',
    `Click the link below to permanently delete any newsletter subscription or printable request records for ${cleanEmail}:`,
    confirmUrl,
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [cleanEmail],
        reply_to: DEFAULT_REPLY_TO,
        subject: 'Confirm your KinderESL data deletion request',
        html,
        text,
      }),
    });
    const data = (await res.json()) as { id?: string; message?: string };
    if (!res.ok) {
      return { sent: false, error: data.message || `Resend HTTP ${res.status}` };
    }
    return { sent: true, id: data.id };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Failed to send verification email',
    };
  }
}

export async function sendCustomEmail(input: {
  to: string;
  subject: string;
  html: string;
  text?: string;
  unsubscribeUrl?: string;
}): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, error: 'RESEND_API_KEY is not configured' };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const headers: Record<string, string> = {};
  if (input.unsubscribeUrl) {
    headers['List-Unsubscribe'] = `<${input.unsubscribeUrl}>`;
    headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [input.to.trim()],
        reply_to: DEFAULT_REPLY_TO,
        subject: input.subject.trim(),
        html: input.html,
        ...(input.text ? { text: input.text } : {}),
        ...(Object.keys(headers).length > 0 ? { headers } : {}),
      }),
    });

    const data = (await res.json()) as { id?: string; message?: string };
    if (!res.ok) {
      return {
        sent: false,
        error: data.message || `Resend HTTP ${res.status}`,
      };
    }

    return { sent: true, id: data.id };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Failed to send email',
    };
  }
}

export async function sendBroadcastEmail(input: {
  recipients: string[];
  buildForRecipient: (email: string, unsubscribeUrl: string) => {
    subject: string;
    html: string;
    text?: string;
  };
}): Promise<{
  total: number;
  sent: number;
  failed: number;
  errors: Array<{ email: string; error: string }>;
}> {
  let sent = 0;
  let failed = 0;
  const errors: Array<{ email: string; error: string }> = [];

  for (let i = 0; i < input.recipients.length; i++) {
    const email = input.recipients[i].trim().toLowerCase();
    if (!email) continue;
    const unsubscribeUrl = buildUnsubscribeUrl(email);
    const content = input.buildForRecipient(email, unsubscribeUrl);
    const result = await sendCustomEmail({
      to: email,
      subject: content.subject,
      html: content.html,
      text: content.text,
      unsubscribeUrl,
    });
    if (result.sent) {
      sent += 1;
    } else {
      failed += 1;
      errors.push({ email, error: result.error || 'Unknown error' });
    }
    // Brief pause between sends to respect Resend rate limits
    if (i < input.recipients.length - 1) {
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  return {
    total: input.recipients.length,
    sent,
    failed,
    errors: errors.slice(0, 20),
  };
}
