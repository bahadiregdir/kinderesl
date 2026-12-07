import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Monitor, ShieldCheck, Sparkles, Users, HelpCircle } from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { GamesInteractive } from './GamesInteractive';
import { getSiteUrl } from '@/config/site';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games`;

export const metadata: Metadata = {
  title: 'Free Classroom Smartboard Games for Preschool & Kindergarten ESL',
  description:
    'Play 10 ad-free, no-login HTML5 smartboard games for preschool, kindergarten, and ESL: team race, mystery treasure grid, magic spotlight, circle time wheel, Good Morning Farm, odd one out, CVC sound boxes, memory match, I Spy hunt, and bingo caller.',
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: 'Free Classroom Smartboard Games for Preschool & ESL | KinderESL',
    description:
      'Interactive whiteboard & smartboard games for early childhood classrooms. Zero ads inside games, no login, and 1-click My Classes roster loading.',
    url: pageUrl,
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const SMARTBOARD_FAQS = [
  {
    q: 'What are the best free smartboard games for preschool and kindergarten ESL?',
    a: 'KinderESL offers 10 ad-free HTML5 smartboard games built specifically for interactive whiteboards (SMART Board, Promethean, ViewSonic, iPad, or projector): Smartboard Team Race, Treasure Chest Quiz, Magic Spotlight Reveal, Circle Time Morning Board & Action Wheel, Good Morning Farm, Odd One Out, CVC Sound Boxes, Classroom Memory Match, Smartboard I Spy Hunt, and Smartboard Bingo Caller.',
  },
  {
    q: 'Do students or teachers need an account or login to play?',
    a: 'No. Every smartboard game opens full-screen in one click with zero login, zero paywalls, and zero third-party ads inside the game player.',
  },
  {
    q: 'Can I use my own class student names in the smartboard games?',
    a: 'Yes. Open "Classes" in the top navigation bar to save your class rosters locally in your browser (COPPA-safe, never uploaded to any server), then select your class inside Smartboard Team Race, Treasure Chest Quiz, Magic Spotlight, or Circle Time Wheel to auto-split teams and rotate turns.',
  },
  {
    q: 'Do these classroom games work on touchscreens and tablets?',
    a: 'Yes. All 5 games are built in responsive HTML5 with large touch targets and simultaneous two-player multi-touch support for interactive whiteboards and classroom tablets.',
  },
];

export default function GamesPage() {
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#collection`,
    name: 'Free Classroom Smartboard Games for Preschool & ESL',
    description: metadata.description,
    url: pageUrl,
    isPartOf: { '@id': `${siteUrl}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Smartboard Team Race (Split-Screen)',
          url: `${siteUrl}/games/split-screen-race`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Treasure Chest Quiz (Mystery Grid)',
          url: `${siteUrl}/games/mystery-grid`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Magic Spotlight Reveal',
          url: `${siteUrl}/games/magic-spotlight`,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: 'Circle Time Morning Board & Action Wheel',
          url: `${siteUrl}/games/circle-time-wheel`,
        },
        {
          '@type': 'ListItem',
          position: 5,
          name: 'Good Morning, Farm! Interactive Smartboard Game',
          url: `${siteUrl}/games/good-morning-farm`,
        },
        {
          '@type': 'ListItem',
          position: 6,
          name: 'Odd One Out Smartboard Game',
          url: `${siteUrl}/games/odd-one-out`,
        },
        {
          '@type': 'ListItem',
          position: 7,
          name: 'CVC Sound Boxes Smartboard Game',
          url: `${siteUrl}/games/cvc-sound-boxes`,
        },
        {
          '@type': 'ListItem',
          position: 8,
          name: 'Memory Match Smartboard Game',
          url: `${siteUrl}/games/memory-match`,
        },
        {
          '@type': 'ListItem',
          position: 9,
          name: 'I Spy Classroom Hunt Smartboard Game',
          url: `${siteUrl}/games/i-spy-hunt`,
        },
        {
          '@type': 'ListItem',
          position: 10,
          name: 'Picture Bingo Caller Smartboard Game',
          url: `${siteUrl}/games/bingo-caller`,
        },
      ],
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SMARTBOARD_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Classroom Smartboard Games' }]} />
        </div>
      </div>

      <GamesInteractive />

      {/* SEO & GEO Smartboard Guide + FAQ Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-[#F0F7F7] text-[#2E6B6B] flex items-center justify-center">
              <Monitor className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              Built for Interactive Whiteboards
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Designed for SMART Boards, Promethean panels, projectors, and classroom iPads with high-contrast visuals, native English audio, and one-click fullscreen mode.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              100% Ad-Free Inside the Game
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              No pop-ups, no external links, and no student accounts required—safe for whole-class projection during circle time and ESL warm-ups.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              Auto-Team &amp; My Classes Sync
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Save your class rosters once in{' '}
              <span className="font-semibold text-slate-800">My Classes</span> and load student names into team races, treasure chests, and the circle time wheel in one click.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#2E6B6B]" />
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 font-heading">
              Smartboard Classroom Games — Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {SMARTBOARD_FAQS.map((item) => (
              <details key={item.q} className="py-3.5 group" open>
                <summary className="text-sm font-bold text-slate-900 cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#2E6B6B] shrink-0 opacity-70" />
                </summary>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
            <Link
              href="/worksheets"
              className="font-bold text-[#2E6B6B] hover:underline"
            >
              Browse Companion Printable PDF Worksheets →
            </Link>
            <span className="text-slate-300">|</span>
            <Link
              href="/listen"
              className="font-bold text-[#2E6B6B] hover:underline"
            >
              Open Picture Sound Library →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
