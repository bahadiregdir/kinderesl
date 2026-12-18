import { NextResponse, connection } from 'next/server';
import { getSiteUrl } from '@/config/site';
import { months } from '@/data/months';
import { topics } from '@/data/topics';
import {
  dbListDueLessonPlans,
  dbListDueMiniBooks,
  dbListDueSongs,
  dbListDueThemePacks,
  dbListDueWorksheets,
  dbPublishLessonPlanIfDue,
  dbPublishMiniBookIfDue,
  dbPublishSongIfDue,
  dbPublishThemePackIfDue,
  dbPublishWorksheetIfDue,
  isDatabaseConfigured,
} from '@/lib/db';
import { sendCustomEmail } from '@/lib/email';
import { submitIndexNowUrls } from '@/lib/indexnow';
import {
  revalidateCatalog,
  revalidateLessonPlans,
  revalidateMiniBooks,
  revalidateSongs,
  revalidateThemePacks,
} from '@/lib/revalidation';

const ALERT_EMAIL = 'hello@kinderesl.com';

async function sendAlertEmail(subject: string, details: string): Promise<void> {
  try {
    await sendCustomEmail({
      to: ALERT_EMAIL,
      subject: `[KinderESL Cron Alert] ${subject}`,
      html: `<p><strong>Worksheet Publish Cron Alert</strong></p><pre style="white-space:pre-wrap;font-family:monospace;">${details
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')}</pre>`,
      text: details,
    });
  } catch (alertErr) {
    console.error('[cron/worksheet-publish] Failed to send alert email:', alertErr);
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
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const dryRun = searchParams.get('dryRun') === '1';

  try {
    const [dueRows, dueSongs, dueMiniBooks, dueLessonPlans, dueThemePacks] = await Promise.all([
      dbListDueWorksheets(),
      dbListDueSongs(),
      dbListDueMiniBooks(),
      dbListDueLessonPlans(),
      dbListDueThemePacks(),
    ]);

    if (dryRun) {
      return NextResponse.json({
        ok: true,
        dryRun: true,
        due: dueRows.map((r) => r.slug),
        dueSongs: dueSongs.map((s) => s.slug),
        dueMiniBooks: dueMiniBooks.map((m) => m.slug),
        dueLessonPlans: dueLessonPlans.map((lp) => lp.slug),
        dueThemePacks: dueThemePacks.map((tp) => tp.slug),
        published: [],
        publishedSongs: [],
        publishedMiniBooks: [],
        publishedLessonPlans: [],
        publishedThemePacks: [],
      });
    }

    const publishedSlugs: string[] = [];
    const publishedSongSlugs: string[] = [];
    const publishedMiniBookSlugs: string[] = [];
    const publishedLessonPlanSlugs: string[] = [];
    const publishedThemePackSlugs: string[] = [];
    const siteUrl = getSiteUrl();
    const indexUrls = new Set<string>();

    for (const row of dueRows) {
      const ws = await dbPublishWorksheetIfDue(row.slug);
      if (!ws) continue;

      publishedSlugs.push(ws.slug);
      revalidateCatalog(ws.slug, {
        subject: ws.subject,
        topics: ws.topics,
      });

      if (ws.published !== false) {
        indexUrls.add(`${siteUrl}/worksheets/${ws.slug}`);
        indexUrls.add(`${siteUrl}/worksheets`);
        indexUrls.add(`${siteUrl}/worksheets/${ws.subject}`);

        for (const t of ws.topics || []) {
          if (t) indexUrls.add(`${siteUrl}/topics/${t}`);
        }

        const matchedMonths = new Set<number>(ws.months || []);
        for (const topicSlug of ws.topics || []) {
          const topicMeta = topics.find((t) => t.slug === topicSlug);
          if (topicMeta) {
            for (const m of topicMeta.curriculumMonths) matchedMonths.add(m);
          }
        }
        for (const mNum of matchedMonths) {
          const mMeta = months.find((m) => m.monthNumber === mNum);
          if (mMeta) indexUrls.add(`${siteUrl}/preschool-themes/${mMeta.slug}`);
        }
      }
    }

    for (const row of dueSongs) {
      const song = await dbPublishSongIfDue(row.slug);
      if (!song) continue;
      publishedSongSlugs.push(song.slug);
      revalidateSongs(song.slug);
      indexUrls.add(`${siteUrl}/songs/${song.slug}`);
      indexUrls.add(`${siteUrl}/songs`);
    }

    for (const row of dueMiniBooks) {
      const mb = await dbPublishMiniBookIfDue(row.slug);
      if (!mb) continue;
      publishedMiniBookSlugs.push(mb.slug);
      revalidateMiniBooks(mb.slug, mb.relatedSongSlug);
      indexUrls.add(`${siteUrl}/mini-books/${mb.slug}`);
      indexUrls.add(`${siteUrl}/mini-books`);
    }

    for (const row of dueLessonPlans) {
      const lp = await dbPublishLessonPlanIfDue(row.slug);
      if (!lp) continue;
      publishedLessonPlanSlugs.push(lp.slug);
      revalidateLessonPlans(lp.slug, {
        songSlug: lp.relatedSongSlug,
        miniBookSlug: lp.relatedMiniBookSlug,
      });
      indexUrls.add(`${siteUrl}/lesson-plans/${lp.slug}`);
      indexUrls.add(`${siteUrl}/lesson-plans`);
    }

    for (const row of dueThemePacks) {
      const tp = await dbPublishThemePackIfDue(row.slug);
      if (!tp) continue;
      publishedThemePackSlugs.push(tp.slug);
      revalidateThemePacks(tp.slug);
      indexUrls.add(`${siteUrl}/theme-packs/${tp.slug}`);
      indexUrls.add(`${siteUrl}/theme-packs`);
    }

    let indexNow: unknown = null;
    if (indexUrls.size > 0) {
      indexNow = await submitIndexNowUrls(Array.from(indexUrls));
    }

    return NextResponse.json(
      {
        ok: true,
        published: publishedSlugs,
        publishedSongs: publishedSongSlugs,
        publishedMiniBooks: publishedMiniBookSlugs,
        publishedLessonPlans: publishedLessonPlanSlugs,
        publishedThemePacks: publishedThemePackSlugs,
        indexNow,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Worksheet publish cron error';
    console.error('[cron/worksheet-publish]', err);
    await sendAlertEmail('Worksheet Publish Cron Failed', `${msg}\n\n${String(err)}`);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
