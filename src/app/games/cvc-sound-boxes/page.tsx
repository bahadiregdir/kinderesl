import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';

export const metadata: Metadata = {
  title: 'CVC Sound Boxes Builder — Smartboard Phonics Game',
  description: 'Interactive Elkonin Sound Boxes CVC Word Builder for Preschool & Kindergarten Smartboards.',
  robots: { index: false, follow: false },
};

export default function CvcSoundBoxesPage() {
  return (
    <SingleGamePlayer
      title="CVC Sound Boxes Builder"
      badge="Elkonin Phonics"
      description="Tap letter tiles into color-coded Elkonin sound boxes to spell 35 real CVC words with native audio."
      iframeSrc="/games/cvc-sound-boxes/index.html"
      tips={[
        'Select All CVC Words or focus on a specific vowel sound (Short A/E, Short I, Short O/U).',
        'Have the class segment each sound aloud (/k/ - /a/ - /t/) as they tap the 3 boxes.',
        'Pair with our printable Elkonin Sound Boxes and CVC Mini-Book tools.',
      ]}
      worksheets={[
        {
          title: 'Elkonin Sound Boxes Maker',
          href: '/tools/sound-boxes-maker',
          pdfHref: '/worksheets/beginning-sounds-clip-cards/beginning-sounds-clip-cards.pdf',
        },
        {
          title: 'Beginning Sounds Clip Cards A–Z',
          href: '/worksheets/beginning-sounds-clip-cards',
          pdfHref: '/worksheets/beginning-sounds-clip-cards/beginning-sounds-clip-cards.pdf',
        },
      ]}
    />
  );
}
