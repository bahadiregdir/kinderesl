import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Magic Spotlight Reveal — Smartboard Guessing Game',
  description:
    'Interactive Flashlight & Mystery Tiles Smartboard Guessing Game for Preschool & ESL.',
  robots: { index: false, follow: false },
};

export default function MagicSpotlightPage() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950">
      <iframe
        src="/games/magic-spotlight/index.html"
        title="Magic Spotlight Reveal"
        className="w-full h-full border-0"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
