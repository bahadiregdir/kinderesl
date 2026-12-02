import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';

export const metadata: Metadata = {
  title: 'Magic Spotlight Reveal — Smartboard Guessing Game',
  description:
    'Interactive Flashlight & Mystery Tiles Smartboard Guessing Game for Preschool & ESL speaking practice.',
  robots: { index: false, follow: false },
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
          title: 'Penny Packs for a Snowy Day: Winter Odd One Out',
          href: '/worksheets/winter-odd-one-out-visual-discrimination',
          pdfHref: '/worksheets/winter-odd-one-out-visual-discrimination/penny-snowy-day-winter-worksheet.pdf',
        },
        {
          title: 'Preschool Weather Chart and Cards',
          href: '/worksheets/preschool-weather-chart-and-cards',
          pdfHref: '/worksheets/preschool-weather-chart-and-cards/preschool-weather-chart-and-cards.pdf',
        },
        {
          title: 'ESL Color Flashcards for Preschool',
          href: '/worksheets/colors-esl-flashcards-preschool',
          pdfHref: '/worksheets/colors-esl-flashcards-preschool/esl-color-flashcards-preschool.pdf',
        },
      ]}
    />
  );
}
