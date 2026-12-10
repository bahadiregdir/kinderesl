'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  FileText,
  Gamepad2,
  Users,
  Wand2,
} from 'lucide-react';
import { useMyClasses } from '@/context/MyClassesContext';

interface HomeHeroCardsProps {
  worksheetCount: number;
  gameCount: number;
  toolCount: number;
}

export function HomeHeroCards({
  worksheetCount,
  gameCount,
  toolCount,
}: HomeHeroCardsProps) {
  const { classes, openDrawer } = useMyClasses();

  const myClassesSubtitle =
    classes.length > 0
      ? `${classes.length} ${classes.length === 1 ? 'class' : 'classes'} saved · Roster, teams & picker`
      : 'Student roster, team builder & picker (no login)';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
      {/* 1. Worksheets & PDFs */}
      <Link
        href="/worksheets"
        className="group flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs hover:border-[#2E6B6B] hover:shadow-md transition-all"
      >
        <div className="space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#F0F7F7] border border-[#d0e3e3] text-[#2E6B6B] flex items-center justify-center group-hover:scale-105 transition-transform">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 font-heading group-hover:text-[#2E6B6B] transition-colors">
              Worksheets &amp; PDFs
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {worksheetCount} print-ready US Letter &amp; A4 packs
            </p>
          </div>
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#2E6B6B]">
          <span>Explore</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </Link>

      {/* 2. Smartboard Games */}
      <Link
        href="/games"
        className="group flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs hover:border-amber-400 hover:shadow-md transition-all"
      >
        <div className="space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 font-heading group-hover:text-amber-700 transition-colors">
              Smartboard Games
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {gameCount} ad-free interactive classroom games
            </p>
          </div>
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
          <span>Play</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </Link>

      {/* 3. Teaching Tools */}
      <Link
        href="/tools"
        className="group flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all"
      >
        <div className="space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 font-heading group-hover:text-emerald-700 transition-colors">
              Teaching Tools
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {toolCount} custom makers: Name Tracing, Bingo &amp; more
            </p>
          </div>
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
          <span>Discover</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </Link>

      {/* 4. My Classes */}
      <button
        type="button"
        onClick={() => openDrawer('overview')}
        className="group text-left flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer"
      >
        <div className="space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 font-heading group-hover:text-indigo-700 transition-colors">
              My Classes
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {myClassesSubtitle}
            </p>
          </div>
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
          <span>{classes.length > 0 ? 'Open workspace' : 'Get started'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </button>
    </div>
  );
}
