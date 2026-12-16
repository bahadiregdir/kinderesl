import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getSiteUrl, siteConfig } from '@/config/site';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import { fetchAllWorksheets, fetchSiteSettings } from '@/lib/worksheets-store';
import { fetchPublishedMiniBooks } from '@/lib/mini-books-store';
import { fetchPublishedSongs } from '@/lib/songs-store';
import { toWorksheetCardItem } from '@/lib/worksheet-slim';
import { TOOL_COUNT } from '@/data/tools';
import { GAME_COUNT } from '@/data/games';
import { LISTEN_WORD_COUNT } from '@/lib/audio';
import { getSortedGuides } from '@/data/guides';
import { subjects } from '@/data/subjects';
import { topics } from '@/data/topics';
import { months } from '@/data/months';
import { WorksheetCard } from '@/components/WorksheetCard';
import { AuthorBox } from '@/components/AuthorBox';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { HomeHeroCards } from '@/components/HomeHeroCards';

const siteUrl = getSiteUrl();
const homeTitle = `${siteConfig.name} – Free Printable Preschool & ESL Worksheets`;

export const metadata: Metadata = {
  title: {
    absolute: homeTitle,
  },
  description: siteConfig.description,
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: siteConfig.name,
    title: homeTitle,
    description: siteConfig.description,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: homeTitle,
    description: siteConfig.description,
    images: [DEFAULT_OG_IMAGE.url],
  },
};
import {
  BookOpen,
  Calculator,
  Brain,
  Languages,
  Shapes,
  Sparkles,
  ArrowRight,
  Search,
  CheckCircle2,
  Calendar,
  Layers,
  Volume2,
  Clock,
  Music,
} from 'lucide-react';

export default async function HomePage() {
  const [worksheets, settings, miniBooks, songs] = await Promise.all([
    fetchAllWorksheets(),
    fetchSiteSettings(),
    fetchPublishedMiniBooks(),
    fetchPublishedSongs(),
  ]);
  const allGuides = getSortedGuides();
  const latestGuides = allGuides.slice(0, 4);

  type LatestItem =
    | { kind: 'worksheet'; sortTime: number; worksheet: (typeof worksheets)[number] }
    | { kind: 'minibook'; sortTime: number; book: (typeof miniBooks)[number] }
    | { kind: 'song'; sortTime: number; song: (typeof songs)[number] };

  const latestAdditions: LatestItem[] = [
    ...worksheets.map((worksheet) => ({
      kind: 'worksheet' as const,
      sortTime:
        new Date(worksheet.publishedAt || worksheet.createdAt || worksheet.datePublished).getTime() || 0,
      worksheet,
    })),
    ...miniBooks.map((book) => ({
      kind: 'minibook' as const,
      sortTime: new Date(book.publishedAt || book.createdAt).getTime() || 0,
      book,
    })),
    ...songs.map((song) => ({
      kind: 'song' as const,
      sortTime: new Date(song.publishedAt || song.createdAt).getTime() || 0,
      song,
    })),
  ]
    .sort((a, b) => b.sortTime - a.sortTime)
    .slice(0, 4);

  const latestSet = new Set(
    latestAdditions
      .filter((item): item is Extract<LatestItem, { kind: 'worksheet' }> => item.kind === 'worksheet')
      .map((item) => item.worksheet.slug)
  );

  const showcaseSlugs = [
    'letter-tracing-worksheets-a-to-z',
    'beginning-sounds-clip-cards',
    'counting-1-to-5-ladybug-party',
    'colors-esl-flashcards-preschool',
    'body-parts-flashcards-and-song',
    'visual-schedule-cards-preschool',
    'winter-odd-one-out-visual-discrimination',
    'farm-animals-esl-vocabulary-and-tracing',
  ];
  const bySlug = new Map(worksheets.map((w) => [w.slug, w]));
  const picked = showcaseSlugs
    .map((slug) => bySlug.get(slug))
    .filter((w): w is (typeof worksheets)[number] => Boolean(w))
    .filter((w) => !latestSet.has(w.slug));
  const pickedSet = new Set(picked.map((w) => w.slug));
  const featuredWorksheets = [
    ...picked,
    ...worksheets.filter((w) => !pickedSet.has(w.slug) && !latestSet.has(w.slug)),
  ].slice(0, 8);
  const popularTopics = topics
    .filter((t) => worksheets.some((w) => w.topics.includes(t.slug)))
    .slice(0, 6);

  const getSubjectIcon = (slug: string) => {
    switch (slug) {
      case 'alphabet':
        return <BookOpen className="w-5 h-5 text-[#2E6B6B]" />;
      case 'phonics':
        return <Languages className="w-5 h-5 text-[#2E6B6B]" />;
      case 'numbers-counting':
        return <Calculator className="w-5 h-5 text-[#2E6B6B]" />;
      case 'shapes-colors':
        return <Shapes className="w-5 h-5 text-[#2E6B6B]" />;
      case 'vocabulary':
        return <Languages className="w-5 h-5 text-[#2E6B6B]" />;
      case 'thinking-skills':
        return <Brain className="w-5 h-5 text-[#2E6B6B]" />;
      default:
        return <Layers className="w-5 h-5 text-[#2E6B6B]" />;
    }
  };

  const homeFaqs = [
    {
      question: 'Are all printable worksheets on KinderESL completely free?',
      answer:
        'Yes, 100% free. Every printable PDF can be downloaded directly without membership fees, email opt-ins, or subscriptions. They are licensed for personal home and school classroom instructional use.',
    },
    {
      question: 'What format are the worksheets provided in?',
      answer:
        'Every worksheet is available as a one-click download in both US Letter (8.5×11") and ISO A4 (210×297mm) PDF formats. High-contrast black line art ensures crisp results on standard black-and-white classroom copy machines.',
    },
    {
      question: 'How do these printables support ESL / ELL students?',
      answer:
        'Visual anchors, clear illustrations, animal sound associations, and simple sentence frames help early English learners build vocabulary and phonetic confidence in low-anxiety contexts.',
    },
    {
      question: 'Can I print these worksheets for all the students in my classroom?',
      answer:
        'Yes. You are fully permitted to print as many copies as needed for your classroom students, tutoring sessions, or homeschooling children.',
    },
  ];

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#F0F7F7] via-[#F8FAFC] to-white border-b border-slate-200/80 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content Column (6 cols) */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#2E6B6B] border border-[#d0e3e3] shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
                <span>100% Free · No Sign-Up Required</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.12] font-heading">
                Everything You Need to Teach English to{' '}
                <span className="text-[#2E6B6B]">Young Learners.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl font-normal">
                Print-ready PDFs, ad-free interactive classroom games, custom worksheet makers, and instant class management—built for preschool, kindergarten, and early ESL teachers.
              </p>

              {/* Search Box */}
              <form action="/worksheets" method="GET" className="max-w-xl">
                <div className="relative flex items-center">
                  <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type="text"
                    name="q"
                    aria-label="What are you teaching today?"
                    placeholder="What are you teaching today?"
                    className="w-full h-14 pl-12 pr-28 text-sm sm:text-base bg-white border border-slate-300 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B] focus:border-[#2E6B6B] shadow-sm text-slate-800 placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 px-5 py-2.5 text-xs sm:text-sm font-bold bg-[#2E6B6B] hover:bg-[#225151] text-white rounded-xl transition-colors shadow-xs"
                  >
                    Search
                  </button>
                </div>
              </form>

              {/* Quick Discovery Pills: Listen & Learn, Sunday Packs, Topics */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/listen"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F0F7F7] text-slate-700 hover:text-[#2E6B6B] font-bold text-xs border border-slate-200 hover:border-[#2E6B6B]/40 shadow-2xs transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#2E6B6B]" />
                  <span>Listen &amp; Learn ({LISTEN_WORD_COUNT} Audio Words)</span>
                </Link>
                <Link
                  href="/sunday-packs"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-800 font-bold text-xs border border-slate-200 hover:border-amber-300 shadow-2xs transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  <span>Sunday Packs</span>
                </Link>
                <Link
                  href="/topics"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs border border-slate-200 shadow-2xs transition-colors"
                >
                  <span>Browse Topics</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
              </div>

              {/* Key Trust Signals */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-slate-500 font-medium pt-1">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>100% Free PDF downloads</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>US Letter &amp; A4 PDFs</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Browser-private, no login</span>
                </span>
              </div>
            </div>

            {/* Right Feature Cards Column (6 cols) */}
            <div className="lg:col-span-6">
              <HomeHeroCards
                worksheetCount={worksheets.length}
                gameCount={GAME_COUNT}
                toolCount={TOOL_COUNT}
              />
            </div>
          </div>

          {/* Popular Subjects Horizontal Strip */}
          <div className="mt-14 pt-8 border-t border-slate-200/70">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-700 font-heading">
                Popular subjects:
              </span>
              <Link
                href="/worksheets"
                className="text-xs font-semibold text-[#2E6B6B] hover:underline"
              >
                All subjects →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {subjects.map((s) => (
                <Link
                  key={s.slug}
                  href={`/worksheets/${s.slug}`}
                  className="group flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200/90 hover:border-[#2E6B6B] hover:shadow-xs transition-all"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#F0F7F7] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    {getSubjectIcon(s.slug)}
                  </div>
                  <span className="text-xs font-bold text-slate-800 group-hover:text-[#2E6B6B] transition-colors truncate">
                    {s.shortTitle}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Subject Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
              Browse by subject
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Foundational learning areas designed for preschool, kindergarten, and ESL instruction.
            </p>
          </div>
          <Link
            href="/worksheets"
            className="text-xs font-bold text-[#2E6B6B] hover:underline inline-flex items-center gap-1"
          >
            <span>View all subjects</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((sub) => (
            <Link
              key={sub.slug}
              href={`/worksheets/${sub.slug}`}
              className="group p-6 rounded-2xl border border-slate-200/90 hover:border-[#2E6B6B] hover:shadow-md transition-all bg-white flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#F0F7F7] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  {getSubjectIcon(sub.slug)}
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors mb-2 font-heading">
                  {sub.shortTitle}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {sub.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                <span>{sub.targetAges}</span>
                <span className="text-[#2E6B6B] font-bold group-hover:translate-x-0.5 transition-transform">
                  Explore →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Free Educator Tool Spotlight + Just Added Latest Printables */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="rounded-2xl bg-linear-to-r from-[#2E6B6B] to-[#235353] text-white p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 text-[#FDE68A]">
              <Sparkles className="w-3 h-3" />
              <span>{TOOL_COUNT} Free Classroom Tools · Browser-Private PDF</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight font-heading">
              Free Flashcards, Patterns, Mini-Books, I Spy &amp; Tracing PDF Makers
            </h2>
            <p className="text-xs sm:text-sm text-teal-50/90 leading-relaxed">
              Create personalized name sheets, A–Z letters, 0–20 Ten-Frame numbers, sight words, Elkonin sound boxes, CVC decodable mini-books, picture flashcards, cut-and-paste patterns, picture dominoes, I Spy, matching, word searches, clip cards, or picture bingo—US Letter &amp; A4 ready.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/tools/pattern-maker"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white text-[#2E6B6B] hover:bg-teal-50 text-xs font-bold shadow-xs transition-colors"
            >
              <span>Pattern Maker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/tools/mini-book-maker"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition-colors"
            >
              <span>Mini-Books</span>
            </Link>
            <Link
              href="/tools/domino-maker"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition-colors"
            >
              <span>Dominoes</span>
            </Link>
            <Link
              href="/tools/flashcard-maker"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition-colors"
            >
              <span>Flashcards</span>
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F2B544] hover:bg-[#e5a633] text-slate-900 text-xs font-bold transition-colors"
            >
              <span>All {TOOL_COUNT} Tools</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/listen"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition-colors"
            >
              <span>Sound Library ({LISTEN_WORD_COUNT})</span>
            </Link>
          </div>
        </div>

        <div>
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                  New
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
                  Just Added · Latest Resources
                </h2>
              </div>
              <p className="text-sm text-slate-600">
                Freshly published worksheets, foldable mini books, and classroom songs ready for your class.
              </p>
            </div>
            <Link
              href="/worksheets"
              className="text-xs font-bold text-[#2E6B6B] hover:underline inline-flex items-center gap-1"
            >
              <span>Browse all {worksheets.length} printables</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {latestAdditions.map((item) => {
              if (item.kind === 'worksheet') {
                return (
                  <WorksheetCard
                    key={`ws-${item.worksheet.slug}`}
                    worksheet={toWorksheetCardItem(item.worksheet)}
                  />
                );
              }

              if (item.kind === 'minibook') {
                const { book } = item;
                const thumb = book.coverImage || book.previewImage;
                return (
                  <Link
                    key={`mb-${book.slug}`}
                    href={`/mini-books/${book.slug}`}
                    className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/80 hover:border-[#2E6B6B] hover:shadow-lg transition-all duration-200 overflow-hidden"
                  >
                    <div className="relative aspect-[1224/1584] bg-[#FAF8F3] overflow-hidden border-b border-slate-100">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={book.title}
                          loading="lazy"
                          className="w-full h-full object-contain p-3 group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#2E6B6B]">
                          <BookOpen className="w-10 h-10" />
                        </div>
                      )}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 pointer-events-none">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs">
                          Mini Book
                        </span>
                        {book.theme && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/95 text-slate-700 shadow-xs border border-slate-200 capitalize">
                            {book.theme.replace(/-/g, ' ')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col flex-1 p-4">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors line-clamp-2 mb-2 font-heading leading-snug">
                        {book.title}
                      </h3>
                      <div className="mt-auto pt-2 text-xs text-slate-500 font-medium flex items-center justify-between gap-2">
                        <span>Ages {book.ageRange || '3-6'} · 1-Sheet</span>
                        <span className="text-[#2E6B6B] font-bold">Print &amp; Fold →</span>
                      </div>
                    </div>
                  </Link>
                );
              }

              const { song } = item;
              const thumb =
                song.coverImageUrl?.trim() ||
                (song.youtubeId
                  ? `https://i.ytimg.com/vi/${encodeURIComponent(song.youtubeId)}/hqdefault.jpg`
                  : '');
              return (
                <Link
                  key={`song-${song.slug}`}
                  href={`/songs/${song.slug}`}
                  className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/80 hover:border-[#2E6B6B] hover:shadow-lg transition-all duration-200 overflow-hidden"
                >
                  <div className="relative aspect-[1224/1584] bg-gradient-to-b from-[#F0F7F7] to-slate-50 overflow-hidden border-b border-slate-100 flex flex-col items-center justify-center p-4 gap-3">
                    <div className="relative aspect-video w-full rounded-xl overflow-hidden shadow-sm border border-slate-200/80 bg-slate-100">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={song.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#2E6B6B]">
                          <Music className="w-8 h-8" />
                        </div>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white text-slate-700 border border-slate-200 shadow-xs">
                      <Music className="w-3 h-3 text-amber-600" />
                      <span>Lyrics &amp; Hand Motions</span>
                    </span>
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 pointer-events-none">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 shadow-xs">
                        Classroom Song
                      </span>
                      {song.topic && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/95 text-slate-700 shadow-xs border border-slate-200 capitalize">
                          {song.topic.replace(/-/g, ' ')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col flex-1 p-4">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors line-clamp-2 mb-2 font-heading leading-snug">
                      {song.title}
                    </h3>
                    <div className="mt-auto pt-2 text-xs text-slate-500 font-medium flex items-center justify-between gap-2">
                      <span>Ages {song.ageRange || '3-6'} · Circle Time</span>
                      <span className="text-[#2E6B6B] font-bold">Sing &amp; Motions →</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Worksheets Grid */}
      <section className="bg-slate-50 border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
                Featured Worksheets
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Ready-to-print resources available in both US Letter &amp; A4 formats for crisp classroom printing worldwide.
              </p>
            </div>
            <Link
              href="/worksheets"
              className="text-xs font-bold text-[#2E6B6B] hover:underline inline-flex items-center gap-1"
            >
              <span>See full catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredWorksheets.map((ws) => (
              <WorksheetCard key={ws.slug} worksheet={toWorksheetCardItem(ws)} />
            ))}
          </div>
        </div>
      </section>

      {/* Isolated AdSlot Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdUnit slotType="in-content" />
      </div>

      {/* Classroom Smartboard Games Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#163838] to-slate-900 p-6 sm:p-10 text-white shadow-xl border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/10 text-teal-200 border border-white/15">
                <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
                <span>Ad-Free Interactive Whiteboard Games</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading text-white">
                Classroom Smartboard Games
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Launch 100% ad-free HTML5 games built for smartboards, circle time, and ESL team play—with 1-click My Classes roster loading.
              </p>
            </div>
            <Link
              href="/games"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-900 font-extrabold text-xs sm:text-sm shadow-sm transition-colors shrink-0 self-start sm:self-auto"
            >
              <span>Play All {GAME_COUNT} Smartboard Games</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                href: '/games/split-screen-race',
                badge: '2-Team Race',
                title: 'Smartboard Team Race',
                desc: 'Side-by-side multi-touch split-screen vocabulary race.',
                cover: 'https://cdn.kinderesl.com/games/split-screen-race/assets/cover.png',
              },
              {
                href: '/games/mystery-grid',
                badge: '2–4 Teams',
                title: 'Treasure Chest Quiz',
                desc: 'Open numbered chests for flashcards & surprise power-ups.',
                cover: 'https://cdn.kinderesl.com/games/mystery-grid/assets/cover.png',
              },
              {
                href: '/games/magic-spotlight',
                badge: 'Speaking',
                title: 'Magic Spotlight Reveal',
                desc: 'Sweep a flashlight beam or peel tiles to guess the picture.',
                cover: 'https://cdn.kinderesl.com/games/magic-spotlight/assets/cover.png',
              },
              {
                href: '/games/circle-time-wheel',
                badge: 'Morning Routine',
                title: 'Circle Time Wheel',
                desc: 'Day, weather, feelings board & spinning TPR action wheel.',
                cover: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/cover.png',
              },
            ].map((game) => (
              <Link
                key={game.href}
                href={game.href}
                className="group rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-teal-300/50 overflow-hidden transition-all flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-slate-800 overflow-hidden">
                  <Image
                    src={game.cover}
                    alt={`${game.title} smartboard game preview`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 text-teal-200 text-[10px] font-bold uppercase tracking-wider">
                    {game.badge}
                  </span>
                </div>
                <div className="p-4 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-teal-200 transition-colors font-heading">
                      {game.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                      {game.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F2B544] pt-2.5">
                    <span>Play Now</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Monthly Themes Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
              Monthly Themes
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Seasonal themes and vocabulary collections organized for preschool calendar units.
            </p>
          </div>
          <Link
            href="/preschool-themes"
            className="text-xs font-bold text-[#2E6B6B] hover:underline inline-flex items-center gap-1"
          >
            <span>View 12-month calendar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 12 Months Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {months.map((m) => (
            <Link
              key={m.slug}
              href={`/preschool-themes/${m.slug}`}
              className="p-3.5 rounded-xl border border-slate-200/80 hover:border-[#2E6B6B] hover:bg-[#F0F7F7]/50 bg-white transition-all text-center group"
            >
              <div className="text-[11px] font-bold text-[#2E6B6B] uppercase tracking-wider mb-0.5">
                {m.season}
              </div>
              <div className="text-sm font-bold text-slate-900 group-hover:text-[#2E6B6B] font-heading">
                {m.name}
              </div>
            </Link>
          ))}
        </div>

        {/* Popular Topics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {popularTopics.map((t) => (
            <Link
              key={t.slug}
              href={`/topics/${t.slug}`}
              className="group p-5 rounded-xl border border-slate-200 hover:border-[#2E6B6B] hover:shadow-sm transition-all bg-white flex flex-col justify-between"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors mb-1.5 font-heading">
                  {t.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {t.description}
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#2E6B6B] font-bold">
                <span>View Printables</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Teaching Guides Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                Playbooks
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
                Latest Teaching Guides
              </h2>
            </div>
            <p className="text-sm text-slate-600">
              Research-informed classroom routines, pacing comparisons, and printable pairings for preschool &amp; ESL teachers.
            </p>
          </div>
          <Link
            href="/guides"
            className="text-xs font-bold text-[#2E6B6B] hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>Browse all {allGuides.length} guides</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group rounded-2xl border border-slate-200/80 hover:border-[#2E6B6B] hover:shadow-md transition-all bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[1200/630] w-full overflow-hidden bg-[#FAF8F3] border-b border-slate-100">
                  <Image
                    src={`/images/guides/${guide.slug}.png`}
                    alt={`${guide.title} — ${guide.category}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-[#2E6B6B]">
                      {guide.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                      <Clock className="w-3 h-3" />
                      <span>{guide.readingTime}</span>
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors font-heading line-clamp-2 leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {guide.description}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4 pt-1 flex items-center justify-between text-xs font-bold text-[#2E6B6B]">
                <span>Read guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Author & Mission Section */}
      <section className="bg-slate-50 border-t border-slate-200/80 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
              Created by Educators for Early Learners
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl mx-auto">
              KinderESL printables are crafted with high-contrast lines, directional stroke guides, and clear pictorial anchors for preschool and ESL classrooms.
            </p>
          </div>

          <AuthorBox isCompact={false} author={settings.author} />
        </div>
      </section>

      {/* Weekly Theme Pack Lead Magnet */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <NewsletterBox source="homepage" />
      </section>

      {/* Educator FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <FAQAccordion items={homeFaqs} title="Preschool & Kindergarten Curriculum FAQ" />
      </section>
    </div>
  );
}
