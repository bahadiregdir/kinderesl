import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';
import { getSiteUrl } from '@/config/site';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games/i-spy-hunt`;

export const metadata: Metadata = {
  title: 'Smartboard I Spy Hunt — Free Preschool Visual Search Game',
  description:
    'Free ad-free HTML5 I Spy Picture Hunt Smartboard Game for preschool & ESL. Scan 15 or 20 illustrations in Word + Voice or Listening-Only mode.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Smartboard I Spy Hunt — Visual Search Game',
    description:
      'Interactive I Spy Picture Hunt Smartboard Game for Preschool & ESL.',
    url: pageUrl,
    type: 'website',
  },
  robots: { index: true, follow: true },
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
          title: 'I Spy & Count Worksheet Maker',
          href: '/tools/i-spy-maker',
        },
        {
          title: 'Summer I Spy: Count & Write 1–10',
          href: '/worksheets/summer-i-spy-count-and-write-1-10',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/summer-i-spy-count-and-write-1-10/summer-i-spy-count-and-write-1-10.pdf',
        },
      ]}
    />
  );
}
