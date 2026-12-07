import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';
import { getSiteUrl } from '@/config/site';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games/magic-spotlight`;

export const metadata: Metadata = {
  title: 'Magic Spotlight Reveal — Free Smartboard ESL Guessing Game',
  description:
    'Free ad-free interactive whiteboard guessing game for preschool & ESL. Sweep a glowing flashlight beam or peel mystery tiles with native audio and team scoring.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Magic Spotlight Reveal — Free Smartboard ESL Guessing Game',
    description:
      'Interactive flashlight & mystery tiles smartboard guessing game for preschool and kindergarten ESL.',
    url: pageUrl,
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function MagicSpotlightPage() {
  return (
    <SingleGamePlayer
      title="Magic Spotlight & Mystery Tiles Reveal"
      badge="Speaking & Guessing"
      description="Drag a glowing flashlight beam across the dark theater stage or peel away 9 mystery tiles as students guess the hidden KinderESL picture aloud."
      iframeSrc="/games/magic-spotlight/index.html"
      tips={[
        'Choose Flashlight Beam mode to sweep a spotlight across the stage, or 9 Mystery Tiles for step-by-step guessing.',
        'Encourage full-sentence speaking: "It is a cow!" or "I see a snowman!"',
        'Tap any team scorecard at the top to instantly award +10 points to the guessing team.',
        'Click Reveal Picture! to lift the curtain and hear the native word pronunciation.',
      ]}
      worksheets={[
        {
          title: 'Farm Animals Match & Cut-and-Paste: Good Morning, Farm!',
          href: '/worksheets/farm-animals-esl-vocabulary-and-tracing',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/farm-animals-esl-vocabulary-and-tracing/farm-animals-match-and-cut-paste.pdf',
        },
        {
          title: 'Preschool Weather Chart and Cards',
          href: '/worksheets/preschool-weather-chart-and-cards',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/preschool-weather-chart-and-cards/preschool-weather-chart-and-cards.pdf',
        },
        {
          title: 'ESL Color Flashcards for Preschool',
          href: '/worksheets/colors-esl-flashcards-preschool',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/colors-esl-flashcards-preschool/esl-color-flashcards-preschool.pdf',
        },
      ]}
    />
  );
}
