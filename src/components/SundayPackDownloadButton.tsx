'use client';

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { recordWorksheetDownloadInDb, trackEvent } from '@/lib/analytics';

const PAPER_STORAGE_KEY = 'kinderesl_paper_size';
const PAPER_SYNC_EVENT = 'kinderesl:paper-size-change';

type PaperSize = 'letter' | 'a4';

function detectInitialPaper(): PaperSize {
  try {
    const saved = window.localStorage.getItem(PAPER_STORAGE_KEY);
    if (saved === 'a4' || saved === 'letter') return saved;
  } catch {
    // Ignore storage errors
  }
  const lang = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en-US').toLowerCase();
  if (lang === 'en-us' || lang.startsWith('en-us') || lang === 'en-ca' || lang.startsWith('en-ca')) {
    return 'letter';
  }
  return 'a4';
}

interface SundayPackDownloadButtonProps {
  packSlug: string;
  itemSlug?: string;
  label: string;
  pdfUrl: string;
  pdfUrlA4?: string | null;
  variant?: 'primary' | 'secondary';
}

export function SundayPackDownloadButton({
  packSlug,
  itemSlug,
  label,
  pdfUrl,
  pdfUrlA4,
  variant = 'secondary',
}: SundayPackDownloadButtonProps) {
  const hasA4 = Boolean(pdfUrlA4 && pdfUrlA4.trim().length > 0);
  const [paper, setPaper] = useState<PaperSize>('letter');

  useEffect(() => {
    setPaper(detectInitialPaper());

    const onSync = (e: Event) => {
      const next = (e as CustomEvent<PaperSize>).detail;
      if (next === 'letter' || next === 'a4') {
        setPaper(next);
      }
    };
    window.addEventListener(PAPER_SYNC_EVENT, onSync);
    return () => window.removeEventListener(PAPER_SYNC_EVENT, onSync);
  }, []);

  const effectivePaper: PaperSize = hasA4 ? paper : 'letter';
  const activeUrl = effectivePaper === 'a4' && pdfUrlA4 ? pdfUrlA4 : pdfUrl;

  function handleSelectPaper(next: PaperSize) {
    setPaper(next);
    try {
      window.localStorage.setItem(PAPER_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent<PaperSize>(PAPER_SYNC_EVENT, { detail: next }));
  }

  function handleDownloadClick() {
    const targetSlug = (itemSlug || packSlug).trim().toLowerCase();
    recordWorksheetDownloadInDb({
      slug: targetSlug,
      paper: effectivePaper,
      source: 'page',
    });
    trackEvent('sunday_pack_download', {
      pack_slug: packSlug,
      item_slug: targetSlug,
      paper_size: effectivePaper,
    });
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      {hasA4 && (
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold"
        >
          <button
            type="button"
            onClick={() => handleSelectPaper('letter')}
            aria-pressed={effectivePaper === 'letter'}
            className={`px-2.5 py-1.5 rounded-lg transition-colors ${
              effectivePaper === 'letter'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            US Letter
          </button>
          <button
            type="button"
            onClick={() => handleSelectPaper('a4')}
            aria-pressed={effectivePaper === 'a4'}
            className={`px-2.5 py-1.5 rounded-lg transition-colors ${
              effectivePaper === 'a4'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            A4
          </button>
        </div>
      )}

      <a
        href={activeUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-letter-url={pdfUrl}
        data-a4-url={pdfUrlA4 || ''}
        onClick={handleDownloadClick}
        className={
          variant === 'primary'
            ? 'inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-950 text-sm font-extrabold shadow-xs transition-colors'
            : 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold transition-colors shrink-0'
        }
      >
        <Download className="w-4 h-4" />
        <span>{label}</span>
      </a>
    </div>
  );
}
