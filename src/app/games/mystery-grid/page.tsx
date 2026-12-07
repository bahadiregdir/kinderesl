import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';
import { getSiteUrl } from '@/config/site';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games/mystery-grid`;

export const metadata: Metadata = {
  title: 'Treasure Chest Quiz — Free Smartboard Mystery Grid Game',
  description:
    'Free Baamboozle-style 2 to 4 team smartboard quiz game for preschool & ESL. Auto-split your class roster, open numbered chests, and practice English vocabulary.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Treasure Chest Quiz — Free Smartboard Mystery Grid Game',
    description:
      '2 to 4 team classroom smartboard mystery chest game with auto-team roster splitter for preschool & ESL.',
    url: pageUrl,
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function MysteryGridPage() {
  return (
    <SingleGamePlayer
      title="Treasure Chest Quiz (Mystery Grid)"
      badge="2–4 Team Mystery Grid"
      description="Paste your class list to auto-split into 2–4 teams! Students call out numbered treasure chests revealing KinderESL vocabulary cards or surprise power-ups."
      iframeSrc="/games/mystery-grid/index.html"
      tips={[
        'Paste your class roster in the lobby and pick 2, 3, or 4 teams before opening the board.',
        'Students call out a chest number (e.g. "Number 5!") from the carpet.',
        'Watch out for Pirate Steal, Magic Score Swap, +20 Bonus, and Whole-Class Action chests!',
        'Tap Correct (+10 pts) or Try Next Time to automatically rotate to the next team and student.',
      ]}
      worksheets={[
        {
          title: 'Farm Animal Bingo for Preschool',
          href: '/worksheets/farm-animal-bingo-preschool',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/farm-animal-bingo-preschool/farm-animal-bingo-preschool.pdf',
        },
        {
          title: 'Community Helpers Cards and Match',
          href: '/worksheets/community-helpers-cards-and-match',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/community-helpers-cards-and-match/community-helpers-cards-and-match.pdf',
        },
        {
          title: 'Beginning Sounds Clip Cards A–Z',
          href: '/worksheets/beginning-sounds-clip-cards',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/beginning-sounds-clip-cards/beginning-sounds-clip-cards.pdf',
        },
      ]}
    />
  );
}
