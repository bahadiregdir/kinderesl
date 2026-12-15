import { NextResponse, connection } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import {
  dbAcquireSundayPackSendLock,
  dbFindDueSundayPacks,
  dbHasSuccessfulBroadcastForPack,
  dbListSubscribers,
  dbMarkSundayPackSent,
  dbRecordEmailCampaign,
  isDatabaseConfigured,
} from '@/lib/db';
import { buildSundayPackEmail } from '@/lib/email-templates';
import { sendBroadcastEmail, sendCustomEmail } from '@/lib/email';

const ALERT_EMAIL = 'hello@kinderesl.com';

async function sendAlertEmail(subject: string, details: string): Promise<void> {
  try {
    await sendCustomEmail({
      to: ALERT_EMAIL,
      subject: `[KinderESL Cron Alert] ${subject}`,
      html: `<p><strong>Sunday Pack Cron Alert</strong></p><pre style="white-space:pre-wrap;font-family:monospace;">${details
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')}</pre>`,
      text: details,
    });
  } catch (alertErr) {
    console.error('[cron/sunday-pack-send] Failed to send alert email:', alertErr);
  }
}

export async function GET(request: Request) {
  await connection();
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get('authorization')?.trim() || '';
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database not configured' },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const dryRun = searchParams.get('dryRun') === '1';

  try {
    const duePacks = await dbFindDueSundayPacks();
    const subscribers = await dbListSubscribers();

    if (dryRun) {
      return NextResponse.json({
        ok: true,
        dryRun: true,
        duePacks: duePacks.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          status: p.status,
          sendAt: p.sendAt,
          publishAt: p.publishAt,
          sentAt: p.sentAt,
        })),
        subscriberCount: subscribers.length,
        recipients: subscribers.map((s) => s.email),
      });
    }

    const processed: Array<Record<string, unknown>> = [];

    for (const pack of duePacks) {
      const lockAcquired = await dbAcquireSundayPackSendLock(pack.id);
      if (!lockAcquired) {
        processed.push({ slug: pack.slug, skipped: true, reason: 'lock_not_acquired' });
        continue;
      }

      try {
        const alreadySent = await dbHasSuccessfulBroadcastForPack(pack.slug);
        if (alreadySent) {
          await dbMarkSundayPackSent(pack.id, 0);
          processed.push({
            slug: pack.slug,
            skipped: true,
            reason: 'already_sent_in_email_campaigns',
          });
          continue;
        }

        if (subscribers.length === 0) {
          processed.push({
            slug: pack.slug,
            skipped: true,
            reason: 'no_subscribers',
          });
          continue;
        }

        const result = await sendBroadcastEmail({
          recipients: subscribers.map((s) => s.email),
          buildForRecipient: (_email, unsubscribeUrl) =>
            buildSundayPackEmail(pack, unsubscribeUrl),
        });

        await dbRecordEmailCampaign({
          mode: 'sunday_pack',
          subject: `Sunday Pack: ${pack.title}`,
          recipientCount: result.total,
          sentCount: result.sent,
          failedCount: result.failed,
          packSlug: pack.slug,
        });

        if (result.sent > 0) {
          await dbMarkSundayPackSent(pack.id, result.sent);
        }

        if (result.failed > 0 || result.sent === 0) {
          const msg = `Pack=${pack.slug}, sent=${result.sent}, failed=${result.failed}, errors=${JSON.stringify(result.errors)}`;
          console.error('[cron/sunday-pack-send] Partial/failed send:', msg);
          await sendAlertEmail(`Partial/failed send for ${pack.slug}`, msg);
        }

        processed.push({
          slug: pack.slug,
          sent: result.sent,
          failed: result.failed,
          total: result.total,
        });
      } catch (packErr) {
        const msg = packErr instanceof Error ? packErr.stack || packErr.message : String(packErr);
        console.error(`[cron/sunday-pack-send] Error sending ${pack.slug}:`, msg);
        await sendAlertEmail(`Error sending ${pack.slug}`, msg);
        processed.push({ slug: pack.slug, error: true });
      }
    }

    revalidateTag('sunday-packs', 'max');
    revalidatePath('/sunday-packs');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({
      ok: true,
      dryRun: false,
      dueCount: duePacks.length,
      processed,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.stack || err.message : String(err);
    console.error('[cron/sunday-pack-send] Fatal error:', msg);
    await sendAlertEmail('Fatal cron error', msg);
    return NextResponse.json({ error: 'Cron failed' }, { status: 500 });
  }
}
