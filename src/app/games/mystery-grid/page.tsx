import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';

export const metadata: Metadata = {
  title: 'Treasure Chest Quiz — Mystery Grid Smartboard Game',
  description:
    '2 to 4 Team Mystery Treasure Chest Classroom Smartboard Game with Auto-Team Roster Splitter for Preschool & ESL.',
  robots: { index: false, follow: false },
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
          pdfHref: '/worksheets/farm-animal-bingo-preschool/farm-animal-bingo-preschool.pdf',
        },
        {
          title: 'Community Helpers Cards and Match',
          href: '/worksheets/community-helpers-cards-and-match',
          pdfHref: '/worksheets/community-helpers-cards-and-match/community-helpers-cards-and-match.pdf',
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
