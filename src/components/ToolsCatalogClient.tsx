'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Blocks,
  BookOpen,
  BookOpenText,
  CircleDot,
  Dices,
  Gift,
  GitCompareArrows,
  Grid2X2Check,
  Grid3X3,
  Hash,
  Images,
  Palette,
  PenTool,
  RectangleHorizontal,
  Repeat,
  Scissors,
  Search,
  Sparkles,
  Tag,
  Type,
  X,
} from 'lucide-react';

export type ToolIconName =
  | 'PenTool'
  | 'Type'
  | 'Hash'
  | 'BookOpenText'
  | 'Images'
  | 'Search'
  | 'GitCompareArrows'
  | 'Grid2X2Check'
  | 'Scissors'
  | 'Grid3X3'
  | 'Repeat'
  | 'BookOpen'
  | 'Blocks'
  | 'RectangleHorizontal'
  | 'Dices'
  | 'CircleDot'
  | 'Award'
  | 'Gift'
  | 'Palette'
  | 'Tag';

export type ToolCategory =
  | 'all'
  | 'holidays-celebrations'
  | 'alphabet-writing'
  | 'phonics-reading'
  | 'math-logic'
  | 'vocabulary-esl';

export type ToolUseCase =
  | 'all'
  | 'table-centers'
  | 'whole-class'
  | 'fine-motor'
  | 'awards-cards';

export type ToolSortMode = 'featured' | 'newest' | 'az';

export interface ToolCatalogItem {
  href: string;
  badge: string;
  title: string;
  description: string;
  features: string[];
  cta: string;
  iconName: ToolIconName;
  category: Exclude<ToolCategory, 'all'>;
  useCase: Exclude<ToolUseCase, 'all'>;
  orderIndex: number; // higher = newer
  featuredRank: number; // lower = shown earlier in featured mode
  isNew?: boolean;
  tags: string[];
}

const ICON_MAP: Record<ToolIconName, React.ComponentType<{ className?: string }>> = {
  PenTool,
  Type,
  Hash,
  BookOpenText,
  Images,
  Search,
  GitCompareArrows,
  Grid2X2Check,
  Scissors,
  Grid3X3,
  Repeat,
  BookOpen,
  Blocks,
  RectangleHorizontal,
  Dices,
  CircleDot,
  Award,
  Gift,
  Palette,
  Tag,
};

const CATEGORY_OPTIONS: Array<{ id: ToolCategory; label: string }> = [
  { id: 'all', label: 'All Topics' },
  { id: 'holidays-celebrations', label: 'Holidays & Seasonal' },
  { id: 'alphabet-writing', label: 'Alphabet & Writing' },
  { id: 'phonics-reading', label: 'Phonics & Reading' },
  { id: 'math-logic', label: 'Math & Logic' },
  { id: 'vocabulary-esl', label: 'Vocabulary & ESL' },
];

const USE_CASE_OPTIONS: Array<{ id: ToolUseCase; label: string }> = [
  { id: 'all', label: 'All Uses' },
  { id: 'table-centers', label: 'Table Centers' },
  { id: 'whole-class', label: 'Whole Class & Games' },
  { id: 'fine-motor', label: 'Fine Motor & Cut/Glue' },
  { id: 'awards-cards', label: 'Cards & Awards' },
];

export function ToolsCatalogClient({ tools }: { tools: ToolCatalogItem[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ToolCategory>('all');
  const [useCase, setUseCase] = useState<ToolUseCase>('all');
  const [sortMode, setSortMode] = useState<ToolSortMode>('featured');

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    const matched = tools.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (useCase !== 'all' && t.useCase !== useCase) return false;

      if (tokens.length > 0) {
        const haystack = [
          t.title,
          t.badge,
          t.description,
          ...t.features,
          ...t.tags,
        ]
          .join(' ')
          .toLowerCase();
        return tokens.every((tok) => haystack.includes(tok));
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortMode === 'newest') return b.orderIndex - a.orderIndex;
      if (sortMode === 'az') return a.title.localeCompare(b.title);
      return a.featuredRank - b.featuredRank;
    });
  }, [tools, query, category, useCase, sortMode]);

  const hasActiveFilters =
    query.trim() !== '' || category !== 'all' || useCase !== 'all';

  function resetAll() {
    setQuery('');
    setCategory('all');
    setUseCase('all');
  }

  return (
    <div className="space-y-6">
      {/* Search + Sort + Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools (e.g., Santa, phonics, tracing, bingo, cut & paste)..."
              aria-label="Search teacher tools"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]/20 focus:border-[#2E6B6B]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="tools-sort" className="text-xs font-bold text-slate-600 whitespace-nowrap">
              Sort by:
            </label>
            <select
              id="tools-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as ToolSortMode)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2E6B6B]"
            >
              <option value="featured">Featured &amp; Seasonal</option>
              <option value="newest">Newest Added</option>
              <option value="az">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Topic chips */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
              Topic:
            </span>
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCategory(opt.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  category === opt.id
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#2E6B6B]/50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
              Use Case:
            </span>
            {USE_CASE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setUseCase(opt.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  useCase === opt.id
                    ? 'bg-[#F0F7F7] text-[#2E6B6B] border-[#2E6B6B]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span>
            Showing <strong className="text-slate-800">{filteredTools.length}</strong> of{' '}
            {tools.length} free tools
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="font-bold text-[#2E6B6B] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filteredTools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">
            No matching tools found for your current filters.
          </p>
          <p className="text-xs text-slate-600">
            Try clearing your search or switching back to All Topics.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#245656] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTools.map((tool) => {
            const Icon = ICON_MAP[tool.iconName] || Sparkles;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group p-6 sm:p-8 rounded-2xl border border-slate-200/90 hover:border-[#2E6B6B] hover:shadow-md transition-all bg-white flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#F0F7F7] border border-[#d0e3e3] text-[#2E6B6B] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {tool.isNew && (
                        <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                          New
                        </span>
                      )}
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#2E6B6B] bg-[#F0F7F7] px-2.5 py-1 rounded-full border border-[#d0e3e3]">
                        {tool.badge}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors font-heading">
                      {tool.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tool.features.map((feat) => (
                      <span
                        key={feat}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-700"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-[#2E6B6B]">
                  <span>{tool.cta}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
