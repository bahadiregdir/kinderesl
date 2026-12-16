'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type { MiniBookRecord } from '@/types/mini-book';
import { ArrowRight, BookOpen } from 'lucide-react';

export function MiniBooksCatalogClient({ books }: { books: MiniBookRecord[] }) {
  const [selectedTheme, setSelectedTheme] = useState<string>('all');

  const themes = useMemo(() => {
    const set = new Set<string>();
    for (const b of books) {
      if (b.theme.trim()) set.add(b.theme.trim());
    }
    return Array.from(set).sort();
  }, [books]);

  const filtered = useMemo(() => {
    if (selectedTheme === 'all') return books;
    return books.filter((b) => b.theme.trim() === selectedTheme);
  }, [books, selectedTheme]);

  if (books.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-3">
        <BookOpen className="w-8 h-8 text-[#2E6B6B] mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 font-heading">
          Foldable Mini Books Coming Soon
        </h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Our teaching team is preparing free 1-sheet foldable mini books for preschool and kindergarten classrooms. You can also build custom CVC books in our Mini-Book Maker.
        </p>
        <div className="pt-2">
          <Link
            href="/tools/mini-book-maker"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#245656] transition-colors"
          >
            <span>Try Mini-Book Maker</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
            All Themes ({books.length})
          </button>
          {themes.map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => setSelectedTheme(theme)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize transition-colors ${
                selectedTheme === theme
                  ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B]/50'
              }`}
            >
              {theme.replace(/-/g, ' ')}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map((book) => {
          const thumb = book.coverImage || book.previewImage;
          return (
            <Link
              key={book.slug}
              href={`/mini-books/${book.slug}`}
              className="group rounded-2xl border border-slate-200/90 hover:border-[#2E6B6B] hover:shadow-md transition-all bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] w-full bg-[#FAF8F3] overflow-hidden border-b border-slate-100">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#2E6B6B]">
                      <BookOpen className="w-10 h-10" />
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    {book.theme && (
                      <span className="font-bold uppercase tracking-wider text-[#2E6B6B] bg-[#F0F7F7] px-2 py-0.5 rounded-full border border-[#d0e3e3]">
                        {book.theme.replace(/-/g, ' ')}
                      </span>
                    )}
                    <span className="font-semibold text-slate-500">
                      Ages {book.ageRange || '3-6'}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors font-heading line-clamp-2">
                    {book.title}
                  </h2>

                  {book.metaDescription && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {book.metaDescription}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-4 pb-4 pt-1 flex items-center justify-between text-xs font-bold text-[#2E6B6B]">
                <span>Free Printable PDF</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
