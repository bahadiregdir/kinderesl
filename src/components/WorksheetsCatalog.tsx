'use client';

import React, { useState, useMemo, useTransition, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  SubjectFilterOption,
  SubjectMeta,
  Worksheet,
  WorksheetCatalogItem,
} from '@/types/worksheet';
import { WorksheetCard } from '@/components/WorksheetCard';
import { trackEvent } from '@/lib/analytics';
import { filterWorksheets } from '@/lib/worksheet-filter';
import { smartSearch, type SearchIndexItem } from '@/lib/smart-search';
import { FeedbackTrigger } from '@/components/FeedbackTrigger';
import {
  Search,
  X,
  SlidersHorizontal,
  BookOpen,
  Wrench,
  Gamepad2,
  Volume2,
  Layers,
  ArrowRight,
  Sparkles,
  Music,
} from 'lucide-react';

interface WorksheetsCatalogProps {
  worksheets: Array<Worksheet | WorksheetCatalogItem>;
  subjects: Array<SubjectMeta | SubjectFilterOption>;
  extraSearchResources?: SearchIndexItem[];
  initialQuery?: string;
  initialSubject?: string;
  initialActivity?: string;
  initialAge?: string;
}

export function WorksheetsCatalog({
  worksheets,
  subjects,
  extraSearchResources = [],
  initialQuery = '',
  initialSubject = '',
  initialActivity = '',
  initialAge = '',
}: WorksheetsCatalogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedSubject, setSelectedSubject] = useState(initialSubject);
  const [selectedActivity, setSelectedActivity] = useState(initialActivity);
  const [selectedAge, setSelectedAge] = useState(initialAge);
  const filteredCountRef = useRef(worksheets.length);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearchQuery(params.get('q') || '');
    setSelectedSubject(params.get('subject') || '');
    setSelectedActivity(params.get('activity') || '');
    setSelectedAge(params.get('age') || '');
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;
    const timer = setTimeout(() => {
      trackEvent('catalog_search', { query: trimmed });
      fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'search',
          query: trimmed,
          resultCount: filteredCountRef.current,
        }),
        keepalive: true,
      }).catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const updateUrlParams = (q: string, subject: string, activity: string, age: string) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (subject) params.set('subject', subject);
    if (activity) params.set('activity', activity);
    if (age) params.set('age', age);

    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    });
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    updateUrlParams(val, selectedSubject, selectedActivity, selectedAge);
  };

  const handleSubjectChange = (slug: string) => {
    const next = selectedSubject === slug ? '' : slug;
    setSelectedSubject(next);
    updateUrlParams(searchQuery, next, selectedActivity, selectedAge);
  };

  const handleActivityChange = (act: string) => {
    const next = selectedActivity === act ? '' : act;
    setSelectedActivity(next);
    updateUrlParams(searchQuery, selectedSubject, next, selectedAge);
  };

  const handleAgeChange = (age: string) => {
    const next = selectedAge === age ? '' : age;
    setSelectedAge(next);
    updateUrlParams(searchQuery, selectedSubject, selectedActivity, next);
  };

  const handleClearAll = () => {
    setSearchQuery('');
    setSelectedSubject('');
    setSelectedActivity('');
    setSelectedAge('');
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  };

  const smartResult = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return null;
    return smartSearch(trimmed, worksheets, extraSearchResources);
  }, [searchQuery, worksheets, extraSearchResources]);

  const matchingResources = useMemo(() => {
    if (!smartResult || selectedSubject || selectedActivity || selectedAge) return [];
    return smartResult.resources.slice(0, 6);
  }, [smartResult, selectedSubject, selectedActivity, selectedAge]);

  const filteredWorksheets = useMemo(() => {
    return filterWorksheets(worksheets, {
      q: searchQuery,
      subject: selectedSubject,
      activity: selectedActivity,
      age: selectedAge,
    });
  }, [worksheets, searchQuery, selectedSubject, selectedActivity, selectedAge]);

  filteredCountRef.current = filteredWorksheets.length + matchingResources.length;

  const fallbackSuggestions = useMemo(() => {
    if (filteredWorksheets.length > 0 || matchingResources.length > 0) return null;
    if (smartResult?.fallback) return smartResult.fallback;
    const emptyRes = smartSearch('__fallback_none__');
    return emptyRes.fallback;
  }, [filteredWorksheets.length, matchingResources.length, smartResult]);

  const hasActiveFilters = Boolean(
    searchQuery || selectedSubject || selectedActivity || selectedAge
  );

  const activityOptions = [
    { value: 'tracing', label: 'Tracing' },
    { value: 'coloring', label: 'Coloring' },
    { value: 'cut-and-paste', label: 'Cut & Paste' },
    { value: 'counting', label: 'Counting' },
    { value: 'dot-to-dot', label: 'Dot to Dot' },
    { value: 'matching', label: 'Matching' },
    { value: 'odd-one-out', label: 'Odd One Out' },
  ];

  const ageOptions = [
    { value: '3-4', label: 'Ages 3–4' },
    { value: '4-5', label: 'Ages 4–5' },
    { value: '5-6', label: 'Ages 5–6' },
  ];

  return (
    <div className="space-y-8">
      {/* Search & Filter Toolbar */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
        {/* Search Input Bar */}
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search worksheets by letter, number, theme, or skill (e.g. Letter A, counting)..."
            className="w-full pl-11 pr-10 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B] focus:border-[#2E6B6B] text-slate-800 placeholder-slate-400 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-3 p-1.5 text-slate-400 hover:text-slate-600 rounded-md"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="space-y-3 pt-1 border-t border-slate-100">
          {/* Subjects */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Subject:</span>
            </span>
            <button
              onClick={() => handleSubjectChange('')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                !selectedSubject
                  ? 'bg-[#2E6B6B] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Subjects
            </button>
            {subjects.map((sub) => {
              const active = selectedSubject === sub.slug;
              return (
                <button
                  key={sub.slug}
                  onClick={() => handleSubjectChange(sub.slug)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#2E6B6B] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sub.shortTitle}
                </button>
              );
            })}
          </div>

          {/* Activity Types & Age Bands */}
          <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-500 mr-1">Activity:</span>
              {activityOptions.map((act) => {
                const active = selectedActivity === act.value;
                return (
                  <button
                    key={act.value}
                    onClick={() => handleActivityChange(act.value)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      active
                        ? 'bg-[#2E6B6B] text-white font-semibold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {act.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-500 mr-1">Age:</span>
              {ageOptions.map((age) => {
                const active = selectedAge === age.value;
                return (
                  <button
                    key={age.value}
                    onClick={() => handleAgeChange(age.value)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      active
                        ? 'bg-[#2E6B6B] text-white font-semibold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {age.label}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleClearAll}
                className="inline-flex items-center gap-1 text-[#2E6B6B] hover:text-[#235353] font-semibold underline underline-offset-2 ml-auto"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Matching Tools, Games, Audio & Categories */}
      {matchingResources.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#2E6B6B]" />
              <span>Matching Tools, Games &amp; Hubs ({matchingResources.length})</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingResources.map(({ item }) => {
              const kindMeta: Record<
                Exclude<SearchIndexItem['kind'], 'worksheet'>,
                { label: string; badgeClass: string; icon: React.ReactNode }
              > = {
                tool: {
                  label: 'Free Tool',
                  badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
                  icon: <Wrench className="w-3.5 h-3.5 text-teal-700" />,
                },
                game: {
                  label: 'Smartboard Game',
                  badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
                  icon: <Gamepad2 className="w-3.5 h-3.5 text-indigo-700" />,
                },
                listen: {
                  label: 'Audio Sound Board',
                  badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
                  icon: <Volume2 className="w-3.5 h-3.5 text-sky-700" />,
                },
                song: {
                  label: 'Classroom Song',
                  badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
                  icon: <Music className="w-3.5 h-3.5 text-rose-700" />,
                },
                category: {
                  label: item.category || 'Category',
                  badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
                  icon: <Layers className="w-3.5 h-3.5 text-amber-700" />,
                },
              };
              const meta = kindMeta[item.kind as Exclude<SearchIndexItem['kind'], 'worksheet'>];
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="group flex flex-col justify-between bg-white border border-slate-200 hover:border-[#2E6B6B] rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.icon}
                        <span>{meta.label}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#2E6B6B] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-[#2E6B6B] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Results Count Bar */}
      <div className="flex items-center justify-between text-sm text-slate-600 px-1">
        <div>
          Showing <strong>{filteredWorksheets.length}</strong> printable worksheets
        </div>
      </div>

      {/* Grid of Worksheets */}
      {filteredWorksheets.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredWorksheets.map((ws) => (
            <WorksheetCard key={ws.slug} worksheet={ws} />
          ))}
        </div>
      ) : matchingResources.length > 0 ? null : (
        <div className="py-10 px-4 sm:px-6 bg-white border border-dashed border-slate-300 rounded-2xl max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">
              No exact matches found{searchQuery ? ` for "${searchQuery}"` : ''}
            </h3>
            <p className="text-sm text-slate-600">
              Try a different keyword, or explore these popular categories and worksheets instead:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleClearAll}
                className="inline-flex items-center justify-center px-4 py-2 bg-[#2E6B6B] hover:bg-[#255757] text-white text-sm font-semibold rounded-lg transition-colors shadow-xs"
              >
                Reset All Filters
              </button>
              <FeedbackTrigger
                pageContext={searchQuery ? `Search (no results): "${searchQuery}"` : 'Worksheets Search'}
                label="Tell us what worksheet you need →"
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#2E6B6B] text-sm font-semibold text-slate-700"
              />
            </div>
          </div>

          {fallbackSuggestions && (
            <div className="space-y-5 pt-4 border-t border-slate-100">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Explore Popular Categories
                </h4>
                <div className="flex flex-wrap gap-2">
                  {fallbackSuggestions.categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={cat.href}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F0F7F7] hover:bg-[#dfeeee] text-[#2E6B6B] text-xs font-bold border border-[#cfe2e2] transition-colors"
                    >
                      <span>{cat.title}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Popular Printables
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {fallbackSuggestions.popularWorksheets.map((ws) => (
                    <Link
                      key={ws.id}
                      href={ws.href}
                      className="p-3 rounded-xl border border-slate-200 hover:border-[#2E6B6B] bg-slate-50/60 hover:bg-white transition-all"
                    >
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">{ws.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{ws.category}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
