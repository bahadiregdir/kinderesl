import type { Metadata } from 'next';
import { SingleGamePlayer } from '@/components/games/SingleGamePlayer';
import { getSiteUrl } from '@/config/site';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games/circle-time-wheel`;

export const metadata: Metadata = {
  title: 'Circle Time Morning Board & Action Wheel — Free Smartboard Game',
  description:
    'Free interactive preschool circle time smartboard: check day, weather, and feelings, then spin the giant wheel for TPR actions, farm animals, or student turns.',
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Circle Time Morning Board & Action Wheel — Free Smartboard Game',
    description:
      'Daily preschool circle time smartboard (days, weather, feelings) and spinning TPR action wheel.',
    url: pageUrl,
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function CircleTimeWheelPage() {
  return (
    <SingleGamePlayer
      title="Circle Time Morning Board & Action Wheel"
      badge="Daily Morning Routine"
      description="Check today's day, weather, and feelings together on the Smartboard, then spin the giant wheel for TPR class actions, farm animals, or picking the next student helper."
      iframeSrc="/games/circle-time-wheel/index.html"
      tips={[
        'Start every morning meeting by tapping today’s day, weather, and how students feel.',
        'Use TPR Actions mode to get the whole class moving together (Stand Up, Clap, Jump, Listen).',
        'Switch to Pick Student mode to spin the wheel using the class roster you saved in other games!',
      ]}
      worksheets={[
        {
          title: 'Circle Time Board: Day and Weather',
          href: '/worksheets/circle-time-board-day-and-weather',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/circle-time-board-day-and-weather/circle-time-board-day-and-weather.pdf',
        },
        {
          title: 'Feelings Cards for Circle Time',
          href: '/worksheets/feelings-cards-for-circle-time',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/feelings-cards-for-circle-time/feelings-cards-for-circle-time.pdf',
        },
        {
          title: 'TPR Classroom Command Cards (ESL)',
          href: '/worksheets/tpr-classroom-command-cards-esl',
          pdfHref: 'https://cdn.kinderesl.com/worksheets/tpr-classroom-command-cards-esl/tpr-classroom-command-cards-esl.pdf',
        },
      ]}
    />
  );
}
