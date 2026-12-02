import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Sparkles, Monitor, ShieldCheck, ArrowRight, Volume2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { GamesInteractive } from './GamesInteractive';
import { getSiteUrl } from '@/config/site';
import { isAdminAuthenticated } from '@/lib/admin-auth';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/games`;

export const metadata: Metadata = {
  title: 'Classroom Smartboard Educational Games',
  description:
    'Distraction-free, ad-free interactive HTML5 educational games designed for preschool and kindergarten interactive whiteboards and circle time instruction.',
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: 'Classroom Smartboard Educational Games',
    description:
      'Ad-free interactive classroom smartboard learning games for early childhood educators.',
    url: pageUrl,
    type: 'website',
  },
  robots: {
    index: false,
    follow: false,
  },
};

function ComingSoonView() {
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center space-y-6">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F0F7F7] border border-[#d0e3e3] text-[#2E6B6B] text-xs font-bold uppercase tracking-wider">
        <Monitor className="w-4 h-4" />
        <span>Smartboard &amp; Circle Time</span>
      </div>

      <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-heading">
        Classroom Smartboard Games
        <span className="block text-xl sm:text-2xl text-[#2E6B6B] mt-2">
          Coming Soon!
        </span>
      </h1>

      <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
        We are building a collection of 100% ad-free, interactive HTML5 classroom games designed for
        preschool &amp; kindergarten smartboards, circle time, and team play—paired directly with our
        printable PDF worksheets.
      </p>

      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>Ad-Free Classroom Screen • Teacher Controlled • Preschool &amp; ESL Ready</span>
      </div>

      <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/worksheets"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white font-bold text-sm shadow-sm transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          <span>Browse Free Printable Worksheets</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/listen"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-300 hover:border-[#2E6B6B] text-slate-800 font-bold text-sm transition-colors"
        >
          <Volume2 className="w-4 h-4 text-[#2E6B6B]" />
          <span>Open Picture Sound Library</span>
        </Link>
      </div>
    </section>
  );
}

async function GamesGate() {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return <ComingSoonView />;
  }
  return <GamesInteractive />;
}

export default function GamesPage() {
  return (
    <>
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Classroom Smartboard Games' }]} />
        </div>
      </div>
      <Suspense fallback={<ComingSoonView />}>
        <GamesGate />
      </Suspense>
    </>
  );
}
