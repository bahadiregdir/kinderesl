import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  dbGetSundayPackBySlug,
  dbHasSuccessfulBroadcastForPack,
  dbListEmailCampaigns,
  dbListSubscribers,
  dbMarkSundayPackEmailed,
  dbRecordEmailCampaign,
  isDatabaseConfigured,
} from '@/lib/db';
import {
  buildCustomNewsletterEmail,
  buildSundayPackEmail,
} from '@/lib/email-templates';
import { sendBroadcastEmail, sendCustomEmail } from '@/lib/email';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Veritabanı bağlantısı yapılandırılmamış.' },
      { status: 503, headers: access.headers }
    );
  }

  try {
    const [subscribers, campaigns] = await Promise.all([
      dbListSubscribers(),
      dbListEmailCampaigns(25),
    ]);
    return NextResponse.json(
      {
        subscriberCount: subscribers.length,
        subscribers,
        campaigns,
      },
      { headers: access.headers }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Mail verileri yüklenemedi.' },
      { status: 500, headers: access.headers }
    );
  }
}

export async function POST(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON gövdesi.' },
      { status: 400, headers: access.headers }
    );
  }

  const mode = String(body.mode || 'single').trim();
  const to = typeof body.to === 'string' ? body.to.trim().toLowerCase() : '';
  const packSlug = typeof body.packSlug === 'string' ? body.packSlug.trim().toLowerCase() : '';

  try {
    if (mode === 'sunday_pack') {
      if (!isDatabaseConfigured()) {
        return NextResponse.json(
          { error: 'Veritabanı yapılandırılmamış.' },
          { status: 503, headers: access.headers }
        );
      }
      if (!packSlug) {
        return NextResponse.json(
          { error: 'packSlug zorunludur.' },
          { status: 400, headers: access.headers }
        );
      }
      const pack = await dbGetSundayPackBySlug(packSlug);
      if (!pack) {
        return NextResponse.json(
          { error: 'Sunday Pack bulunamadı.' },
          { status: 404, headers: access.headers }
        );
      }

      if (to) {
        if (!EMAIL_RE.test(to)) {
          return NextResponse.json(
            { error: 'Geçersiz alıcı e-posta adresi.' },
            { status: 400, headers: access.headers }
          );
        }
        const content = buildSundayPackEmail(pack);
        const res = await sendCustomEmail({
          to,
          subject: content.subject,
          html: content.html,
          text: content.text,
        });
        if (!res.sent) {
          return NextResponse.json(
            { error: res.error || 'Mail gönderilemedi.' },
            { status: 502, headers: access.headers }
          );
        }
        await dbRecordEmailCampaign({
          mode: 'single',
          subject: `[Test] ${content.subject}`,
          recipientCount: 1,
          sentCount: 1,
          failedCount: 0,
          packSlug: pack.slug,
        });
        return NextResponse.json(
          { ok: true, mode: 'single', sent: 1, failed: 0, id: res.id },
          { headers: access.headers }
        );
      }

      const forceSend = body.force === true;
      const alreadySent = await dbHasSuccessfulBroadcastForPack(pack.slug);
      if (alreadySent && !forceSend) {
        return NextResponse.json(
          {
            error:
              'Bu Sunday Pack abonelere daha önce gönderildi. Tekrar göndermek için force: true parametresini ekleyin.',
            alreadySent: true,
          },
          { status: 409, headers: access.headers }
        );
      }

      const subscribers = await dbListSubscribers();
      if (subscribers.length === 0) {
        return NextResponse.json(
          { error: 'Aktif bülten abonesi bulunamadı.' },
          { status: 400, headers: access.headers }
        );
      }

      const result = await sendBroadcastEmail({
        recipients: subscribers.map((s) => s.email),
        buildForRecipient: (_email, unsubscribeUrl) =>
          buildSundayPackEmail(pack, unsubscribeUrl),
      });

      await Promise.all([
        dbMarkSundayPackEmailed(pack.slug, result.sent),
        dbRecordEmailCampaign({
          mode: 'sunday_pack',
          subject: `Sunday Pack: ${pack.title}`,
          recipientCount: result.total,
          sentCount: result.sent,
          failedCount: result.failed,
          packSlug: pack.slug,
        }),
      ]);

      return NextResponse.json(
        { ok: true, mode: 'sunday_pack', ...result },
        { headers: access.headers }
      );
    }

    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const heading = typeof body.heading === 'string' ? body.heading.trim() : '';
    const textBody = typeof body.body === 'string' ? body.body.trim() : '';
    const rawHtml = typeof body.html === 'string' ? body.html.trim() : '';
    const ctaLabel = typeof body.ctaLabel === 'string' ? body.ctaLabel.trim() : '';
    const ctaUrl = typeof body.ctaUrl === 'string' ? body.ctaUrl.trim() : '';
    const badgeText = typeof body.badgeText === 'string' ? body.badgeText.trim() : '';

    if (!subject || (!textBody && !rawHtml)) {
      return NextResponse.json(
        { error: 'Konu (subject) ve mesaj içeriği (body veya html) zorunludur.' },
        { status: 400, headers: access.headers }
      );
    }

    if (mode === 'broadcast') {
      if (!isDatabaseConfigured()) {
        return NextResponse.json(
          { error: 'Veritabanı yapılandırılmamış.' },
          { status: 503, headers: access.headers }
        );
      }

      const subscribers = await dbListSubscribers();
      if (subscribers.length === 0) {
        return NextResponse.json(
          { error: 'Aktif bülten abonesi bulunamadı.' },
          { status: 400, headers: access.headers }
        );
      }

      const result = await sendBroadcastEmail({
        recipients: subscribers.map((s) => s.email),
        buildForRecipient: (_email, unsubscribeUrl) => {
          if (rawHtml) {
            return {
              subject,
              html: rawHtml.replaceAll('{{UNSUBSCRIBE_URL}}', unsubscribeUrl),
              text: textBody || undefined,
            };
          }
          return buildCustomNewsletterEmail({
            subject,
            heading: heading || subject,
            body: textBody,
            badgeText: badgeText || 'KinderESL Newsletter',
            ctaLabel: ctaLabel || undefined,
            ctaUrl: ctaUrl || undefined,
            unsubscribeUrl,
          });
        },
      });

      await dbRecordEmailCampaign({
        mode: 'broadcast',
        subject,
        recipientCount: result.total,
        sentCount: result.sent,
        failedCount: result.failed,
      });

      return NextResponse.json(
        { ok: true, mode: 'broadcast', ...result },
        { headers: access.headers }
      );
    }

    // Default: single email
    if (!to || !EMAIL_RE.test(to)) {
      return NextResponse.json(
        { error: 'Geçerli bir alıcı e-posta adresi (to) girin.' },
        { status: 400, headers: access.headers }
      );
    }

    const built = rawHtml
      ? { subject, html: rawHtml, text: textBody || undefined }
      : buildCustomNewsletterEmail({
          subject,
          heading: heading || subject,
          body: textBody,
          badgeText: badgeText || 'KinderESL',
          ctaLabel: ctaLabel || undefined,
          ctaUrl: ctaUrl || undefined,
        });

    const result = await sendCustomEmail({
      to,
      subject: built.subject,
      html: built.html,
      text: built.text,
    });

    if (!result.sent) {
      return NextResponse.json(
        { error: result.error || 'Mail gönderilemedi.' },
        { status: 502, headers: access.headers }
      );
    }

    if (isDatabaseConfigured()) {
      await dbRecordEmailCampaign({
        mode: 'single',
        subject: `${subject} → ${to}`,
        recipientCount: 1,
        sentCount: 1,
        failedCount: 0,
      }).catch(() => {});
    }

    return NextResponse.json(
      { ok: true, mode: 'single', sent: 1, failed: 0, id: result.id },
      { headers: access.headers }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Mail gönderimi başarısız.' },
      { status: 500, headers: access.headers }
    );
  }
}
