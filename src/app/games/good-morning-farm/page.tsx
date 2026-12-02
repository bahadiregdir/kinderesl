import type { Metadata } from 'next';
import { getSiteUrl } from '@/config/site';
import { GoodMorningFarmGame } from './GoodMorningFarmGame';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games/good-morning-farm`;

export const metadata: Metadata = {
  title: 'Good Morning, Farm! Interactive HTML5 Smartboard Game (Pre-K & ESL)',
  description:
    'Full-screen, ad-free HTML5 classroom smartboard educational game for preschool, kindergarten, and ESL learners. Features custom illustrated farm animals, animal sounds, 1–5 drag-and-drop counting, beginning phonics bubble pop, and companion printable PDF worksheets.',
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: 'Good Morning, Farm! Interactive HTML5 Smartboard Game',
    description:
      'Interactive 3-stage smartboard lesson game (Animal Sounds, Counting 1–5, Phonics Bubbles) paired with printable KinderESL worksheets.',
    url: pageUrl,
    type: 'website',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function GoodMorningFarmGamePage() {
  return <GoodMorningFarmGame />;
}
