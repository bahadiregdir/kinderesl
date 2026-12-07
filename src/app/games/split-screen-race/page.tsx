import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';
import { getSiteUrl } from '@/config/site';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games/split-screen-race`;

export const metadata: Metadata = {
  title: 'Smartboard Team Race — Free Split-Screen Classroom Game',
  description:
    'Free 2-team split-screen HTML5 smartboard race game (Tug of War, Rocket Race, Barnyard Sprint) for preschool & ESL interactive whiteboards. No ads, no login.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Smartboard Team Race — Free Split-Screen Classroom Game',
    description:
      'Two students race side-by-side on the classroom smartboard across 6 KinderESL vocabulary topics.',
    url: pageUrl,
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function SplitScreenRacePage() {
  return (
    <SingleGamePlayer
      title="Smartboard Team Race (Split-Screen)"
      badge="2-Team Split-Screen Battle"
      description="Two students race side-by-side on the classroom Smartboard across 3 animated arenas (Tug of War, Rocket Race, Barnyard Sprint) and 6 KinderESL vocabulary topics."
      iframeSrc="/games/split-screen-race/index.html"
      tips={[
        'Open Settings to paste your class roster and auto-split students into Red Team vs Blue Team.',
        'The game rotates student names at the top of the arena every round so everyone gets a turn.',
        'Switch between Word + Voice, Listening Only, or Reading Only depending on your class level.',
        'Both sides support simultaneous multi-touch tapping on interactive whiteboards.',
      ]}
      worksheets={[
        {
          title: 'Farm Animals Match & Cut-and-Paste',
          href: '/worksheets/farm-animals-esl-vocabulary-and-tracing',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/farm-animals-esl-vocabulary-and-tracing/farm-animals-match-and-cut-paste.pdf',
        },
        {
          title: 'Letter A Tracing & Phonics: Andy the Ant',
          href: '/worksheets/letter-a-tracing-and-phonics',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/letter-a-tracing-and-phonics/andy-the-ant-letter-a.pdf',
        },
        {
          title: 'Shapes Flashcards and Tracing Pages',
          href: '/worksheets/shapes-flashcards-and-tracing',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/shapes-flashcards-and-tracing/shapes-flashcards-and-tracing.pdf',
        },
      ]}
    />
  );
}
