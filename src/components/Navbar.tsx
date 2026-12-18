'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  BookOpen,
  Sparkles,
  Search,
  ChevronDown,
  Layers,
  Sparkle,
  FolderHeart,
  PenTool,
  Puzzle,
  Volume2,
  Calendar,
  Compass,
  Gamepad2,
  Users,
  Music,
} from 'lucide-react';
import { useLessonPack } from '@/context/LessonPackContext';
import { useMyClasses } from '@/context/MyClassesContext';
import { TOOL_COUNT } from '@/data/tools';
import { topics } from '@/data/topics';
import { LISTEN_WORD_COUNT } from '@/lib/audio';

type MegaMenuKey = 'printables' | 'tools' | 'play' | 'topics';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<MegaMenuKey | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isChristmasLogo, setIsChristmasLogo] = useState(true);
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { items: packItems, openDrawer } = useLessonPack();
  const { classes: savedClasses, openDrawer: openClassesDrawer } = useMyClasses();

  const openMenu = (key: MegaMenuKey) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveMenu(key);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  };

  // Close menus on outside click or route change
  useEffect(() => {
    setIsChristmasLogo(Date.now() < Date.UTC(2026, 11, 27));
    setActiveMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const navItems: { title: string; href: string; megaKey?: MegaMenuKey }[] = [
    { title: 'Printables', href: '/worksheets', megaKey: 'printables' },
    { title: 'Teacher Tools', href: '/tools', megaKey: 'tools' },
    { title: 'Play & Listen', href: '/games', megaKey: 'play' },
    { title: 'Topics', href: '/topics', megaKey: 'topics' },
    { title: 'Guides', href: '/guides' },
  ];

  const tracingToolsList = [
    { title: 'Name Tracing Generator', href: '/tools/name-tracing' },
    { title: 'Letter Tracing Maker', href: '/tools/letter-tracing' },
    { title: 'Number Tracing Maker', href: '/tools/number-tracing' },
    { title: 'Handwriting Sheet Maker', href: '/tools/handwriting-maker' },
    { title: 'Elkonin Sound Boxes', href: '/tools/sound-boxes-maker' },
    { title: 'CVC Mini-Book Maker', href: '/tools/mini-book-maker' },
    { title: 'Sight Word Maker', href: '/tools/sight-word-maker' },
    { title: 'Sentence Builder', href: '/tools/sentence-builder-maker' },
    { title: 'Do-A-Dot Maker', href: '/tools/dot-marker-maker' },
  ];

  const gameToolsList = [
    { title: 'Picture Bingo Maker', href: '/tools/bingo-maker' },
    { title: 'Flashcard Maker', href: '/tools/flashcard-maker' },
    { title: 'Domino Maker', href: '/tools/domino-maker' },
    { title: 'Clip Cards Maker', href: '/tools/clip-cards-maker' },
    { title: 'I Spy Worksheet Maker', href: '/tools/i-spy-maker' },
    { title: 'Matching Maker', href: '/tools/matching-maker' },
    { title: 'Word Search Maker', href: '/tools/word-search-maker' },
    { title: 'Pattern Maker', href: '/tools/pattern-maker' },
    { title: 'Roll & Graph Maker', href: '/tools/roll-and-graph-maker' },
    { title: 'Certificate Maker', href: '/tools/certificate-maker' },
  ];

  const popularTopicsList = [
    { title: 'Farm Animals', href: '/topics/farm-animals' },
    { title: 'Winter & Snow', href: '/topics/winter' },
    { title: 'Food & Drinks', href: '/topics/food' },
    { title: 'Insects & Bugs', href: '/topics/insects' },
    { title: 'Weather', href: '/topics/weather' },
    { title: 'Clothes', href: '/topics/clothes' },
    { title: 'Family', href: '/topics/family' },
    { title: 'Body Parts', href: '/topics/body' },
    { title: 'Transportation', href: '/topics/transportation' },
    { title: 'Community Helpers', href: '/topics/community-helpers' },
  ];

  const seasonalTopicsList = [
    { title: 'Spring', href: '/topics/spring' },
    { title: 'Summer', href: '/topics/summer' },
    { title: 'Fall & Autumn', href: '/topics/fall' },
    { title: 'Holidays', href: '/topics/holidays' },
  ];

  const subjectsList = [
    { title: 'Alphabet', href: '/worksheets/alphabet' },
    { title: 'Phonics', href: '/worksheets/phonics' },
    { title: 'Numbers & Counting', href: '/worksheets/numbers-counting' },
    { title: 'Shapes & Colors', href: '/worksheets/shapes-colors' },
    { title: 'Vocabulary', href: '/worksheets/vocabulary' },
    { title: 'Thinking Skills', href: '/worksheets/thinking-skills' },
  ];

  const agesList = [
    { title: 'Ages 3–4 (Preschool)', href: '/ages/3-4' },
    { title: 'Ages 4–5 (Pre-K)', href: '/ages/4-5' },
    { title: 'Ages 5–6 (Kindergarten)', href: '/ages/5-6' },
  ];

  const activitiesList = [
    { title: 'Letter & Line Tracing', href: '/activities/tracing' },
    { title: 'Coloring Pages', href: '/activities/coloring' },
    { title: 'Cut & Paste Worksheets', href: '/activities/cut-and-paste' },
    { title: 'Matching Activities', href: '/activities/matching' },
    { title: 'Counting Worksheets', href: '/activities/counting' },
    { title: 'Dot to Dot Worksheets', href: '/activities/dot-to-dot' },
    { title: 'Odd One Out Logic', href: '/activities/odd-one-out' },
    { title: 'ESL Flashcards', href: '/activities/flashcards' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top educator announcement bar */}
      <div className="bg-[#2E6B6B] text-white text-xs py-1.5 px-4 text-center font-medium tracking-wide">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
          <span>Free Printable Educational Resources for Preschool, Kindergarten &amp; ESL Educators</span>
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0 min-w-0">
            <div className="relative shrink-0">
              {isChristmasLogo && (
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 -left-2 w-5 h-5 -rotate-12 z-10 drop-shadow-xs"
                >
                  <path d="M5 14C7 6 13 3 19 6C17 9 16 11 16 14H5Z" fill="#E11D48" />
                  <circle cx="19.5" cy="6.2" r="2.2" fill="#FFFFFF" />
                  <rect x="3.5" y="13.5" width="13.5" height="3.2" rx="1.6" fill="#FFFFFF" />
                </svg>
              )}
              <div className="relative overflow-hidden w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#2E6B6B] flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105">
                {isChristmasLogo ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-1.5 w-1 h-1 rounded-full bg-white/90 animate-logo-snow"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-4 w-1 h-1 rounded-full bg-white/80 animate-logo-snow"
                      style={{ animationDelay: '0.8s' }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-2 w-1 h-1 rounded-full bg-white/90 animate-logo-snow"
                      style={{ animationDelay: '1.6s' }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-6 w-0.5 h-0.5 rounded-full bg-white/80 animate-logo-snow"
                      style={{ animationDelay: '2.2s' }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/25"
                    />
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="w-5 h-5 relative z-10"
                    >
                      <polygon
                        points="12,1.8 13.1,4.1 15.6,4.4 13.8,6.1 14.3,8.6 12,7.3 9.7,8.6 10.2,6.1 8.4,4.4 10.9,4.1"
                        fill="#F2B544"
                      />
                      <polygon points="12,6.2 7.5,12.2 16.5,12.2" fill="#A7F3D0" />
                      <polygon points="12,10 6.2,16.2 17.8,16.2" fill="#6EE7B7" />
                      <polygon points="12,13.5 5,19.8 19,19.8" fill="#34D399" />
                      <rect x="10.8" y="19.8" width="2.4" height="2.6" rx="0.4" fill="#FDE68A" />
                    </svg>
                  </>
                ) : (
                  <BookOpen className="w-4 h-4 text-white" />
                )}
              </div>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 group-hover:text-[#2E6B6B] transition-colors font-heading leading-tight">
                Kinder<span className="text-[#2E6B6B]">ESL</span>
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-tight sm:tracking-wider font-semibold text-slate-500 leading-none">
                Teacher &amp; Parent Resource
              </span>
            </div>
          </Link>

          {/* Desktop 5-Item Nav with Hover + Click Mega Menus */}
          <nav ref={navRef} className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              if (item.megaKey) {
                const isOpen = activeMenu === item.megaKey;
                const isActive =
                  item.megaKey === 'printables'
                    ? pathname === '/worksheets' ||
                      pathname.startsWith('/worksheets/') ||
                      pathname === '/mini-books' ||
                      pathname.startsWith('/mini-books/') ||
                      pathname === '/lesson-plans' ||
                      pathname.startsWith('/lesson-plans/') ||
                      pathname === '/theme-packs' ||
                      pathname.startsWith('/theme-packs/') ||
                      pathname === '/sunday-packs' ||
                      pathname.startsWith('/sunday-packs/')
                    : item.megaKey === 'play'
                      ? pathname === '/games' ||
                        pathname.startsWith('/games/') ||
                        pathname === '/songs' ||
                        pathname.startsWith('/songs/') ||
                        pathname === '/listen' ||
                        pathname.startsWith('/listen/')
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => openMenu(item.megaKey!)}
                    onMouseLeave={scheduleClose}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveMenu(isOpen ? null : item.megaKey!)}
                      className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive || isOpen
                          ? 'bg-[#F0F7F7] text-[#2E6B6B] font-semibold'
                          : 'text-slate-700 hover:text-[#2E6B6B] hover:bg-slate-50'
                      }`}
                      aria-expanded={isOpen}
                    >
                      <span>{item.title}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#2E6B6B]' : 'text-slate-400'
                        }`}
                      />
                    </button>

                    {/* Printables Mega Menu */}
                    {isOpen && item.megaKey === 'printables' && (
                      <div className="absolute left-0 mt-1.5 w-[680px] bg-white rounded-2xl shadow-xl border border-slate-200/90 p-6 grid grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                        {/* By Subject */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-[#2E6B6B]" />
                            <span>By Subject</span>
                          </h4>
                          <ul className="space-y-1.5 text-xs">
                            {subjectsList.map((s) => (
                              <li key={s.href}>
                                <Link
                                  href={s.href}
                                  className="block py-1 px-2 rounded-md text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7] font-medium transition-colors"
                                >
                                  {s.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* By Age */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-[#F2B544]" />
                            <span>By Age Band</span>
                          </h4>
                          <ul className="space-y-1.5 text-xs">
                            {agesList.map((a) => (
                              <li key={a.href}>
                                <Link
                                  href={a.href}
                                  className="block py-1 px-2 rounded-md text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7] font-medium transition-colors"
                                >
                                  {a.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* By Activity */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                            <Sparkle className="w-3.5 h-3.5 text-[#2E6B6B]" />
                            <span>By Activity Type</span>
                          </h4>
                          <ul className="space-y-1.5 text-xs">
                            {activitiesList.map((act) => (
                              <li key={act.href}>
                                <Link
                                  href={act.href}
                                  className="block py-1 px-2 rounded-md text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7] font-medium transition-colors"
                                >
                                  {act.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Featured Printable Formats */}
                        <div className="col-span-3 grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
                          <Link
                            href="/mini-books"
                            className="flex items-start gap-2 p-2.5 rounded-xl bg-[#F0F7F7] hover:bg-[#e3f0f0] border border-[#d6e7e7] transition-colors group"
                          >
                            <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#2E6B6B] shrink-0 shadow-xs">
                              <BookOpen className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-[#2E6B6B] group-hover:underline">
                                Mini Books
                              </div>
                              <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                                1-sheet foldable readers.
                              </p>
                            </div>
                          </Link>
                          <Link
                            href="/lesson-plans"
                            className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200/80 transition-colors group"
                          >
                            <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-emerald-700 shrink-0 shadow-xs">
                              <Layers className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900 group-hover:text-[#2E6B6B] group-hover:underline">
                                Lesson Plans
                              </div>
                              <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                                Ready-to-teach ESL lessons.
                              </p>
                            </div>
                          </Link>
                          <Link
                            href="/theme-packs"
                            className="flex items-start gap-2 p-2.5 rounded-xl bg-indigo-50/70 hover:bg-indigo-50 border border-indigo-200/80 transition-colors group"
                          >
                            <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-indigo-700 shrink-0 shadow-xs">
                              <Sparkles className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900 group-hover:text-[#2E6B6B] group-hover:underline">
                                Theme Packs
                              </div>
                              <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                                All-in-one free bundles.
                              </p>
                            </div>
                          </Link>
                          <Link
                            href="/sunday-packs"
                            className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-50 border border-amber-200/80 transition-colors group"
                          >
                            <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-amber-600 shrink-0 shadow-xs">
                              <Sparkles className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900 group-hover:text-[#2E6B6B] group-hover:underline">
                                Sunday Packs
                              </div>
                              <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                                Weekly curated packs.
                              </p>
                            </div>
                          </Link>
                        </div>

                        {/* Mega Menu Footer */}
                        <div className="col-span-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-500">
                            All early childhood learning resources in standard printable PDF.
                          </span>
                          <Link
                            href="/worksheets"
                            className="text-xs font-bold text-[#2E6B6B] hover:underline"
                          >
                            View all printable worksheets →
                          </Link>
                        </div>
                      </div>
                    )}

                    {/* Play & Listen Dropdown Menu */}
                    {isOpen && item.megaKey === 'play' && (
                      <div className="absolute left-0 mt-1.5 w-[340px] bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 space-y-1.5 animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                        <Link
                          href="/games"
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F0F7F7] transition-colors group"
                        >
                          <div className="w-9 h-9 rounded-lg bg-[#F0F7F7] group-hover:bg-white flex items-center justify-center text-[#2E6B6B] shrink-0">
                            <Gamepad2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 group-hover:text-[#2E6B6B]">
                              Smartboard Games
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                              Interactive classroom games for smartboards &amp; tablets.
                            </p>
                          </div>
                        </Link>
                        <Link
                          href="/songs"
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F0F7F7] transition-colors group"
                        >
                          <div className="w-9 h-9 rounded-lg bg-amber-50 group-hover:bg-white flex items-center justify-center text-amber-600 shrink-0">
                            <Music className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 group-hover:text-[#2E6B6B]">
                              Classroom Songs
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                              Sing-along ESL songs with lyrics &amp; hand motions.
                            </p>
                          </div>
                        </Link>
                        <Link
                          href="/listen"
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F0F7F7] transition-colors group"
                        >
                          <div className="w-9 h-9 rounded-lg bg-[#F0F7F7] group-hover:bg-white flex items-center justify-center text-[#2E6B6B] shrink-0">
                            <Volume2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 group-hover:text-[#2E6B6B]">
                              Picture Sound Library
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                              Tap-to-hear native audio cards ({LISTEN_WORD_COUNT} words).
                            </p>
                          </div>
                        </Link>
                      </div>
                    )}

                    {/* Teacher Tools Mega Menu */}
                    {isOpen && item.megaKey === 'tools' && (
                      <div className="absolute left-0 mt-1.5 w-[520px] bg-white rounded-2xl shadow-xl border border-slate-200/90 p-6 grid grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                        {/* Tracing & Phonics */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                            <PenTool className="w-3.5 h-3.5 text-[#2E6B6B]" />
                            <span>Tracing &amp; Phonics</span>
                          </h4>
                          <ul className="space-y-1 text-xs">
                            {tracingToolsList.map((tool) => (
                              <li key={tool.href}>
                                <Link
                                  href={tool.href}
                                  className="block py-1 px-2 rounded-md text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7] font-medium transition-colors"
                                >
                                  {tool.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Games & Cards */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                            <Puzzle className="w-3.5 h-3.5 text-[#F2B544]" />
                            <span>Games &amp; Cards</span>
                          </h4>
                          <ul className="space-y-1 text-xs">
                            {gameToolsList.map((tool) => (
                              <li key={tool.href}>
                                <Link
                                  href={tool.href}
                                  className="block py-1 px-2 rounded-md text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7] font-medium transition-colors"
                                >
                                  {tool.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Mega Menu Footer */}
                        <div className="col-span-2 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-500">
                            {TOOL_COUNT} free printable PDF makers — no sign-up required.
                          </span>
                          <Link
                            href="/tools"
                            className="text-xs font-bold text-[#2E6B6B] hover:underline"
                          >
                            View all {TOOL_COUNT} teacher tools →
                          </Link>
                        </div>
                      </div>
                    )}

                    {/* Topics & Themes Mega Menu */}
                    {isOpen && item.megaKey === 'topics' && (
                      <div className="absolute left-0 mt-1.5 w-[560px] bg-white rounded-2xl shadow-xl border border-slate-200/90 p-6 grid grid-cols-5 gap-6 animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                        {/* Popular Topics */}
                        <div className="col-span-3 space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-[#2E6B6B]" />
                            <span>Popular ESL Topics</span>
                          </h4>
                          <ul className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                            {popularTopicsList.map((topic) => (
                              <li key={topic.href}>
                                <Link
                                  href={topic.href}
                                  className="block py-1 px-2 rounded-md text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7] font-medium transition-colors"
                                >
                                  {topic.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Monthly Themes & Seasons */}
                        <div className="col-span-2 space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#F2B544]" />
                            <span>Themes &amp; Seasons</span>
                          </h4>
                          <Link
                            href="/preschool-themes"
                            className="block p-2.5 rounded-xl bg-[#F0F7F7] hover:bg-[#e3f0f0] border border-[#d6e7e7] transition-colors"
                          >
                            <div className="text-xs font-bold text-[#2E6B6B]">
                              Monthly Themes
                            </div>
                            <div className="text-[11px] text-slate-600">
                              12-month preschool calendar
                            </div>
                          </Link>
                          <ul className="space-y-1 text-xs">
                            {seasonalTopicsList.map((season) => (
                              <li key={season.href}>
                                <Link
                                  href={season.href}
                                  className="block py-1 px-2 rounded-md text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7] font-medium transition-colors"
                                >
                                  {season.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Mega Menu Footer */}
                        <div className="col-span-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-500">
                            Themed packs with matching audio &amp; printables.
                          </span>
                          <Link
                            href="/topics"
                            className="text-xs font-bold text-[#2E6B6B] hover:underline"
                          >
                            Browse all {topics.length} topics →
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F0F7F7] text-[#2E6B6B] font-semibold'
                      : 'text-slate-700 hover:text-[#2E6B6B] hover:bg-slate-50'
                  }`}
                >
                  {item.title}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons: My Classes, Lesson Pack, Search & Mobile Menu Button */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* My Classes Button */}
            <button
              type="button"
              onClick={openClassesDrawer}
              className="relative inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100/90 hover:bg-[#F0F7F7] hover:text-[#2E6B6B] border border-slate-200/90 transition-colors"
              aria-label="Open My Classes"
              title="My Classes"
            >
              <Users className="w-4 h-4 text-[#2E6B6B]" />
              <span className="hidden sm:inline">Classes</span>
              {savedClasses.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#2E6B6B] text-white text-[10px] font-bold">
                  {savedClasses.length}
                </span>
              )}
            </button>

            {/* My Lesson Pack Button */}
            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#2E6B6B] bg-[#F0F7F7] hover:bg-[#e1efef] border border-[#d0e3e3] transition-colors"
              aria-label="Open My Lesson Pack"
              title="My Lesson Pack"
            >
              <FolderHeart className="w-4 h-4" />
              <span className="hidden sm:inline">Pack</span>
              {packItems.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#2E6B6B] text-white text-[10px] font-bold">
                  {packItems.length}
                </span>
              )}
            </button>

            {/* Quick search button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-1.5 sm:p-2 rounded-lg text-slate-600 hover:text-[#2E6B6B] hover:bg-slate-100 transition-colors"
                aria-label="Search worksheets"
                title="Search worksheets"
              >
                <Search className="w-4 h-4" />
              </button>

              {searchOpen && (
                <form
                  action="/worksheets"
                  method="GET"
                  className="hidden sm:flex absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 items-center gap-2"
                >
                  <Search className="w-4 h-4 text-slate-400 ml-2 shrink-0" />
                  <input
                    type="search"
                    enterKeyHint="search"
                    name="q"
                    aria-label="Search worksheets"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search printables (e.g., Letter A, counting)..."
                    autoFocus
                    className="w-full text-sm py-1.5 px-1 bg-transparent focus:outline-hidden text-slate-800"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 bg-[#2E6B6B] text-white rounded-md text-xs font-bold hover:bg-[#225151] shrink-0"
                  >
                    Search
                  </button>
                </form>
              )}
            </div>

            {/* Mobile menu toggle button */}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(!mobileOpen);
                if (!mobileOpen) setSearchOpen(false);
              }}
              className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors sm:ml-1"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Full-width Mobile Search Bar (when Search icon tapped on < sm screens) */}
      {searchOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-4 py-2.5 shadow-md">
          <form action="/worksheets" method="GET" className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                enterKeyHint="search"
                name="q"
                aria-label="Search worksheets"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search worksheets, phonics, games..."
                autoFocus
                className="w-full pl-9 pr-3 py-2 text-base bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B] text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2.5 bg-[#2E6B6B] text-white rounded-xl text-xs font-bold hover:bg-[#225151] shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-2 text-slate-500 hover:text-slate-800 rounded-lg shrink-0"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 max-h-[80vh] overflow-y-auto">
          {/* Mobile search bar */}
          <form action="/worksheets" method="GET" className="flex items-center gap-2 mb-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                enterKeyHint="search"
                name="q"
                aria-label="Search worksheets"
                placeholder="Search printables..."
                className="w-full pl-9 pr-3 py-2 text-base bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B] text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2.5 bg-[#2E6B6B] text-white rounded-xl text-xs font-bold hover:bg-[#225151] shrink-0"
            >
              Search
            </button>
          </form>

          <div className="space-y-1">
            {[
              { title: 'Printable Worksheets', href: '/worksheets' },
              { title: 'Lesson Plans', href: '/lesson-plans' },
              { title: 'Complete Theme Packs', href: '/theme-packs' },
              { title: 'Foldable Mini Books', href: '/mini-books' },
              { title: 'Sunday Packs', href: '/sunday-packs' },
              { title: 'Teacher Tools', href: '/tools' },
              { title: 'Smartboard Games', href: '/games' },
              { title: 'Classroom Songs', href: '/songs' },
              { title: 'Picture Sound Library', href: '/listen' },
              { title: 'Topics', href: '/topics' },
              { title: 'Guides', href: '/guides' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  pathname === item.href
                    ? 'bg-[#F0F7F7] text-[#2E6B6B]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.title}
              </Link>
            ))}
            <Link
              href="/preschool-themes"
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                pathname === '/preschool-themes'
                  ? 'bg-[#F0F7F7] text-[#2E6B6B]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Monthly Themes
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                pathname === '/about'
                  ? 'bg-[#F0F7F7] text-[#2E6B6B]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              About KinderESL
            </Link>
          </div>

          {/* Quick Subject Links in Mobile */}
          <div className="pt-3 border-t border-slate-100">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3">
              Browse by Subject
            </span>
            <div className="grid grid-cols-2 gap-1.5 mt-2">
              {subjectsList.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-1.5 rounded-md text-xs text-slate-600 hover:bg-[#F0F7F7] hover:text-[#2E6B6B]"
                >
                  {s.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
