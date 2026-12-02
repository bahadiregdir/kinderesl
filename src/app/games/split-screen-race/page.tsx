import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Smartboard Team Race — Split-Screen HTML5 Classroom Game',
  description:
    '2-Team Split-Screen HTML5 Smartboard Race Game for Preschool & ESL Classrooms.',
  robots: { index: false, follow: false },
};

export default function SplitScreenRacePage() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950">
      <iframe
        src="/games/split-screen-race/index.html"
        title="Smartboard Team Race"
        className="w-full h-full border-0"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
