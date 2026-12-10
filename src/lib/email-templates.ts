import { GAME_COUNT } from '@/data/games';
import { TOOL_COUNT } from '@/data/tools';
import { LISTEN_WORD_COUNT } from '@/lib/audio';

export interface WelcomeEmailContent {
  subject: string;
  html: string;
  text: string;
}

/**
 * Builds the illustrated HTML + plain-text welcome email for new KinderESL subscribers.
 */
export function buildWelcomeEmail(options?: { unsubscribeUrl?: string }): WelcomeEmailContent {
  const subject = 'Welcome to KinderESL!';
  const unsubscribeUrl = options?.unsubscribeUrl;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
  <style>
    body, table, td { box-sizing: border-box; overflow-wrap: break-word; word-wrap: break-word; }
    img { max-width: 100%; height: auto; }
    table { border-collapse: collapse; }
    @media only screen and (max-width: 560px) {
      .email-wrap-td { padding: 12px 10px !important; }
      .email-card { width: 100% !important; max-width: 100% !important; table-layout: fixed !important; }
      .email-pad { padding-left: 16px !important; padding-right: 16px !important; }
      .stack-col { display: block !important; width: 100% !important; box-sizing: border-box !important; }
      .stack-spacer { display: block !important; width: 100% !important; height: 12px !important; }
      .hero-mascot { width: 52px !important; height: 52px !important; }
      .hero-mascot-td { width: 64px !important; }
      .hero-title { font-size: 20px !important; }
    }
  </style>
</head>
<body style="margin:0; padding:0; background-color:#FAF8F3; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-wrap" style="width:100%; table-layout:fixed; box-sizing:border-box; background-color:#FAF8F3;">
    <tr>
      <td align="center" class="email-wrap-td" style="width:100%; padding:28px 12px;">
        <div style="max-width:600px; width:100%; margin:0 auto;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-card" style="max-width:600px; width:100%; table-layout:fixed; background-color:#ffffff; border:1px solid #d0e3e3; border-radius:20px; overflow:hidden; box-shadow:0 12px 30px rgba(15,23,42,0.06);">
          
          <!-- Header -->
          <tr>
            <td class="email-pad" style="background:linear-gradient(135deg, #2E6B6B 0%, #225151 100%); background-color:#2E6B6B; padding:26px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%; table-layout:fixed;">
                <tr>
                  <td style="vertical-align:middle;">
                    <span style="display:inline-block; background-color:#F2B544; color:#0f172a; font-size:11px; font-weight:800; letter-spacing:0.06em; text-transform:uppercase; padding:5px 12px; border-radius:999px;">
                      Free ESL &amp; Pre-K Resources
                    </span>
                    <h1 class="hero-title" style="margin:12px 0 4px; font-size:24px; line-height:1.25; font-weight:800; color:#ffffff;">
                      Welcome to KinderESL!
                    </h1>
                    <p style="margin:0; font-size:14px; line-height:1.5; color:#d7ecec;">
                      100% free printables, PDF makers &amp; ad-free smartboard games.
                    </p>
                  </td>
                  <td width="82" align="right" class="hero-mascot-td" style="vertical-align:middle;">
                    <img class="hero-mascot" src="https://cdn.kinderesl.com/clipart-color/farm/cow.png" alt="KinderESL Mascot" width="74" height="74" style="display:block; width:74px; height:74px; object-fit:contain; background:#ffffff; border-radius:16px; padding:6px;" />
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td class="email-pad" style="padding:26px 28px 16px; font-size:15px; line-height:1.65; color:#334155;">
              <p style="margin:0 0 12px;">Hi there,</p>
              <p style="margin:0 0 12px;">
                Thank you so much for joining <strong>KinderESL</strong>! Everything on the site is <strong>always free</strong> with zero sign-ups or paywalls, built to save preschool, kindergarten, and ESL teachers prep time every week.
              </p>
              <p style="margin:0;">
                In the coming days, you&rsquo;ll start receiving your <strong>weekly printable packs</strong>. Our education team is busy putting together fresh, classroom-ready activities for you!
              </p>
            </td>
          </tr>

          <!-- Featured Visual Card: Smartboard Games -->
          <tr>
            <td class="email-pad" style="padding:8px 28px 18px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%; table-layout:fixed; background-color:#0f172a; border-radius:16px; overflow:hidden;">
                <tr>
                  <td>
                    <a href="https://kinderesl.com/games" style="display:block; text-decoration:none;">
                      <img src="https://cdn.kinderesl.com/games/cvc-sound-boxes/assets/cover.png" alt="KinderESL Smartboard Games" style="display:block; width:100%; max-width:100%; height:auto; border:0;" />
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 20px; color:#ffffff;">
                    <span style="display:inline-block; background-color:rgba(242,181,68,0.18); color:#F2B544; border:1px solid rgba(242,181,68,0.4); font-size:10px; font-weight:800; letter-spacing:0.06em; text-transform:uppercase; padding:3px 10px; border-radius:999px;">
                      Classroom Favorite · Zero Ads
                    </span>
                    <h2 style="margin:8px 0 6px; font-size:18px; line-height:1.3; font-weight:800; color:#ffffff;">
                      ${GAME_COUNT} Ad-Free Smartboard Games
                    </h2>
                    <p style="margin:0 0 14px; font-size:13px; line-height:1.55; color:#cbd5e1;">
                      Play Team Race, CVC Sound Boxes, I Spy Hunt, Memory Match, Mystery Grid &amp; Bingo Caller. Save your class roster once in <strong>My Classes</strong> to auto-split teams!
                    </p>
                    <a href="https://kinderesl.com/games" style="display:inline-block; background-color:#F2B544; color:#0f172a; font-size:13px; font-weight:800; text-decoration:none; padding:10px 18px; border-radius:10px;">
                      Play Smartboard Games &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 2-Column Tool & Audio Cards (stacks to 1 column on mobile) -->
          <tr>
            <td class="email-pad" style="padding:0 28px 18px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%; table-layout:fixed;">
                <tr>
                  <td width="48%" valign="top" class="stack-col" style="background-color:#F0F7F7; border:1px solid #cde0e0; border-radius:14px; padding:16px;">
                    <img src="https://cdn.kinderesl.com/clipart-color/animals/ladybug.png" alt="PDF Makers" width="44" height="44" style="display:block; width:44px; height:44px; object-fit:contain; margin-bottom:10px;" />
                    <h3 style="margin:0 0 6px; font-size:14px; font-weight:800; color:#0f172a;">
                      ${TOOL_COUNT} Custom PDF Makers
                    </h3>
                    <p style="margin:0 0 12px; font-size:12px; line-height:1.5; color:#475569;">
                      Create Name Tracing, Sound Boxes, Mini-Books &amp; Picture Bingo in US Letter or A4.
                    </p>
                    <a href="https://kinderesl.com/tools" style="font-size:12px; font-weight:800; color:#2E6B6B; text-decoration:none;">
                      Open PDF Makers &rarr;
                    </a>
                  </td>
                  <td width="4%" class="stack-spacer">&nbsp;</td>
                  <td width="48%" valign="top" class="stack-col" style="background-color:#FFFBEB; border:1px solid #fde68a; border-radius:14px; padding:16px;">
                    <img src="https://cdn.kinderesl.com/clipart-color/routines/listen.png" alt="Sound Library" width="44" height="44" style="display:block; width:44px; height:44px; object-fit:contain; margin-bottom:10px;" />
                    <h3 style="margin:0 0 6px; font-size:14px; font-weight:800; color:#0f172a;">
                      Picture Sound Library
                    </h3>
                    <p style="margin:0 0 12px; font-size:12px; line-height:1.5; color:#475569;">
                      ${LISTEN_WORD_COUNT} tap-to-hear native English word cards with 0.75&times; slow ESL mode &amp; QR links.
                    </p>
                    <a href="https://kinderesl.com/listen" style="font-size:12px; font-weight:800; color:#2E6B6B; text-decoration:none;">
                      Listen Now &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Personal Question Box -->
          <tr>
            <td class="email-pad" style="padding:0 28px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%; table-layout:fixed; background-color:#F8FAFC; border:1px solid #e2e8f0; border-left:4px solid #2E6B6B; border-radius:12px;">
                <tr>
                  <td style="padding:14px 16px; font-size:13px; line-height:1.55; color:#334155;">
                    <strong style="color:#0f172a;">Quick question:</strong> What age group or topic are you teaching right now? Simply hit <strong>Reply</strong> to this email if you ever want a specific printable or theme. I read every message!
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td class="email-pad" style="padding:0 28px 24px; font-size:14px; line-height:1.6; color:#334155;">
              <p style="margin:0;">
                Warmly,<br />
                <strong style="color:#0f172a;">KinderESL Team</strong><br />
                <a href="https://kinderesl.com" style="color:#2E6B6B; text-decoration:none; font-weight:700;">kinderesl.com</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-pad" style="background-color:#f1f5f9; padding:14px 28px; font-size:11px; line-height:1.5; color:#64748b; text-align:center;">
              You received this welcome note because you subscribed at kinderesl.com.<br />
              ${
                unsubscribeUrl
                  ? `Need a break? <a href="${unsubscribeUrl}" style="color:#2E6B6B; text-decoration:underline;">Unsubscribe with one click</a>.`
                  : 'Need a break? Reply &ldquo;unsubscribe&rdquo; anytime to opt out.'
              }
            </td>
          </tr>

        </table>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    'Welcome to KinderESL!',
    '',
    'Thank you so much for joining KinderESL! Everything on the site is 100% free with zero sign-ups or paywalls, built to save preschool, kindergarten, and ESL teachers prep time.',
    '',
    "In the coming days, you'll start receiving your weekly printable packs. Our education team is busy putting together fresh, classroom-ready activities for you!",
    '',
    'Favorites to try in class this week:',
    `- ${GAME_COUNT} Ad-Free Smartboard Games: https://kinderesl.com/games`,
    `- ${TOOL_COUNT} Custom PDF Makers (US Letter & A4): https://kinderesl.com/tools`,
    `- Picture Sound Library (${LISTEN_WORD_COUNT} words, 0.75x slow ESL mode): https://kinderesl.com/listen`,
    '',
    'Quick question: What age group or topic are you teaching right now? Simply reply to this email if you ever want a specific printable or theme. I read every message!',
    '',
    'Warmly,',
    'KinderESL Team',
    'https://kinderesl.com',
    '',
    unsubscribeUrl
      ? `Unsubscribe anytime: ${unsubscribeUrl}`
      : '(Reply "unsubscribe" anytime to opt out.)',
  ].join('\n');

  return { subject, html, text };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildCustomNewsletterEmail(input: {
  subject: string;
  heading?: string;
  body: string;
  badgeText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  imageUrl?: string | null;
  secondaryNote?: string | null;
  unsubscribeUrl?: string;
}): WelcomeEmailContent {
  const subject = input.subject.trim() || 'KinderESL Update';
  const heading = (input.heading || input.subject).trim();
  const badgeText = (input.badgeText || 'KinderESL').trim();
  const paragraphs = input.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const bodyHtml = paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 14px; font-size:15px; line-height:1.65; color:#334155;">${escapeHtml(p).replace(/\n/g, '<br />')}</p>`
    )
    .join('');

  const imageHtml = input.imageUrl
    ? `<div style="margin:0 0 18px; border-radius:14px; overflow:hidden; border:1px solid #d0e3e3;"><img src="${escapeHtml(input.imageUrl)}" alt="${escapeHtml(heading)}" style="display:block; width:100%; height:auto;" /></div>`
    : '';

  const ctaHtml =
    input.ctaLabel && input.ctaUrl
      ? `<div style="margin:20px 0 16px;"><a href="${escapeHtml(input.ctaUrl)}" style="display:inline-block; background-color:#F2B544; color:#0f172a; font-size:15px; font-weight:800; text-decoration:none; padding:13px 24px; border-radius:12px;">${escapeHtml(input.ctaLabel)} &rarr;</a></div>`
      : '';

  const noteHtml = input.secondaryNote
    ? `<p style="margin:12px 0 0; font-size:13px; line-height:1.55; color:#64748b; background:#F0F7F7; border:1px solid #d0e3e3; border-radius:10px; padding:10px 14px;">${escapeHtml(input.secondaryNote)}</p>`
    : '';

  const unsubHtml = input.unsubscribeUrl
    ? `<p style="margin:10px 0 0; font-size:12px; color:#94a3b8;">Don't want weekly packs? <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#2E6B6B; text-decoration:underline;">Unsubscribe with one click</a>.</p>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
  <style>
    body, table, td { box-sizing: border-box; overflow-wrap: break-word; word-wrap: break-word; }
    img { max-width: 100%; height: auto; }
    table { border-collapse: collapse; }
  </style>
</head>
<body style="margin:0; padding:0; background-color:#FAF8F3; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%; background-color:#FAF8F3;">
    <tr>
      <td align="center" style="padding:28px 12px;">
        <div style="max-width:600px; width:100%; margin:0 auto;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px; width:100%; background-color:#ffffff; border:1px solid #d0e3e3; border-radius:20px; overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg, #2E6B6B 0%, #225151 100%); background-color:#2E6B6B; padding:24px 28px;">
                <span style="display:inline-block; background-color:#F2B544; color:#0f172a; font-size:11px; font-weight:800; letter-spacing:0.6px; text-transform:uppercase; padding:4px 10px; border-radius:999px; margin-bottom:10px;">
                  ${escapeHtml(badgeText)}
                </span>
                <h1 style="margin:0; font-size:22px; line-height:1.3; font-weight:800; color:#ffffff;">
                  ${escapeHtml(heading)}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 28px;">
                ${imageHtml}
                ${bodyHtml}
                ${ctaHtml}
                ${noteHtml}
                <div style="margin-top:24px; padding-top:18px; border-top:1px solid #e2e8f0;">
                  <p style="margin:0; font-size:13px; color:#475569;">
                    Warmly,<br />
                    <strong style="color:#0f172a;">KinderESL Team</strong> · <a href="https://kinderesl.com" style="color:#2E6B6B; text-decoration:none;">kinderesl.com</a>
                  </p>
                  ${unsubHtml}
                </div>
              </td>
            </tr>
          </table>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    heading,
    '',
    ...paragraphs,
    ...(input.ctaLabel && input.ctaUrl ? ['', `${input.ctaLabel}: ${input.ctaUrl}`] : []),
    ...(input.secondaryNote ? ['', input.secondaryNote] : []),
    '',
    'Warmly,',
    'KinderESL Team',
    'https://kinderesl.com',
    ...(input.unsubscribeUrl ? ['', `Unsubscribe anytime: ${input.unsubscribeUrl}`] : []),
  ].join('\n');

  return { subject, html, text };
}

export function buildSundayPackEmail(
  pack: {
    slug: string;
    title: string;
    subtitle?: string | null;
    description: string;
    intro?: string | null;
    theme?: string | null;
    pdfUrl: string;
    coverImageUrl?: string | null;
    items?: Array<{ title: string; description?: string }>;
    pages?: number;
    ages?: string;
  },
  unsubscribeUrl?: string
): WelcomeEmailContent {
  const subject = `Sunday Pack: ${pack.title} (Free Printable PDF)`;
  const detailUrl = `https://kinderesl.com/sunday-packs/${encodeURIComponent(pack.slug)}?utm_source=newsletter&utm_medium=email&utm_campaign=${encodeURIComponent(pack.slug)}`;

  const itemsList =
    pack.items && pack.items.length > 0
      ? `Inside this week's pack:\n${pack.items
          .map((item, idx) =>
            item.description
              ? `${idx + 1}. ${item.title} — ${item.description}`
              : `${idx + 1}. ${item.title}`
          )
          .join('\n')}`
      : '';

  const bodyLines = [
    pack.subtitle || '',
    pack.intro || pack.description,
    itemsList,
    `Total: ${pack.pages || 1} printable ${(pack.pages || 1) === 1 ? 'page' : 'pages'} (${pack.ages || 'Ages 3–6'}), ready for US Letter or A4 printing.`,
  ]
    .filter(Boolean)
    .join('\n\n');

  return buildCustomNewsletterEmail({
    subject,
    heading: pack.title,
    badgeText: pack.theme ? `Sunday Pack · ${pack.theme}` : 'Weekly Sunday Pack',
    body: bodyLines,
    imageUrl: pack.coverImageUrl,
    ctaLabel: 'Open Sunday Pack & Download PDFs',
    ctaUrl: detailUrl,
    secondaryNote:
      'Subscribers get early access every Sunday! Available in US Letter and A4. This pack also unlocks publicly on kinderesl.com/sunday-packs on Monday.',
    unsubscribeUrl,
  });
}
