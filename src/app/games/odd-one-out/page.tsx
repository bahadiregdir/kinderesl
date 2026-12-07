import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';

export const metadata: Metadata = {
  title: 'Odd One Out! — Smartboard Visual Discrimination Game',
  description: '2 to 4 Team Classroom Smartboard Odd One Out Game for Preschool & ESL.',
  robots: { index: false, follow: false },
};

export default function OddOneOutPage() {
  return (
    <SingleGamePlayer
      title="Odd One Out! Challenge"
      badge="Thinking Skills & Sorting"
      description="Students spot the intruder among 4 KinderESL illustrations and explain why it does not belong in English."
      iframeSrc="/games/odd-one-out/index.html"
      tips={[
        'Choose Winter vs Summer, Farm vs Vehicles, Food vs Clothes, or Mega Theme Mix.',
        'Load your saved class from My Classes to auto-rotate student turns.',
        'Ask students to explain why: "Watermelon is for summer, not winter!"',
      ]}
      worksheets={[
        {
          title: 'Penny Packs for a Snowy Day: Winter Odd One Out',
          href: '/worksheets/winter-odd-one-out-visual-discrimination',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/winter-odd-one-out-visual-discrimination/penny-snowy-day-winter-worksheet.pdf',
        },
        {
          title: 'Winter Clothes ESL Word Cards',
          href: '/worksheets/winter-clothes-esl-word-cards',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/winter-clothes-esl-word-cards/winter-clothes-esl-word-cards.pdf',
        },
      ]}
    />
  );
}
