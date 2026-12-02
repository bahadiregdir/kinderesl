import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Treasure Chest Quiz — Mystery Grid Smartboard Game',
  description:
    '2 to 4 Team Mystery Treasure Chest Classroom Smartboard Game with Auto-Team Roster Splitter for Preschool & ESL.',
  robots: { index: false, follow: false },
};

export default function MysteryGridPage() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950">
      <iframe
        src="/games/mystery-grid/index.html"
        title="Treasure Chest Quiz — Mystery Grid Smartboard Game"
        className="w-full h-full border-0"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
