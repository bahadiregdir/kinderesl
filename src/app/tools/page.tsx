import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { getSiteUrl } from '@/config/site';
import { TOOL_COUNT } from '@/data/tools';
import { CLIPART_COUNT, CLIPART_THEME_COUNT } from '@/lib/clipart';
import { LISTEN_WORD_COUNT } from '@/lib/audio';
import {
  DEFAULT_OG_IMAGE,
  buildSeoDescription,
  buildSeoTitle,
} from '@/lib/seo-meta';
import {
  Sparkles,
  PenTool,
  Grid3X3,
  Type,
  Hash,
  BookOpenText,
  BookOpen,
  Images,
  Search,
  GitCompareArrows,
  Grid2X2Check,
  Scissors,
  Repeat,
  RectangleHorizontal,
  Dices,
  CircleDot,
  Award,
  Blocks,
  Gift,
  Palette,
  Tag,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/tools`;
const pageTitle = buildSeoTitle('Free Printable Teacher Tools');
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
  const tools = [
    {
      href: '/tools/name-tracing',
      badge: 'Handwriting · Single & Batch (30)',
      title: 'Custom Name Tracing Worksheet Generator',
      description:
        'Generate ball-and-stick dashed name tracing PDFs for one student or a whole class list of up to 30 names with optional starting dots.',
      features: ['US Letter & A4', 'Landscape & Portrait', 'Title / UPPER / lower'],
      cta: 'Create Name Tracing PDF',
      icon: PenTool,
    },
    {
      href: '/tools/letter-tracing',
      badge: 'Alphabet · Single or Full A–Z',
      title: 'Letter Tracing Worksheet Generator',
      description:
        'Build Zaner-Bloser A–Z tracing sheets for single letters, SATPIN phonics groups, or a complete 26-page alphabet workbook with starting dots.',
      features: ['Aa / AA / aa Formats', 'Phonics Anchor Words', 'Up to 26 Pages'],
      cta: 'Create Letter Tracing PDF',
      icon: Type,
    },
    {
      href: '/tools/number-tracing',
      badge: 'Early Math · 0–20 + Ten-Frames',
      title: 'Number Tracing Worksheet Generator',
      description:
        'Create printable 0–10 and 0–20 numeral formation sheets paired with vector Ten-Frame counting grids and dashed English number words.',
      features: ['0–10 & 0–20 Ranges', 'Visual Ten-Frames', 'Dashed Number Words'],
      cta: 'Create Number Tracing PDF',
      icon: Hash,
    },
    {
      href: '/tools/handwriting-maker',
      badge: 'Sight Words · Read · Trace · Write',
      title: 'Sight Word & Handwriting Worksheet Maker',
      description:
        'Turn Dolch sight words, CVC word families, or your own weekly spelling list into structured 3-column Read, Trace & Write practice PDFs.',
      features: ['6 Dolch & CVC Sets', 'Read · Trace · Write', 'Up to 18 Words'],
      cta: 'Create Handwriting PDF',
      icon: BookOpenText,
    },
    {
      href: '/tools/flashcard-maker',
      badge: `Vocabulary · ${CLIPART_COUNT} Drawings + Upload`,
      title: 'ESL Picture Flashcard Maker',
      description:
        `Mix and match ${CLIPART_COUNT} coloring-friendly KinderESL drawings or upload your own images to build 2×2, 2×3, or 3×3 picture and traceable flashcards.`,
      features: [`${CLIPART_COUNT} Built-In Drawings`, 'Custom Image Upload', 'Picture + Trace Mode'],
      cta: 'Create Flashcards PDF',
      icon: Images,
    },
    {
      href: '/tools/i-spy-maker',
      badge: `Visual Counting · ${CLIPART_THEME_COUNT} Themes + Answer Key`,
      title: 'Printable I Spy & Count Worksheet Maker',
      description:
        `Generate non-overlapping find, color, and count I Spy PDFs from ${CLIPART_COUNT} coloring-friendly drawings across seasonal & CVC themes plus a verified Page 2 Answer Key.`,
      features: ['Easy, Medium & Busy', 'Auto Answer Key', 'Color-Friendly Line Art'],
      cta: 'Create I Spy PDF',
      icon: Search,
    },
    {
      href: '/tools/matching-maker',
      badge: 'Phonics & Vocab · Draw-a-Line Pairs',
      title: 'Beginning Sounds & Picture Matching Maker',
      description:
        `Create draw-a-line printable worksheets pairing ${CLIPART_COUNT} illustrations with English vocabulary words or beginning letters plus a Page 2 Answer Key.`,
      features: ['Picture ↔ Word', 'Picture ↔ Letter', 'Auto Answer Key'],
      cta: 'Create Matching PDF',
      icon: GitCompareArrows,
    },
    {
      href: '/tools/word-search-maker',
      badge: 'Early Readers · Picture Word Bank',
      title: 'Easy Picture Word Search Maker',
      description:
        'Build preschool-friendly 6×6 and 8×8 word search PDFs where words run strictly across or down, paired with an illustrated Word Bank and Answer Key.',
      features: ['No Backwards Words', 'Picture Word Bank', '6×6 & 8×8 Grids'],
      cta: 'Create Word Search PDF',
      icon: Grid2X2Check,
    },
    {
      href: '/tools/clip-cards-maker',
      badge: 'Phonics Centers · 2×2 & 2×3 Cards',
      title: 'Beginning Sounds Clip Cards Maker',
      description:
        `Print cut-out 2×2 or 2×3 clothespin phonics cards from ${CLIPART_COUNT} illustrations with randomized letter boxes and a quick Teacher Answer Key.`,
      features: [`${CLIPART_COUNT} Built-In Drawings`, 'UPPER / lower / Aa', 'Dashed Cut Guides'],
      cta: 'Create Clip Cards PDF',
      icon: Scissors,
    },
    {
      href: '/tools/bingo-maker',
      badge: 'ESL Speaking · Picture & Word Modes',
      title: 'Custom ESL Picture & Word Bingo Maker',
      description:
        `Pick from ${CLIPART_COUNT} line-art drawings or custom vocabulary words to build up to 30 uniquely shuffled 3×3 or 4×4 bingo boards plus a visual caller sheet.`,
      features: ['Picture & Word Bingo', '1 or 2 Cards / Sheet', 'Visual Caller Sheet'],
      cta: 'Create Bingo Cards PDF',
      icon: Grid3X3,
    },
    {
      href: '/tools/pattern-maker',
      badge: `Early Math · AB, AAB, ABB & ABC`,
      title: 'Cut & Paste Pattern Worksheet Maker',
      description:
        `Build printable AB, AAB, ABB, ABC, or mixed cut-and-paste pattern sheets from ${CLIPART_COUNT} drawings complete with bottom scissor tiles, optional distractors, and Answer Key.`,
      features: ['4 Pattern Rows', 'Optional Distractors', 'Auto Answer Key'],
      cta: 'Create Pattern PDF',
      icon: Repeat,
    },
    {
      href: '/tools/mini-book-maker',
      badge: 'Decodable & ESL · Booklet & 8p Zine',
      title: 'Foldable CVC Decodable & ESL Mini-Book Maker',
      description:
        `Launch 6 Science of Reading CVC Decodable Mini-Books (Short A–U) or turn ${CLIPART_COUNT} Full Color and B&W drawings into Half-Page or 1-sheet 8-panel foldable mini-books.`,
      features: ['6 CVC Decodable Packs', '1-Sheet 8-Panel Zine', 'Full Color & B&W'],
      cta: 'Create Mini-Book PDF',
      icon: BookOpen,
    },
    {
      href: '/tools/sound-boxes-maker',
      badge: 'Science of Reading · Say · Tap · Map',
      title: 'Elkonin Sound Boxes Generator',
      description:
        'Build Say It, Tap It, Map It phoneme mapping practice sheets and 2×2 dry-erase center mats for CVC words, digraphs (sh/ch/ck), 4-sound blends, and vowel teams.',
      features: ['CVC, Digraphs & Blends', 'Blank / 1st Sound / Trace', 'Worksheet & 2×2 Mats'],
      cta: 'Create Sound Boxes PDF',
      icon: Blocks,
    },
    {
      href: '/tools/domino-maker',
      badge: 'Speaking Centers · Loop & Memory',
      title: 'Picture Dominoes & Memory Match Maker',
      description:
        `Create closed-loop Picture↔Word Domino chains or 3×4 Memory Match decks from ${CLIPART_COUNT} illustrations—complete with cut guides, card backs, and a Loop Key.`,
      features: ['Closed-Loop Dominoes', 'Memory Pic↔Word', 'Patterned Card Backs'],
      cta: 'Create Dominoes PDF',
      icon: RectangleHorizontal,
    },
    {
      href: '/tools/roll-and-graph-maker',
      badge: 'Dice Math & ESL · 6, 8 & 10 Rows',
      title: 'Roll & Graph Worksheet Generator',
      description:
        `Pick 2–6 drawings from ${CLIPART_COUNT} illustrations to build custom Roll & Graph PDF sheets with die faces, English word labels, and Most/Least prompts.`,
      features: ['Die Faces 1–6', 'Full Color & B&W', 'Most / Least Prompt'],
      cta: 'Create Roll & Graph PDF',
      icon: Dices,
    },
    {
      href: '/tools/sight-word-maker',
      badge: 'Early Reading · Trace, Find & Build',
      title: 'Sight Word Practice Worksheet Maker',
      description:
        'Generate multi-page Sight Word PDF packets (Read & Color, 4-line Trace & Write, 24-word Find & Circle grid, and Cut & Paste letter tiles) for any word list.',
      features: ['Dolch & Fry Presets', 'Up to 8 Pages / PDF', 'Cut & Glue Tiles'],
      cta: 'Create Sight Word PDF',
      icon: BookOpenText,
    },
    {
      href: '/tools/dot-marker-maker',
      badge: 'Fine Motor · Bingo Daubers & Q-Tips',
      title: 'Do-A-Dot & Dot Marker Worksheet Maker',
      description:
        'Turn letters A–Z, numbers 1–10, or short CVC words into circle-filled Do-A-Dot PDFs sized for bingo daubers or Q-tip painting with optional tracing rows.',
      features: ['Dauber & Q-Tip Sizes', 'Corner Picture Badge', 'Optional Tracing Row'],
      cta: 'Create Do-A-Dot PDF',
      icon: CircleDot,
    },
    {
      href: '/tools/sentence-builder-maker',
      badge: 'Early Syntax · Cut, Glue & Write',
      title: 'Cut & Paste Sentence Builder Maker',
      description:
        'Turn any 3 beginner sentences into illustrated cut-and-paste sentence scramble worksheets with picture clues, glue boxes, and 4-line writing guides.',
      features: ['Picture Clues', 'Auto-Shuffled Tiles', '4-Line Writing Guide'],
      cta: 'Create Sentence PDF',
      icon: Scissors,
    },
    {
      href: '/tools/certificate-maker',
      badge: 'Classroom Awards · Up to 30 Kids',
      title: 'Printable Classroom Award Certificate Maker',
      description:
        'Create Star of the Week, Alphabet Master, Reading Superstar, and 100 Days of School landscape certificates for one child or an entire class list.',
      features: ['Batch Up to 30 Kids', 'Teal, Gold & B&W', 'Landscape Letter & A4'],
      cta: 'Create Certificates PDF',
      icon: Award,
    },
    {
      href: '/tools/letter-to-santa-maker',
      badge: 'Holiday Printable · Tracing + Wishes',
      title: 'Letter to Santa & Picture Wish List Maker',
      description:
        'Generate Dear Santa letters with dotted name tracing, preschool picture wish checkboxes, or kindergarten writing lines—individually or for up to 30 students.',
      features: ['Dotted Name Tracing', 'Picture Wish List', 'My Classes Batch'],
      cta: 'Create Santa Letter PDF',
      icon: Gift,
    },
    {
      href: '/tools/color-by-code-maker',
      badge: 'Holiday & Year-Round · Custom Codes',
      title: 'Color by Sight Word & Number Maker',
      description:
        'Customize 5 sight words, numbers, or letters on crisp vector Christmas Tree, Gift Box, Snowman, Rainbow, and Rocket coloring worksheets.',
      features: ['Custom Sight Words', 'Christmas + All Year', 'Pre-K Color Dots'],
      cta: 'Create Color-by-Code PDF',
      icon: Palette,
    },
    {
      href: '/tools/holiday-cards-maker',
      badge: 'Cards & Tags · 4 or 8 Per Page',
      title: 'Classroom Holiday Cards & Gift Tags Maker',
      description:
        'Print Merry Christmas, Happy Holidays, Thank You, and Birthday classroom cards (4/page) or hole-punched gift tags (8/page) with student names.',
      features: ['4 Cards or 8 Tags', 'My Classes Batch', 'Full Color & B&W'],
      cta: 'Create Cards & Tags PDF',
      icon: Tag,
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
            <span>100% Free · Instant Browser PDF Tools</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Printable Teacher Tools
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Build personalized classroom printables in seconds—no sign-up required. Every PDF is generated locally inside your browser so student names and classroom lists stay completely private.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group p-6 sm:p-8 rounded-2xl border border-slate-200/90 hover:border-[#2E6B6B] hover:shadow-md transition-all bg-white flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#F0F7F7] border border-[#d0e3e3] text-[#2E6B6B] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#2E6B6B] bg-[#F0F7F7] px-2.5 py-1 rounded-full border border-[#d0e3e3]">
                      {tool.badge}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors font-heading">
                      {tool.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tool.features.map((feat) => (
                      <span
                        key={feat}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-700"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-[#2E6B6B]">
                  <span>{tool.cta}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="p-5 rounded-2xl bg-[#F0F7F7]/70 border border-[#d0e3e3] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-700">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#2E6B6B] shrink-0" />
            <span>
              <strong>COPPA &amp; Classroom Privacy First:</strong> All PDF files are generated on your device—no student names or custom lists are ever sent to or stored on our servers.
            </span>
          </div>
          <Link
            href="/listen"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#d0e3e3] hover:border-[#2E6B6B] text-xs font-bold text-[#2E6B6B] shrink-0 transition-colors"
          >
            <span>Open Sound Library ({LISTEN_WORD_COUNT} Words)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <AdUnit slotType="in-content" />

        <NewsletterBox source="tools-hub" />
      </div>
    </div>
  );
}
