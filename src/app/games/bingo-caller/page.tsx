import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';
import { getSiteUrl } from '@/config/site';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games/bingo-caller`;

export const metadata: Metadata = {
  title: 'Smartboard Bingo Caller — Free Classroom ESL Bingo Tool',
  description:
    'Free ad-free HTML5 Smartboard Bingo Caller with native audio, Listening Challenge mode, and a live called-words board for preschool & kindergarten ESL.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Smartboard Bingo Caller — Classroom Bingo Tool',
    description:
      'Draw vocabulary cards on the Smartboard with native audio and a live called-words board.',
    url: pageUrl,
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function BingoCallerPage() {
  return (
    <SingleGamePlayer
      title="Smartboard Bingo Caller"
      badge="Classroom Bingo"
      description="Draw vocabulary cards on the Smartboard with native audio and a live called-words board while students play on printed Bingo sheets."
      iframeSrc="/games/bingo-caller/index.html"
      tips={[
        'Print matching Bingo boards for students using our Farm Animal Bingo PDF or ESL Bingo Generator.',
        'Use Listening Challenge mode to hide the drawn picture until students check their boards.',
        'Load your class roster from My Classes so students take turns tapping DRAW NEXT CARD.',
      ]}
      worksheets={[
        {
          title: 'Farm Animal Bingo for Preschool',
          href: '/worksheets/farm-animal-bingo-preschool',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/farm-animal-bingo-preschool/farm-animal-bingo-preschool.pdf',
        },
        {
          title: 'Farm Animals ESL Lesson Plan',
          href: '/worksheets/farm-animals-esl-lesson-plan',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/farm-animals-esl-lesson-plan/farm-animals-esl-lesson-plan.pdf',
        },
      ]}
    />
  );
}
