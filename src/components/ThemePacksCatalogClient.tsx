'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type { ThemePackRecord } from '@/types/theme-pack';
import {
  ArrowRight,
  BookOpen,
  Clock,
  FileText,
  Layers,
  Sparkles,
} from 'lucide-react';

export function ThemePacksCatalogClient({ packs }: { packs: ThemePackRecord[] }) {
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [selectedAge, setSelectedAge] = useState<string>('all');

  const themes = useMemo(() => {
    const set = new Set<string>();
    for (const p of packs) {
      if (p.theme.trim()) set.add(p.theme.trim());
    }
    return Array.from(set).sort();
  }, [packs]);

  const ages = useMemo(() => {
    const set = new Set<string>();
    for (const p of packs) {
      if (p.ageRange.trim()) set.add(p.ageRange.trim());
    }
    return Array.from(set).sort();
  }, [packs]);

  const filtered = useMemo(() => {
    return packs.filter((p) => {
      if (selectedTheme !== 'all' && p.theme.trim() !== selectedTheme) return false;
      if (selectedAge !== 'all' && p.ageRange.trim() !== selectedAge) return false;
      return true;
    });
  }, [packs, selectedTheme, selectedAge]);

  const countResources = (p: ThemePackRecord) =>
    p.relatedLessonPlanSlugs.length +
    p.relatedWorksheetSlugs.length +
    p.relatedMiniBookSlugs.length +
    p.relatedSongSlugs.length +
    p.relatedToolSlugs.length +
    p.relatedGameSlugs.length +
    p.relatedListenSlugs.length;

  if (packs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-3">
        <Layers className="w-8 h-8 text-[#2E6B6B] mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 font-heading">
          Complete Preschool ESL Theme Packs Coming Soon
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Our teaching team is bundling lesson plans, printable worksheets, foldable mini books, classroom songs, audio boards, and games into all-in-one theme packs. Meanwhile, explore our lesson plans and printable worksheets.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/lesson-plans"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#245656] transition-colors"
          >
            <span>Browse Lesson Plans</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/worksheets"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-50 transition-colors"
          >
            <span>Browse Worksheets</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {(themes.length > 0 || ages.length > 1) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {themes.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedTheme('all')}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  selectedTheme === 'all'
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B]/50'
                }`}
              >
                All Themes ({packs.length})
              </button>
              {themes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTheme(t)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize transition-colors ${
                    selectedTheme === t
                      ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B]/50'
                  }`}
                >
                  {t.replace(/-/g, ' ')}
                </button>
              ))}
            </div>
          )}

          {ages.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedAge('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedAge === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                All Ages
              </button>
              {ages.map((age) => (
                <button
                  key={age}
                  type="button"
                  onClick={() => setSelectedAge(age)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedAge === age
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Ages {age}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((pack) => {
          const thumb = pack.coverImageUrl || pack.previewImageUrl;
          const hasPdf = Boolean(pack.packPdfUrl || pack.packPdfA4Url);
          const resourceCount = countResources(pack);
          return (
            <Link
              key={pack.slug}
              href={`/theme-packs/${pack.slug}`}
              className="group rounded-2xl border border-slate-200/90 hover:border-[#2E6B6B] hover:shadow-md transition-all bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] w-full bg-[#FAF8F3] overflow-hidden border-b border-slate-100">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={pack.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F0F7F7] to-slate-50 text-[#2E6B6B] p-4">
                      <Layers className="w-9 h-9" />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        {pack.durationLabel || 'Complete Theme Pack'}
                      </span>
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                    {pack.theme ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F0F7F7]/95 text-[#2E6B6B] border border-[#d0e3e3] capitalize shadow-2xs">
                        <Sparkles className="w-3 h-3 text-[#F2B544]" />
                        <span>{pack.theme.replace(/-/g, ' ')}</span>
                      </span>
                    ) : (
                      <span />
                    )}
                    {hasPdf && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50/95 text-emerald-700 border border-emerald-200 shadow-2xs">
                        <FileText className="w-3 h-3" />
                        <span>Pack PDF</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors font-heading line-clamp-2 leading-snug">
                    {pack.title}
                  </h3>
                  {pack.summary && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {pack.summary}
                    </p>
                  )}

                  {/* Compact Feature Badges from Real Linked Slugs */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {pack.relatedLessonPlanSlugs.length > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                        Lesson Plan
                      </span>
                    )}
                    {pack.relatedMiniBookSlugs.length > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                        Mini Book
                      </span>
                    )}
                    {pack.relatedSongSlugs.length > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/70">
                        Song
                      </span>
                    )}
                    {pack.relatedWorksheetSlugs.length > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                        {pack.relatedWorksheetSlugs.length}{' '}
                        {pack.relatedWorksheetSlugs.length === 1 ? 'Worksheet' : 'Worksheets'}
                      </span>
                    )}
                    {pack.relatedListenSlugs.length > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200/70">
                        Audio
                      </span>
                    )}
                    {pack.relatedGameSlugs.length > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                        Games
                      </span>
                    )}
                    {pack.relatedToolSlugs.length > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/70">
                        Tools
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600 font-medium">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    <span>Ages {pack.ageRange}</span>
                  </span>
                  {pack.pdfPageCount ? (
                    <span className="inline-flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-[#2E6B6B]" />
                      <span>
                        {pack.pdfPageCount}-page PDF
                        {resourceCount > 0 ? ` · ${resourceCount} resources` : ''}
                      </span>
                    </span>
                  ) : resourceCount > 0 ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#2E6B6B]" />
                      <span>{resourceCount} resources</span>
                    </span>
                  ) : null}
                </div>
                <span className="text-[#2E6B6B] font-bold group-hover:underline shrink-0">
                  Open Pack →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
