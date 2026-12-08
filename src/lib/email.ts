import { buildWelcomeEmail } from '@/lib/email-templates';

const DEFAULT_FROM_EMAIL = 'KinderESL — Free ESL & Pre-K Resources <hello@kinderesl.com>';
const DEFAULT_REPLY_TO = 'hello@kinderesl.com';

export interface SendEmailResult {
  sent: boolean;
  id?: string;
  error?: string;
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
  const { subject, html, text } = buildWelcomeEmail();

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
