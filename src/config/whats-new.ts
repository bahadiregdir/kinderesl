export interface WhatsNewItem {
  /** Bump this ID whenever you publish a new announcement so returning visitors see it once. */
  id: string;
  badge: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  imageUrl: string;
}

export const ACTIVE_WHATS_NEW: WhatsNewItem | null = {
  id: '2026-12-08-five-new-games',
  badge: 'New Games',
  title: '5 New Smartboard Games Added!',
  description:
    'Play Odd One Out, CVC Sound Boxes, Memory Match, I Spy Hunt & Bingo Caller — 100% ad-free.',
  href: '/games',
  ctaLabel: 'Explore All 9 Games',
  imageUrl: 'https://cdn.kinderesl.com/games/odd-one-out/assets/cover.png',
};
