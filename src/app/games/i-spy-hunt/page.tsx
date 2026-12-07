import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';

export const metadata: Metadata = {
  title: 'Smartboard I Spy Hunt — Visual Search Game',
  description: 'Interactive I Spy Picture Hunt Smartboard Game for Preschool & ESL.',
  robots: { index: false, follow: false },
};

export default function ISpyHuntPage() {
  return (
    <SingleGamePlayer
      title="Smartboard I Spy Hunt"
      badge="Visual Search & Listening"
      description="Students scan 15 or 20 scattered illustrations to find the target picture in Word + Voice or Listening-Only mode."
      iframeSrc="/games/i-spy-hunt/index.html"
      tips={[
        'Use Listening Only mode to challenge students to listen without reading the target word.',
        'Pick 15 Pictures for Pre-K or 20 Pictures for Kindergarten.',
        'Pair with our printable I Spy Maker tool for table follow-up.',
      ]}
      worksheets={[
        {
          title: 'Letter A Tracing & Phonics: Apple Hunt',
          href: '/worksheets/letter-a-tracing-and-phonics',
          pdfHref: '/worksheets/letter-a-tracing-and-phonics/andy-the-ant-letter-a.pdf',
        },
        {
          title: 'Farm Animals Match & Cut-and-Paste',
          href: '/worksheets/farm-animals-esl-vocabulary-and-tracing',
          pdfHref: '/worksheets/farm-animals-esl-vocabulary-and-tracing/farm-animals-match-and-cut-paste.pdf',
        },
      ]}
    />
  );
}
