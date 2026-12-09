import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import rawWorksheets from '../src/data/worksheets.json';
import { dbListWorksheets, isDatabaseConfigured } from '../src/lib/db';
import { subjects } from '../src/data/subjects';
import { activitiesData } from '../src/data/activities';
import { topics } from '../src/data/topics';
import { ageBandsData } from '../src/data/ages';
import { TOOL_REGISTRY } from '../src/data/tools';
import { PORTAL_GAMES } from '../src/data/games';
import { LISTEN_THEME_PACKS, LISTEN_WORD_COUNT } from '../src/lib/audio';
import type { Worksheet } from '../src/types/worksheet';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config();

export type SearchItemKind = 'worksheet' | 'category' | 'tool' | 'game' | 'listen';

export interface SearchIndexItem {
  id: string;
  kind: SearchItemKind;
  href: string;
  title: string;
  slug: string;
  category: string;
  tags: string[];
  description: string;
  skillsThemes: string[];
  badge?: string;
  previewImage?: string;
}

const fallbackWorksheets = rawWorksheets as Worksheet[];

async function loadPublishedWorksheets(): Promise<Worksheet[]> {
  if (!isDatabaseConfigured()) {
    return fallbackWorksheets;
  }
  try {
    const dbRows = await dbListWorksheets();
    if (dbRows.length > 0) {
      return dbRows;
    }
  } catch (err) {
    console.warn('Could not load DB worksheets for search index, falling back to worksheets.json:', err);
  }
  return fallbackWorksheets;
}

function dedupeStrings(arr: Array<string | undefined | null>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of arr) {
    const clean = (item || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

async function buildSearchIndex(): Promise<SearchIndexItem[]> {
  const worksheets = await loadPublishedWorksheets();
  const items: SearchIndexItem[] = [];

  // 1. Worksheets
  for (const ws of worksheets) {
    items.push({
      id: `ws:${ws.slug}`,
      kind: 'worksheet',
      href: `/worksheets/${ws.slug}`,
      title: ws.title,
      slug: ws.slug,
      category: ws.categoryName || ws.subjectName || ws.subject,
      tags: dedupeStrings([
        ...(ws.keywords ?? []),
        ...(ws.vocabulary ?? []),
        ...(ws.activityTypes ?? []),
        ws.ages,
      ]),
      description: ws.description,
      skillsThemes: dedupeStrings([
        ws.skill,
        ws.subject,
        ws.subjectName,
        ...(ws.activityTypes ?? []),
        ...(ws.ageBands ?? []),
      ]),
      badge: `${ws.pages} ${ws.pages === 1 ? 'Page' : 'Pages'} · ${ws.ages}`,
      previewImage: ws.previewImages?.[0],
    });
  }

  // 2. Categories: Subjects, Activities, Topics, Ages
  for (const sub of subjects) {
    items.push({
      id: `cat:subject:${sub.slug}`,
      kind: 'category',
      href: `/worksheets/${sub.slug}`,
      title: sub.title,
      slug: sub.slug,
      category: 'Subject Hub',
      tags: dedupeStrings([sub.shortTitle, sub.slug, sub.targetAges, 'subject', 'worksheets']),
      description: sub.description,
      skillsThemes: dedupeStrings([sub.slug, sub.shortTitle, 'letters', 'phonics', 'numbers', 'vocabulary']),
      badge: sub.targetAges,
    });
  }

  for (const act of activitiesData) {
    items.push({
      id: `cat:activity:${act.slug}`,
      kind: 'category',
      href: `/activities/${act.slug}`,
      title: act.title,
      slug: act.slug,
      category: 'Activity Hub',
      tags: dedupeStrings([
        act.shortTitle,
        act.slug,
        'activity',
        'printable',
        act.slug === 'dot-to-dot' ? 'dot to dot connect the dots connecting dots dots' : '',
      ]),
      description: act.description,
      skillsThemes: dedupeStrings([
        act.slug,
        act.shortTitle,
        ...(act.skillsFocus ?? []),
        act.slug === 'dot-to-dot' ? 'dots 1-10 1-20 numbers' : '',
      ]),
      badge: act.shortTitle,
    });
  }

  for (const topic of topics) {
    items.push({
      id: `cat:topic:${topic.slug}`,
      kind: 'category',
      href: `/topics/${topic.slug}`,
      title: `${topic.title} Worksheets`,
      slug: topic.slug,
      category: 'Topic Theme',
      tags: dedupeStrings([
        topic.title,
        topic.slug,
        'theme',
        topic.slug === 'winter' ? 'christmas holiday snow snowman' : '',
        topic.slug === 'farm-animals' ? 'pets animals farm' : '',
      ]),
      description: topic.description,
      skillsThemes: dedupeStrings([topic.slug, topic.title]),
      badge: 'Topic',
    });
  }

  for (const age of ageBandsData) {
    items.push({
      id: `cat:age:${age.slug}`,
      kind: 'category',
      href: `/ages/${age.slug}`,
      title: age.title,
      slug: age.slug,
      category: 'Age Group',
      tags: dedupeStrings([age.shortTitle, age.slug, 'age', 'preschool', 'kindergarten']),
      description: age.description,
      skillsThemes: dedupeStrings([age.slug, age.shortTitle]),
      badge: age.shortTitle,
    });
  }

  // 3. Tools (/tools/*)
  for (const tool of Object.values(TOOL_REGISTRY)) {
    items.push({
      id: `tool:${tool.slug}`,
      kind: 'tool',
      href: tool.path,
      title: tool.ogTitle || tool.seoTitle,
      slug: tool.slug,
      category: 'Free Teacher Tool',
      tags: dedupeStrings([
        tool.seoTitle,
        tool.slug.replace(/-/g, ' '),
        ...(tool.ogBadges ?? []),
        'generator',
        'maker',
        'tool',
      ]),
      description: tool.description,
      skillsThemes: dedupeStrings([
        tool.slug.replace(/-/g, ' '),
        tool.ogSubtitle,
        tool.slug.includes('tracing') || tool.slug.includes('handwriting') ? 'tracing writing letters' : '',
        tool.slug.includes('dot') ? 'dots dot marker connecting dots' : '',
        tool.slug.includes('sound-boxes') ? 'cvc phonics blending' : '',
      ]),
      badge: tool.ogSubtitle || 'Free Tool',
    });
  }

  // 4. Smartboard Games (/games & /games/*)
  items.push({
    id: 'game:hub',
    kind: 'game',
    href: '/games',
    title: 'Smartboard Classroom Games',
    slug: 'games',
    category: 'Interactive Games',
    tags: ['smartboard', 'classroom games', 'interactive', 'activities', 'team race', 'quiz', 'wheel'],
    description:
      'Ad-free interactive smartboard games for preschool, kindergarten, and ESL classrooms including Team Race, Treasure Chest, Magic Spotlight, Circle Time Wheel, Odd One Out, CVC Sound Boxes, Memory Match, I Spy, and Bingo.',
    skillsThemes: ['games', 'interactive', 'vocabulary', 'phonics', 'christmas', 'winter', 'animals', 'weather'],
    badge: `${PORTAL_GAMES.length} Free Games`,
  });

  for (const game of PORTAL_GAMES) {
    const slug = game.href.replace(/^\/games\//, '');
    items.push({
      id: `game:${slug}`,
      kind: 'game',
      href: game.href,
      title: game.title,
      slug,
      category: 'Smartboard Game',
      tags: dedupeStrings([game.badge, game.subtitle, slug.replace(/-/g, ' '), 'game', 'interactive', 'smartboard']),
      description: game.desc,
      skillsThemes: dedupeStrings([
        slug.replace(/-/g, ' '),
        game.badge,
        game.subtitle,
        slug === 'odd-one-out' ? 'winter christmas summer farm animals sorting' : '',
        slug === 'cvc-sound-boxes' ? 'cvc words phonics blending letters' : '',
        slug === 'i-spy-hunt' ? 'finding hidden pictures animals food' : '',
      ]),
      badge: game.badge,
      previewImage: game.thumb,
    });
  }

  // 5. Listen & Audio Sound Library (/listen & /listen/*)
  items.push({
    id: 'listen:hub',
    kind: 'listen',
    href: '/listen',
    title: `ESL Picture Sound Library (${LISTEN_WORD_COUNT} Words)`,
    slug: 'listen',
    category: 'Audio Sound Board',
    tags: ['listen', 'audio', 'sound', 'pronunciation', 'talking flashcards', 'qr', 'listening'],
    description: `Browse ${LISTEN_WORD_COUNT} free talking picture flashcards with clear English pronunciation, 0.75x slow ESL mode, and Listen & Find games.`,
    skillsThemes: ['listening', 'speaking', 'vocabulary', 'phonics', 'cvc', 'animals', 'pets', 'winter'],
    badge: `${LISTEN_WORD_COUNT} Words`,
  });

  for (const pack of LISTEN_THEME_PACKS) {
    items.push({
      id: `listen:${pack.slug}`,
      kind: 'listen',
      href: `/listen/${pack.slug}`,
      title: `${pack.title} — Talking Sound Board`,
      slug: pack.slug,
      category: 'Audio Pack',
      tags: dedupeStrings([
        pack.title,
        pack.slug,
        ...(pack.clipartIds ?? []),
        'listen',
        'audio',
        'sound',
        pack.slug === 'animals' ? 'pets dog cat' : '',
        pack.slug === 'winter' ? 'christmas holiday snow' : '',
        pack.slug === 'cvc' ? 'cvc words phonics' : '',
      ]),
      description: pack.subtitle,
      skillsThemes: dedupeStrings([pack.slug, pack.title, 'listening', 'pronunciation']),
      badge: 'Audio Pack',
    });
  }

  return items;
}

buildSearchIndex()
  .then((indexItems) => {
    const outPath = path.resolve(process.cwd(), 'src/data/search-index.json');
    fs.writeFileSync(outPath, JSON.stringify(indexItems, null, 2) + '\n', 'utf8');
    console.log(`Generated ${indexItems.length} search index items -> ${outPath}`);
  })
  .catch((err) => {
    console.error('Failed to generate search index:', err);
    process.exit(1);
  });
