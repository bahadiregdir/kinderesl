'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Monitor,
  Maximize2,
  Sparkles,
  ShieldCheck,
  Play,
  Users,
  Plus,
} from 'lucide-react';
import { useMyClasses } from '@/context/MyClassesContext';

const PORTAL_GAMES = [
  {
    href: '/games/split-screen-race',
    badge: '2-Team Split-Screen Battle',
    title: 'Smartboard Team Race',
    subtitle: 'Tug of War, Rocket Race & Barnyard Sprint',
    desc: 'Two students race side-by-side across 6 KinderESL topics with auto-team roster rotation.',
    thumb: 'https://cdn.kinderesl.com/games/split-screen-race/assets/cover.png',
  },
  {
    href: '/games/mystery-grid',
    badge: '2–4 Team Mystery Grid',
    title: 'Treasure Chest Quiz',
    subtitle: 'Baamboozle-Style Classroom Game',
    desc: 'Pick numbered chests to reveal vocabulary cards or surprise power-ups (Steal, Swap, Bonus, TPR).',
    thumb: 'https://cdn.kinderesl.com/games/mystery-grid/assets/cover.png',
  },
  {
    href: '/games/magic-spotlight',
    badge: 'Speaking & Guessing',
    title: 'Magic Spotlight Reveal',
    subtitle: 'Flashlight Beam & 9 Mystery Tiles',
    desc: 'Sweep a glowing flashlight across the stage or peel away tiles while the class guesses aloud.',
    thumb: 'https://cdn.kinderesl.com/games/magic-spotlight/assets/cover.png',
  },
  {
    href: '/games/circle-time-wheel',
    badge: 'Daily Morning Routine',
    title: 'Circle Time Morning Board & Wheel',
    subtitle: 'Day, Weather, Feelings & TPR Wheel',
    desc: 'Start morning circle time with weather & feelings, then spin the giant wheel for actions or students.',
    thumb: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/cover.png',
  },
  {
    href: '/games/odd-one-out',
    badge: 'Thinking Skills & Sorting',
    title: 'Odd One Out! Challenge',
    subtitle: 'Winter vs Summer, Farm vs Vehicles & Mix',
    desc: 'Spot the picture that does not belong among 4 illustrations and explain why aloud.',
    thumb: '/games/odd-one-out/assets/cover.png',
  },
  {
    href: '/games/cvc-sound-boxes',
    badge: 'Elkonin Phonics',
    title: 'CVC Sound Boxes Builder',
    subtitle: '35 Real CVC Words with Native Audio',
    desc: 'Tap letter tiles into color-coded Elkonin sound boxes to spell cat, dog, sun, pig, and more.',
    thumb: '/games/cvc-sound-boxes/assets/cover.png',
  },
  {
    href: '/games/memory-match',
    badge: 'Memory & Vocabulary',
    title: 'Classroom Memory Match',
    subtitle: 'Picture + Picture or Picture + Word',
    desc: 'Flip 12 or 16 cards across 9 KinderESL topics with native pronunciation on every flip.',
    thumb: '/games/memory-match/assets/cover.png',
  },
  {
    href: '/games/i-spy-hunt',
    badge: 'Visual Search & Listening',
    title: 'Smartboard I Spy Hunt',
    subtitle: '15 or 20 Scattered Pictures',
    desc: 'Scan the colorful board to spot the spoken target picture in Word + Voice or Listening Only mode.',
    thumb: '/games/i-spy-hunt/assets/cover.png',
  },
  {
    href: '/games/bingo-caller',
    badge: 'Classroom Bingo',
    title: 'Smartboard Bingo Caller',
    subtitle: 'Pairs with Printable Bingo Boards',
    desc: 'Draw cards on the Smartboard with native audio and a live tracker while students mark paper sheets.',
    thumb: '/games/bingo-caller/assets/cover.png',
  },
  {
    href: '/games/good-morning-farm',
    badge: 'Pre-K Phonics & Math',
    title: 'Good Morning, Farm! Arcade',
    subtitle: 'Phonics Train, 1–5 Slingshot & Tracing',
    desc: 'Four-in-one interactive barnyard smartboard lesson with animal sounds, counting, letter tracing, and memory.',
    thumb: 'https://cdn.kinderesl.com/clipart-color/farm/cow.png',
    thumbContain: true,
  },
];

export function GamesInteractive() {
  const [smartboardMode, setSmartboardMode] = useState(false);
  const { classes, activeClass, openDrawer } = useMyClasses();

  return (
    <div
      className={
        smartboardMode
          ? 'fixed inset-0 z-50 bg-slate-900 text-white p-4 sm:p-8 overflow-y-auto'
          : ''
      }
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 space-y-8">
        {/* Top Controls Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E6B6B] bg-[#F0F7F7] px-2.5 py-1 rounded">
                <Monitor className="w-3.5 h-3.5" />
                <span>Smartboard &amp; Projector Ready</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Ad-Free Screen</span>
              </span>
            </div>
            <h1
              className={`font-extrabold tracking-tight font-heading ${
                smartboardMode ? 'text-2xl sm:text-3xl text-white' : 'text-3xl sm:text-4xl text-slate-900'
              }`}
            >
              Classroom Interactive Learning Games
            </h1>
            <p className={`text-sm mt-1 ${smartboardMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Choose a smartboard game below to launch its dedicated 16:9 ad-free classroom player.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSmartboardMode((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold shadow-sm transition-all shrink-0"
          >
            <Maximize2 className="w-4 h-4" />
            <span>{smartboardMode ? 'Exit Fullscreen' : 'Smartboard Fullscreen'}</span>
          </button>
        </div>

        {/* MY CLASSES QUICK BAR */}
        <div
          className={`rounded-2xl border p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            smartboardMode
              ? 'bg-slate-800/90 border-slate-700 text-white'
              : 'bg-[#F0F7F7] border-[#cde0e0] text-slate-900'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2E6B6B] text-white flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              {activeClass ? (
                <>
                  <p className="text-sm font-extrabold">
                    Active Class: {activeClass.name}{' '}
                    <span className="font-semibold text-[#2E6B6B]">
                      ({activeClass.students.length} students)
                    </span>
                  </p>
                  <p className={`text-xs ${smartboardMode ? 'text-slate-300' : 'text-slate-600'}`}>
                    {classes.length} saved {classes.length === 1 ? 'class' : 'classes'} ready for 1-click auto-teams &amp; student wheel rotation.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-extrabold">
                    Save Your Class Roster Once for All Smartboard Games
                  </p>
                  <p className={`text-xs ${smartboardMode ? 'text-slate-300' : 'text-slate-600'}`}>
                    Auto-split students into teams and spin the student wheel in 1 click (100% browser-only &amp; COPPA-safe).
                  </p>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold shadow-xs transition-colors shrink-0"
          >
            {activeClass ? <Users className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{activeClass ? 'Manage / Switch Class' : 'Create My Class'}</span>
          </button>
        </div>

        {/* SMARTBOARD GAME PORTAL GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PORTAL_GAMES.map((game) => (
            <Link
              key={game.href}
              href={game.href}
              className={`group rounded-3xl border-2 overflow-hidden shadow-md hover:shadow-xl transition-all flex flex-col ${
                smartboardMode
                  ? 'bg-slate-800 border-slate-700 text-white hover:border-teal-400'
                  : 'bg-white border-slate-200 text-slate-900 hover:border-[#2E6B6B]'
              }`}
            >
              <div className={`relative aspect-video w-full overflow-hidden ${'thumbContain' in game && game.thumbContain ? 'bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900' : 'bg-slate-900'}`}>
                <img
                  src={game.thumb}
                  alt={game.title}
                  className={`w-full h-full group-hover:scale-105 transition-transform duration-300 ${'thumbContain' in game && game.thumbContain ? 'object-contain p-6' : 'object-cover'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-950/85 text-amber-300 text-[11px] font-black uppercase tracking-wider border border-white/20">
                  {game.badge}
                </span>
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 group-hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-lg">
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                  <span>Play Game</span>
                </span>
              </div>
              <div className="p-5 space-y-1.5 flex-1">
                <h2 className="text-lg sm:text-xl font-black tracking-tight group-hover:text-[#2E6B6B]">
                  {game.title}
                </h2>
                <p className="text-xs font-bold text-[#2E6B6B]">{game.subtitle}</p>
                <p
                  className={`text-xs sm:text-sm leading-relaxed ${
                    smartboardMode ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {game.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Teacher Usage Notes */}
        {!smartboardMode && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-xs text-slate-600 space-y-2.5">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2E6B6B]" />
              <span>Smartboard Usage Guidelines for Educators</span>
            </h3>
            <p>
              1. <strong>Projector &amp; Touchscreen Compatibility:</strong> Oversized buttons and
              16:9 widescreen layouts are built for SMART Boards, Promethean panels, tablets, and
              classroom projectors.
            </p>
            <p>
              2. <strong>100% Ad-Free Classroom Screen:</strong> Advertisements are permanently
              disabled across all interactive games so students only focus on circle-time learning.
            </p>
            <p>
              3. <strong>Shared Class Roster:</strong> Paste your student list once in any game and
              it automatically syncs across team battles, mystery chests, and the circle-time wheel.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
