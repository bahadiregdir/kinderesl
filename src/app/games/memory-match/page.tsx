import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';
import { getSiteUrl } from '@/config/site';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games/memory-match`;

export const metadata: Metadata = {
  title: 'Classroom Memory Match — Free Smartboard ESL Card Game',
  description:
    'Free ad-free 2 to 4 Team 3D Flipping Memory Match Game for preschool & ESL smartboards. Play Picture + Picture or Picture + Word with native audio.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Classroom Memory Match — Smartboard Card Game',
    description:
      '2 to 4 Team 3D Flipping Memory Match Game for Preschool & ESL Smartboards.',
    url: pageUrl,
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function MemoryMatchPage() {
  return (
    <SingleGamePlayer
      title="Classroom Memory Match"
      badge="Memory & Vocabulary"
      description="Flip cards as a class in Picture + Picture or Picture + Word mode with native pronunciation on every flip."
      iframeSrc="/games/memory-match/index.html"
      tips={[
        'Start with 12 Cards (Picture + Picture) for ages 3–4, or switch to Picture + Word for early readers.',
        'Have the whole class repeat each word aloud whenever a card flips over.',
        'Load your saved class from My Classes to rotate turns fairly across 2–4 teams.',
      ]}
      worksheets={[
        {
          title: 'ESL Color Flashcards for Preschool',
          href: '/worksheets/colors-esl-flashcards-preschool',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/colors-esl-flashcards-preschool/esl-color-flashcards-preschool.pdf',
        },
        {
          title: 'Classroom Objects ESL Flashcards',
          href: '/worksheets/classroom-objects-esl-flashcards',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/classroom-objects-esl-flashcards/classroom-objects-esl-flashcards.pdf',
        },
      ]}
    />
  );
}
