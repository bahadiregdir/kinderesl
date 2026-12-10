export interface PortalGameItem {
  slug: string;
  href: string;
  badge: string;
  title: string;
  subtitle: string;
  desc: string;
  thumb: string;
  supportsStudents: boolean;
  supportsTeams: boolean;
  supportsScoreboard: boolean;
}

export const PORTAL_GAMES: PortalGameItem[] = [
  {
    slug: 'split-screen-race',
    href: '/games/split-screen-race',
    badge: '2-Team Split-Screen Battle',
    title: 'Smartboard Team Race',
    subtitle: 'Tug of War, Rocket Race & Barnyard Sprint',
    desc: 'Two students race side-by-side across 6 KinderESL topics with auto-team roster rotation.',
    thumb: 'https://cdn.kinderesl.com/games/split-screen-race/assets/cover.png',
    supportsStudents: true,
    supportsTeams: true,
    supportsScoreboard: true,
  },
  {
    slug: 'mystery-grid',
    href: '/games/mystery-grid',
    badge: '2–4 Team Mystery Grid',
    title: 'Treasure Chest Quiz',
    subtitle: 'Baamboozle-Style Classroom Game',
    desc: 'Pick numbered chests to reveal vocabulary cards or surprise power-ups (Steal, Swap, Bonus, TPR).',
    thumb: 'https://cdn.kinderesl.com/games/mystery-grid/assets/cover.png',
    supportsStudents: true,
    supportsTeams: true,
    supportsScoreboard: true,
  },
  {
    slug: 'magic-spotlight',
    href: '/games/magic-spotlight',
    badge: 'Speaking & Guessing',
    title: 'Magic Spotlight Reveal',
    subtitle: 'Flashlight Beam & 9 Mystery Tiles',
    desc: 'Sweep a glowing flashlight across the stage or peel away tiles while the class guesses aloud.',
    thumb: 'https://cdn.kinderesl.com/games/magic-spotlight/assets/cover.png',
    supportsStudents: true,
    supportsTeams: true,
    supportsScoreboard: true,
  },
  {
    slug: 'circle-time-wheel',
    href: '/games/circle-time-wheel',
    badge: 'Daily Morning Routine',
    title: 'Circle Time Morning Board & Wheel',
    subtitle: 'Day, Weather, Feelings & TPR Wheel',
    desc: 'Start morning circle time with weather & feelings, then spin the giant wheel for actions or students.',
    thumb: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/cover.png',
    supportsStudents: true,
    supportsTeams: false,
    supportsScoreboard: false,
  },
  {
    slug: 'odd-one-out',
    href: '/games/odd-one-out',
    badge: 'Thinking Skills & Sorting',
    title: 'Odd One Out! Challenge',
    subtitle: 'Winter vs Summer, Farm vs Vehicles & Mix',
    desc: 'Spot the picture that does not belong among 4 illustrations and explain why aloud.',
    thumb: 'https://cdn.kinderesl.com/games/odd-one-out/assets/cover.png',
    supportsStudents: true,
    supportsTeams: true,
    supportsScoreboard: true,
  },
  {
    slug: 'cvc-sound-boxes',
    href: '/games/cvc-sound-boxes',
    badge: 'Elkonin Phonics',
    title: 'CVC Sound Boxes Builder',
    subtitle: '35 Real CVC Words with Native Audio',
    desc: 'Tap letter tiles into color-coded Elkonin sound boxes to spell cat, dog, sun, pig, and more.',
    thumb: 'https://cdn.kinderesl.com/games/cvc-sound-boxes/assets/cover.png',
    supportsStudents: true,
    supportsTeams: false,
    supportsScoreboard: false,
  },
  {
    slug: 'memory-match',
    href: '/games/memory-match',
    badge: 'Memory & Vocabulary',
    title: 'Classroom Memory Match',
    subtitle: 'Picture + Picture or Picture + Word',
    desc: 'Flip 12 or 16 cards across 9 KinderESL topics with native pronunciation on every flip.',
    thumb: 'https://cdn.kinderesl.com/games/memory-match/assets/cover.png',
    supportsStudents: true,
    supportsTeams: true,
    supportsScoreboard: true,
  },
  {
    slug: 'i-spy-hunt',
    href: '/games/i-spy-hunt',
    badge: 'Visual Search & Listening',
    title: 'Smartboard I Spy Hunt',
    subtitle: '15 or 20 Scattered Pictures',
    desc: 'Scan the colorful board to spot the spoken target picture in Word + Voice or Listening Only mode.',
    thumb: 'https://cdn.kinderesl.com/games/i-spy-hunt/assets/cover.png',
    supportsStudents: true,
    supportsTeams: true,
    supportsScoreboard: true,
  },
  {
    slug: 'bingo-caller',
    href: '/games/bingo-caller',
    badge: 'Classroom Bingo',
    title: 'Smartboard Bingo Caller',
    subtitle: 'Pairs with Printable Bingo Boards',
    desc: 'Draw cards on the Smartboard with native audio and a live tracker while students mark paper sheets.',
    thumb: 'https://cdn.kinderesl.com/games/bingo-caller/assets/cover.png',
    supportsStudents: true,
    supportsTeams: false,
    supportsScoreboard: false,
  },
];

export const GAME_COUNT = PORTAL_GAMES.length;
