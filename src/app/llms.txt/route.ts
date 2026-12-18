import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { getSiteUrl, siteConfig } from '@/config/site';
import { subjects } from '@/data/subjects';
import { guides } from '@/data/guides';
import { fetchAllWorksheets } from '@/lib/worksheets-store';
import { fetchPublishedLessonPlans } from '@/lib/lesson-plans-store';
import { fetchPublishedThemePacks } from '@/lib/theme-packs-store';
import { LISTEN_THEME_PACKS, LISTEN_WORD_COUNT } from '@/lib/audio';
import { TOOL_COUNT, TOOL_REGISTRY } from '@/data/tools';

export async function GET() {
  await connection();

  const baseUrl = getSiteUrl();
  const [allWorksheets, publishedLessonPlans, publishedThemePacks] = await Promise.all([
    fetchAllWorksheets(),
    fetchPublishedLessonPlans(),
    fetchPublishedThemePacks(),
  ]);
  const totalPrintables = allWorksheets.length;
  const totalPages = allWorksheets.reduce((sum, w) => sum + (w.pages || 1), 0);

  const lines: string[] = [
    `# ${siteConfig.name}: Free Printable Educational Resources for Preschool & Kindergarten Teachers`,
    '',
    `> [${siteConfig.name}](${baseUrl}) is a collection of free printable PDF worksheets, phonics packs, flashcard sets, thematic early learning activities, and instructional guides designed for early childhood educators, preschool teachers, kindergarten instructors, and homeschooling parents across the United States, Canada, the United Kingdom, and internationally.`,
    '',
    '## Pedagogical Philosophy & Positioning',
    'KinderESL is an instructional and curricular resource platform for adults—teachers, educators, curriculum coordinators, and parents. The content emphasizes phonemic awareness, fine-motor pencil control, one-to-one number correspondence, visual discrimination, and foundational English language acquisition (ESL/ELL).',
    '',
    `- Primary Domain: [KinderESL.com](${baseUrl})`,
    '- Editorial Focus: Early Childhood ESL and Kindergarten Educational Printables',
    '- Access: 100% Free downloadable high-resolution US Letter & A4 PDF printables for non-commercial classroom and home use.',
    '',
    '## Core Learning Subjects',
    `- [Alphabet & Letters](${baseUrl}/worksheets/alphabet): Letter tracing, Letter of the Week curriculum, starting dot stroke guides, uppercase and lowercase handwriting formation.`,
    `- [Phonics & Sounds](${baseUrl}/worksheets/phonics): Phonemic awareness, beginning sounds, clip cards, and early decoding printables.`,
    `- [Numbers & Counting](${baseUrl}/worksheets/numbers-counting): Number recognition, counting 1 to 10, one-to-one correspondence, ten frames, numeral tracing.`,
    `- [Shapes & Colors](${baseUrl}/worksheets/shapes-colors): Geometric shape tracing, color flashcards, and pre-writing motor control.`,
    `- [ESL Vocabulary](${baseUrl}/worksheets/vocabulary): Thematic English word cards, circle-time charts, classroom commands, and animal sound packs.`,
    `- [Thinking Skills](${baseUrl}/worksheets/thinking-skills): Visual discrimination, odd-one-out categorizing, seasonal sorting, and fine-motor scissor skills.`,
    '',
    `## Full Printable Library (${totalPrintables} Printables · ${totalPages} Pages)`,
    '',
  ];

  for (const subject of subjects) {
    const items = allWorksheets.filter((w) => w.subject === subject.slug);
    if (items.length === 0) continue;

    lines.push(`### ${subject.title}`);
    for (const ws of items) {
      const pageCount = ws.pages || 1;
      const pageLabel = `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}`;
      const summary = (ws.description || ws.quickSummary || '').replace(/\s+/g, ' ').trim();
      lines.push(
        `- [${ws.title}](${baseUrl}/worksheets/${ws.slug}) (${pageLabel}, ${ws.ages}): ${summary}`
      );
    }
    lines.push('');
  }

  lines.push(`## Free Interactive Educator Tools (${TOOL_COUNT} Tools)`);
  lines.push(
    `- [Free Printable Teacher Tools Hub](${baseUrl}/tools): Overview of all browser-private preschool and ESL PDF generators.`
  );
  for (const tool of Object.values(TOOL_REGISTRY)) {
    lines.push(`- [${tool.seoTitle}](${baseUrl}${tool.path}): ${tool.description}`);
  }
  lines.push('');

  lines.push(`## Free Picture Sound Library (${LISTEN_WORD_COUNT} Talking Words)`);
  lines.push(
    `- [Free Preschool & ESL Picture Sound Library](${baseUrl}/listen): Browse all ${LISTEN_WORD_COUNT} talking picture words across ${LISTEN_THEME_PACKS.length} themes with clear English audio, 0.75x slow ESL playback, Listen & Find quizzes, and printable QR audio links.`
  );
  lines.push('');

  lines.push('## Free Preschool ESL Lesson Plans');
  lines.push(
    `- [Free Preschool ESL Lesson Plans](${baseUrl}/lesson-plans): Ready-to-use 20–30 minute English lesson plans for ages 3–6 with objectives, target vocabulary, sentence frames, and connected worksheets.`
  );
  for (const plan of publishedLessonPlans) {
    lines.push(
      `- [${plan.title}](${baseUrl}/lesson-plans/${plan.slug}) (Ages ${plan.ageRange}, ${plan.durationMinutes} min): ${plan.summary || plan.metaDescription}`
    );
  }
  lines.push('');

  lines.push('## Free Preschool ESL Theme Packs');
  lines.push(
    `- [Free Preschool ESL Theme Packs](${baseUrl}/theme-packs): All-in-one free theme bundles combining lesson plans, printable worksheets, mini books, songs, audio cards, games, and teacher tools.`
  );
  for (const pack of publishedThemePacks) {
    lines.push(
      `- [${pack.title}](${baseUrl}/theme-packs/${pack.slug}) (Ages ${pack.ageRange}, ${pack.durationLabel}): ${pack.summary || pack.metaDescription}`
    );
  }
  lines.push('');

  lines.push('## Educator Teaching Guides');
  for (const guide of guides) {
    lines.push(
      `- [${guide.title}](${baseUrl}/guides/${guide.slug}) (${guide.targetAges}, ${guide.readingTime}): ${guide.description}`
    );
  }
  lines.push('');

  lines.push('## Inquiries & Feedback');
  lines.push(`- Website: [${siteConfig.name}](${baseUrl})`);
  lines.push(`- Educator Catalog: [All Printable Worksheets](${baseUrl}/worksheets)`);
  lines.push(`- Learning Topics: [Preschool Topics & Themes](${baseUrl}/topics)`);
  lines.push(`- Inquiries: [Contact KinderESL](${baseUrl}/contact)`);
  lines.push(
    `- Terms of Use: [Terms of Use](${baseUrl}/terms) (Free for home and classroom non-commercial educational use)`
  );
  lines.push('');

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=900',
    },
  });
}
