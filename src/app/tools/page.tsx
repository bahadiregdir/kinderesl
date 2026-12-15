import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import {
  ToolsCatalogClient,
  type ToolCatalogItem,
} from '@/components/ToolsCatalogClient';
import { getSiteUrl } from '@/config/site';
import { TOOL_COUNT } from '@/data/tools';
import { CLIPART_COUNT, CLIPART_THEME_COUNT } from '@/lib/clipart';
import { LISTEN_WORD_COUNT } from '@/lib/audio';
import {
  DEFAULT_OG_IMAGE,
  buildSeoDescription,
  buildSeoTitle,
} from '@/lib/seo-meta';
import { Sparkles, ArrowRight } from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/tools`;
const pageTitle = buildSeoTitle('Free Printable Teacher Tools & Worksheet Generators');
const pageDescription = buildSeoDescription(
  `${TOOL_COUNT} free browser-private PDF generators for preschool & ESL teachers in Full Color or ink-saver B&W (US Letter & A4): flashcards, bingo, I Spy, tracing, and more.`
);

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: pageUrl },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function ToolsHubPage() {
  const tools: ToolCatalogItem[] = [
    {
      href: '/tools/letter-to-santa-maker',
      badge: 'Holiday Printable · Tracing + Wishes',
      title: 'Letter to Santa & Picture Wish List Maker',
      description:
        'Generate Dear Santa letters with dotted name tracing, preschool picture wish checkboxes, or kindergarten writing lines—individually or for up to 30 students.',
      features: ['Dotted Name Tracing', 'Picture Wish List', 'My Classes Batch'],
      cta: 'Create Santa Letter PDF',
      iconName: 'Gift',
      category: 'holidays-celebrations',
      useCase: 'awards-cards',
      orderIndex: 20,
      featuredRank: 1,
      isNew: true,
      tags: ['christmas', 'santa', 'holiday', 'wish list', 'tracing', 'my classes', 'pre-k', 'kindergarten'],
    },
    {
      href: '/tools/color-by-code-maker',
      badge: 'Holiday & Year-Round · Custom Codes',
      title: 'Color by Sight Word & Number Maker',
      description:
        'Customize 5 sight words, numbers, or letters on crisp vector Christmas Tree, Gift Box, Snowman, Rainbow, and Rocket coloring worksheets.',
      features: ['Custom Sight Words', 'Christmas + All Year', 'Pre-K Color Dots'],
      cta: 'Create Color-by-Code PDF',
      iconName: 'Palette',
      category: 'holidays-celebrations',
      useCase: 'table-centers',
      orderIndex: 21,
      featuredRank: 2,
      isNew: true,
      tags: ['christmas', 'color by number', 'color by sight word', 'coloring', 'winter', 'rainbow', 'rocket'],
    },
    {
      href: '/tools/holiday-cards-maker',
      badge: 'Cards & Tags · 4 or 8 Per Page',
      title: 'Classroom Holiday Cards & Gift Tags Maker',
      description:
        'Print Merry Christmas, Happy Holidays, Thank You, and Birthday classroom cards (4/page) or hole-punched gift tags (8/page) with student names.',
      features: ['4 Cards or 8 Tags', 'My Classes Batch', 'Full Color & B&W'],
      cta: 'Create Cards & Tags PDF',
      iconName: 'Tag',
      category: 'holidays-celebrations',
      useCase: 'awards-cards',
      orderIndex: 22,
      featuredRank: 3,
      isNew: true,
      tags: ['christmas', 'holiday', 'cards', 'gift tags', 'birthday', 'thank you', 'my classes'],
    },
    {
      href: '/tools/name-tracing',
      badge: 'Handwriting · Single & Batch (30)',
      title: 'Custom Name Tracing Worksheet Generator',
      description:
        'Generate ball-and-stick dashed name tracing PDFs for one student or a whole class list of up to 30 names with optional starting dots.',
      features: ['US Letter & A4', 'Landscape & Portrait', 'Title / UPPER / lower'],
      cta: 'Create Name Tracing PDF',
      iconName: 'PenTool',
      category: 'alphabet-writing',
      useCase: 'fine-motor',
      orderIndex: 1,
      featuredRank: 4,
      tags: ['name', 'tracing', 'handwriting', 'my classes', 'pre-k', 'kindergarten', 'batch'],
    },
    {
      href: '/tools/letter-tracing',
      badge: 'Alphabet · Single or Full A–Z',
      title: 'Letter Tracing Worksheet Generator',
      description:
        'Build Zaner-Bloser A–Z tracing sheets for single letters, SATPIN phonics groups, or a complete 26-page alphabet workbook with starting dots.',
      features: ['Aa / AA / aa Formats', 'Phonics Anchor Words', 'Up to 26 Pages'],
      cta: 'Create Letter Tracing PDF',
      iconName: 'Type',
      category: 'alphabet-writing',
      useCase: 'fine-motor',
      orderIndex: 2,
      featuredRank: 5,
      tags: ['alphabet', 'letters', 'a-z', 'tracing', 'satpin', 'phonics', 'handwriting'],
    },
    {
      href: '/tools/sound-boxes-maker',
      badge: 'Science of Reading · Say · Tap · Map',
      title: 'Elkonin Sound Boxes Generator',
      description:
        'Build Say It, Tap It, Map It phoneme mapping practice sheets and 2×2 dry-erase center mats for CVC words, digraphs (sh/ch/ck), 4-sound blends, and vowel teams.',
      features: ['CVC, Digraphs & Blends', 'Blank / 1st Sound / Trace', 'Worksheet & 2×2 Mats'],
      cta: 'Create Sound Boxes PDF',
      iconName: 'Blocks',
      category: 'phonics-reading',
      useCase: 'table-centers',
      orderIndex: 13,
      featuredRank: 6,
      tags: ['phonics', 'cvc', 'elkonin', 'sound boxes', 'reading', 'digraphs', 'blends'],
    },
    {
      href: '/tools/number-tracing',
      badge: 'Early Math · 0–20 + Ten-Frames',
      title: 'Number Tracing Worksheet Generator',
      description:
        'Create printable 0–10 and 0–20 numeral formation sheets paired with vector Ten-Frame counting grids and dashed English number words.',
      features: ['0–10 & 0–20 Ranges', 'Visual Ten-Frames', 'Dashed Number Words'],
      cta: 'Create Number Tracing PDF',
      iconName: 'Hash',
      category: 'math-logic',
      useCase: 'fine-motor',
      orderIndex: 3,
      featuredRank: 7,
      tags: ['numbers', 'counting', 'math', 'ten-frame', 'tracing', '0-10', '0-20'],
    },
    {
      href: '/tools/bingo-maker',
      badge: 'ESL Speaking · Picture & Word Modes',
      title: 'Custom ESL Picture & Word Bingo Maker',
      description:
        `Pick from ${CLIPART_COUNT} line-art drawings or custom vocabulary words to build up to 30 uniquely shuffled 3×3 or 4×4 bingo boards plus a visual caller sheet.`,
      features: ['Picture & Word Bingo', '1 or 2 Cards / Sheet', 'Visual Caller Sheet'],
      cta: 'Create Bingo Cards PDF',
      iconName: 'Grid3X3',
      category: 'vocabulary-esl',
      useCase: 'whole-class',
      orderIndex: 10,
      featuredRank: 8,
      tags: ['bingo', 'esl', 'vocabulary', 'speaking', 'games', 'whole class', 'christmas'],
    },
    {
      href: '/tools/flashcard-maker',
      badge: `Vocabulary · ${CLIPART_COUNT} Drawings + Upload`,
      title: 'ESL Picture Flashcard Maker',
      description:
        `Mix and match ${CLIPART_COUNT} coloring-friendly KinderESL drawings or upload your own images to build 2×2, 2×3, or 3×3 picture and traceable flashcards.`,
      features: [`${CLIPART_COUNT} Built-In Drawings`, 'Custom Image Upload', 'Picture + Trace Mode'],
      cta: 'Create Flashcards PDF',
      iconName: 'Images',
      category: 'vocabulary-esl',
      useCase: 'whole-class',
      orderIndex: 5,
      featuredRank: 9,
      tags: ['flashcards', 'esl', 'vocabulary', 'upload', 'pictures', 'circle time'],
    },
    {
      href: '/tools/sight-word-maker',
      badge: 'Early Reading · Trace, Find & Build',
      title: 'Sight Word Practice Worksheet Maker',
      description:
        'Generate multi-page Sight Word PDF packets (Read & Color, 4-line Trace & Write, 24-word Find & Circle grid, and Cut & Paste letter tiles) for any word list.',
      features: ['Dolch & Fry Presets', 'Up to 8 Pages / PDF', 'Cut & Glue Tiles'],
      cta: 'Create Sight Word PDF',
      iconName: 'BookOpenText',
      category: 'phonics-reading',
      useCase: 'table-centers',
      orderIndex: 16,
      featuredRank: 10,
      tags: ['sight words', 'dolch', 'fry', 'reading', 'cut and paste', 'tracing'],
    },
    {
      href: '/tools/i-spy-maker',
      badge: `Visual Counting · ${CLIPART_THEME_COUNT} Themes + Answer Key`,
      title: 'Printable I Spy & Count Worksheet Maker',
      description:
        `Generate non-overlapping find, color, and count I Spy PDFs from ${CLIPART_COUNT} coloring-friendly drawings across seasonal & CVC themes plus a verified Page 2 Answer Key.`,
      features: ['Easy, Medium & Busy', 'Auto Answer Key', 'Color-Friendly Line Art'],
      cta: 'Create I Spy PDF',
      iconName: 'Search',
      category: 'math-logic',
      useCase: 'table-centers',
      orderIndex: 6,
      featuredRank: 11,
      tags: ['i spy', 'counting', 'math', 'visual discrimination', 'christmas', 'winter', 'coloring'],
    },
    {
      href: '/tools/dot-marker-maker',
      badge: 'Fine Motor · Bingo Daubers & Q-Tips',
      title: 'Do-A-Dot & Dot Marker Worksheet Maker',
      description:
        'Turn letters A–Z, numbers 1–10, or short CVC words into circle-filled Do-A-Dot PDFs sized for bingo daubers or Q-tip painting with optional tracing rows.',
      features: ['Dauber & Q-Tip Sizes', 'Corner Picture Badge', 'Optional Tracing Row'],
      cta: 'Create Do-A-Dot PDF',
      iconName: 'CircleDot',
      category: 'alphabet-writing',
      useCase: 'fine-motor',
      orderIndex: 17,
      featuredRank: 12,
      tags: ['do a dot', 'dot marker', 'dauber', 'q-tip', 'fine motor', 'pre-k', 'ages 3-4'],
    },
    {
      href: '/tools/mini-book-maker',
      badge: 'Decodable & ESL · Booklet & 8p Zine',
      title: 'Foldable CVC Decodable & ESL Mini-Book Maker',
      description:
        `Launch 6 Science of Reading CVC Decodable Mini-Books (Short A–U) or turn ${CLIPART_COUNT} Full Color and B&W drawings into Half-Page or 1-sheet 8-panel foldable mini-books.`,
      features: ['6 CVC Decodable Packs', '1-Sheet 8-Panel Zine', 'Full Color & B&W'],
      cta: 'Create Mini-Book PDF',
      iconName: 'BookOpen',
      category: 'phonics-reading',
      useCase: 'table-centers',
      orderIndex: 12,
      featuredRank: 13,
      tags: ['mini-book', 'cvc', 'decodable', 'reading', 'foldable', 'zine', 'phonics'],
    },
    {
      href: '/tools/handwriting-maker',
      badge: 'Sight Words · Read · Trace · Write',
      title: 'Sight Word & Handwriting Worksheet Maker',
      description:
        'Turn Dolch sight words, CVC word families, or your own weekly spelling list into structured 3-column Read, Trace & Write practice PDFs.',
      features: ['6 Dolch & CVC Sets', 'Read · Trace · Write', 'Up to 18 Words'],
      cta: 'Create Handwriting PDF',
      iconName: 'BookOpenText',
      category: 'alphabet-writing',
      useCase: 'fine-motor',
      orderIndex: 4,
      featuredRank: 14,
      tags: ['handwriting', 'spelling', 'sight words', 'cvc', 'tracing', 'writing'],
    },
    {
      href: '/tools/sentence-builder-maker',
      badge: 'Early Syntax · Cut, Glue & Write',
      title: 'Cut & Paste Sentence Builder Maker',
      description:
        'Turn any 3 beginner sentences into illustrated cut-and-paste sentence scramble worksheets with picture clues, glue boxes, and 4-line writing guides.',
      features: ['Picture Clues', 'Auto-Shuffled Tiles', '4-Line Writing Guide'],
      cta: 'Create Sentence PDF',
      iconName: 'Scissors',
      category: 'phonics-reading',
      useCase: 'fine-motor',
      orderIndex: 18,
      featuredRank: 15,
      tags: ['sentence', 'cut and paste', 'scissors', 'glue', 'writing', 'esl', 'kindergarten'],
    },
    {
      href: '/tools/clip-cards-maker',
      badge: 'Phonics Centers · 2×2 & 2×3 Cards',
      title: 'Beginning Sounds Clip Cards Maker',
      description:
        `Print cut-out 2×2 or 2×3 clothespin phonics cards from ${CLIPART_COUNT} illustrations with randomized letter boxes and a quick Teacher Answer Key.`,
      features: [`${CLIPART_COUNT} Built-In Drawings`, 'UPPER / lower / Aa', 'Dashed Cut Guides'],
      cta: 'Create Clip Cards PDF',
      iconName: 'Scissors',
      category: 'phonics-reading',
      useCase: 'table-centers',
      orderIndex: 9,
      featuredRank: 16,
      tags: ['clip cards', 'beginning sounds', 'phonics', 'clothespin', 'centers'],
    },
    {
      href: '/tools/matching-maker',
      badge: 'Phonics & Vocab · Draw-a-Line Pairs',
      title: 'Beginning Sounds & Picture Matching Maker',
      description:
        `Create draw-a-line printable worksheets pairing ${CLIPART_COUNT} illustrations with English vocabulary words or beginning letters plus a Page 2 Answer Key.`,
      features: ['Picture ↔ Word', 'Picture ↔ Letter', 'Auto Answer Key'],
      cta: 'Create Matching PDF',
      iconName: 'GitCompareArrows',
      category: 'vocabulary-esl',
      useCase: 'table-centers',
      orderIndex: 7,
      featuredRank: 17,
      tags: ['matching', 'vocabulary', 'beginning sounds', 'esl', 'draw a line'],
    },
    {
      href: '/tools/word-search-maker',
      badge: 'Early Readers · Picture Word Bank',
      title: 'Easy Picture Word Search Maker',
      description:
        'Build preschool-friendly 6×6 and 8×8 word search PDFs where words run strictly across or down, paired with an illustrated Word Bank and Answer Key.',
      features: ['No Backwards Words', 'Picture Word Bank', '6×6 & 8×8 Grids'],
      cta: 'Create Word Search PDF',
      iconName: 'Grid2X2Check',
      category: 'phonics-reading',
      useCase: 'table-centers',
      orderIndex: 8,
      featuredRank: 18,
      tags: ['word search', 'puzzle', 'sight words', 'vocabulary', 'reading'],
    },
    {
      href: '/tools/pattern-maker',
      badge: 'Early Math · AB, AAB, ABB & ABC',
      title: 'Cut & Paste Pattern Worksheet Maker',
      description:
        `Build printable AB, AAB, ABB, ABC, or mixed cut-and-paste pattern sheets from ${CLIPART_COUNT} drawings complete with bottom scissor tiles, optional distractors, and Answer Key.`,
      features: ['4 Pattern Rows', 'Optional Distractors', 'Auto Answer Key'],
      cta: 'Create Pattern PDF',
      iconName: 'Repeat',
      category: 'math-logic',
      useCase: 'fine-motor',
      orderIndex: 11,
      featuredRank: 19,
      tags: ['pattern', 'cut and paste', 'math', 'logic', 'ab', 'abc', 'scissors'],
    },
    {
      href: '/tools/roll-and-graph-maker',
      badge: 'Dice Math & ESL · 6, 8 & 10 Rows',
      title: 'Roll & Graph Worksheet Generator',
      description:
        `Pick 2–6 drawings from ${CLIPART_COUNT} illustrations to build custom Roll & Graph PDF sheets with die faces, English word labels, and Most/Least prompts.`,
      features: ['Die Faces 1–6', 'Full Color & B&W', 'Most / Least Prompt'],
      cta: 'Create Roll & Graph PDF',
      iconName: 'Dices',
      category: 'math-logic',
      useCase: 'table-centers',
      orderIndex: 15,
      featuredRank: 20,
      tags: ['roll and graph', 'dice', 'math', 'counting', 'graphing', 'centers'],
    },
    {
      href: '/tools/domino-maker',
      badge: 'Speaking Centers · Loop & Memory',
      title: 'Picture Dominoes & Memory Match Maker',
      description:
        `Create closed-loop Picture↔Word Domino chains or 3×4 Memory Match decks from ${CLIPART_COUNT} illustrations—complete with cut guides, card backs, and a Loop Key.`,
      features: ['Closed-Loop Dominoes', 'Memory Pic↔Word', 'Patterned Card Backs'],
      cta: 'Create Dominoes PDF',
      iconName: 'RectangleHorizontal',
      category: 'vocabulary-esl',
      useCase: 'whole-class',
      orderIndex: 14,
      featuredRank: 21,
      tags: ['domino', 'memory', 'matching', 'speaking', 'esl', 'games', 'centers'],
    },
    {
      href: '/tools/certificate-maker',
      badge: 'Classroom Awards · Up to 30 Kids',
      title: 'Printable Classroom Award Certificate Maker',
      description:
        'Create Star of the Week, Alphabet Master, Reading Superstar, and 100 Days of School landscape certificates for one child or an entire class list.',
      features: ['Batch Up to 30 Kids', 'Teal, Gold & B&W', 'Landscape Letter & A4'],
      cta: 'Create Certificates PDF',
      iconName: 'Award',
      category: 'holidays-celebrations',
      useCase: 'awards-cards',
      orderIndex: 19,
      featuredRank: 22,
      tags: ['certificate', 'award', 'star of the week', '100 days', 'my classes', 'graduation'],
    },
  ];

  return (
    <div>
      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Teacher Tools' }]} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>100% Free · {TOOL_COUNT} Instant Browser PDF Tools</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Printable Teacher Tools
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Build personalized classroom printables in seconds—no sign-up required. Every PDF is generated locally inside your browser so student names and classroom lists stay completely private.
          </p>
        </header>

        <ToolsCatalogClient tools={tools} />

        <AdUnit slotType="in-content" />

        <section className="rounded-2xl bg-[#F0F7F7] border border-[#d0e3e3] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-lg font-bold text-slate-900 font-heading">
              Looking for pre-made theme packets or classroom audio?
            </h2>
            <p className="text-sm text-slate-600">
              Explore {LISTEN_WORD_COUNT} spoken picture words in our Sound Library, 9 ad-free Smartboard Games, or ready-to-print monthly preschool worksheets.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/games"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#245656] transition-colors"
            >
              <span>Smartboard Games</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/worksheets"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-50 transition-colors"
            >
              <span>Browse Worksheets</span>
            </Link>
          </div>
        </section>

        <NewsletterBox source="tools-hub" />
      </div>
    </div>
  );
}
