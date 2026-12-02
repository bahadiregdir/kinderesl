import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Circle Time Morning Board & Action Wheel — Smartboard Game',
  description:
    'Daily Preschool Circle Time Morning Board (Days, Weather, Feelings) and Spinning Action Wheel for Smartboards.',
  robots: { index: false, follow: false },
};

export default function CircleTimeWheelPage() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950">
      <iframe
        src="/games/circle-time-wheel/index.html"
        title="Circle Time Morning Board & Wheel"
        className="w-full h-full border-0"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
