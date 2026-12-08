'use client';

import React, { useMemo, useState } from 'react';
import {
  SIGHT_WORD_PRESETS,
  buildSightWordPageData,
  generateSightWordPdf,
  normalizeSightWords,
  type SightWordPreset,
} from '@/lib/sight-word-pdf';
import { getPaperLabel, type PaperSizeOption } from '@/lib/pdf-stroke-utils';
import { trackEvent } from '@/lib/analytics';
import { FileDown, Printer, ShieldCheck, Shuffle, Sparkles } from 'lucide-react';

export function SightWordGenerator() {
  const [wordsText, setWordsText] = useState(SIGHT_WORD_PRESETS[0].words.join(', '));
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [includeCutAndPaste, setIncludeCutAndPaste] = useState(true);
  const [seed, setSeed] = useState(1);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [generating, setGenerating] = useState(false);

  const words = useMemo(() => normalizeSightWords(wordsText), [wordsText]);
  const activeWord = words[Math.min(previewIdx, words.length - 1)] || words[0];
  const previewData = useMemo(
    () => buildSightWordPageData(activeWord, seed + previewIdx * 17),
    [activeWord, seed, previewIdx]
  );

  function applyPreset(preset: SightWordPreset) {
    setWordsText(preset.words.join(', '));
    setPreviewIdx(0);
  }

  async function handlePdfAction(mode: 'download' | 'print') {
    setGenerating(true);
    try {
      const bytes = await generateSightWordPdf({
        words,
        paperSize,
        includeCutAndPaste,
        seed,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      if (mode === 'download') {
        const a = document.createElement('a');
        a.href = url;
        a.download = `sight-words-${words.length}-pages.pdf`;
        a.click();
        trackEvent('sight_word_pdf_download', {
          paper: paperSize,
          pages: words.length,
        });
      } else {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        trackEvent('sight_word_pdf_print', {
          paper: paperSize,
          pages: words.length,
        });
      }
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
            Word List Presets
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SIGHT_WORD_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#F0F7F7] hover:bg-[#dcecec] text-[#2E6B6B] border border-[#cde0e0] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Sight Words (1–8 words · 1 page each)
            </label>
            <span className="text-xs font-bold text-[#2E6B6B]">{words.length} pages</span>
          </div>
          <textarea
            rows={3}
            value={wordsText}
            onChange={(e) => {
              setWordsText(e.target.value);
              setPreviewIdx(0);
            }}
            placeholder="the, and, see, look, play, can"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Separate words with commas or new lines (max 8 pages per PDF).
          </p>
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
            Paper Size
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['letter', 'a4'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPaperSize(p)}
                className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                  paperSize === p
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {p === 'letter' ? 'US Letter (8.5×11")' : 'A4 (210×297mm)'}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={includeCutAndPaste}
            onChange={(e) => setIncludeCutAndPaste(e.target.checked)}
            className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
          />
          <span>Section 4: Cut &amp; Paste Letter Tiles (uncheck for sentence line)</span>
        </label>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            disabled={generating}
            onClick={() => handlePdfAction('download')}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-900 font-extrabold text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            <FileDown className="w-4 h-4" />
            <span>{generating ? 'Building PDF...' : `Download ${words.length}-Page PDF`}</span>
          </button>
          <button
            type="button"
            disabled={generating}
            onClick={() => handlePdfAction('print')}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Instant {getPaperLabel(paperSize)} PDF · Ready for literacy centers.</span>
        </p>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-7 bg-slate-100 rounded-2xl border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            Page {Math.min(previewIdx + 1, words.length)} of {words.length}: &ldquo;{activeWord}&rdquo;
          </span>
          <div className="flex items-center gap-1.5">
            {words.map((w, i) => (
              <button
                key={w}
                type="button"
                onClick={() => setPreviewIdx(i)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  i === previewIdx
                    ? 'bg-[#2E6B6B] text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {w}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              title="Reshuffle grid"
              className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:text-[#2E6B6B]"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-300 shadow-sm p-5 sm:p-7 space-y-4">
          <div className="flex items-end justify-between border-b-2 border-[#2E6B6B] pb-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Sight Word Practice: &ldquo;{previewData.word}&rdquo;
              </h2>
              <p className="text-[11px] text-slate-500">
                Read it, trace &amp; write it, find &amp; circle it, then build it!
              </p>
            </div>
            <span className="text-[11px] text-slate-500 hidden sm:inline">Name: ____________</span>
          </div>

          <div className="rounded-xl bg-[#F0F7F7] border border-[#cde0e0] p-3 text-center">
            <div className="text-[10px] font-extrabold text-[#2E6B6B] text-left uppercase tracking-wider">
              1. Read &amp; Color It
            </div>
            <div className="text-4xl font-black tracking-wide text-slate-300 py-1">
              {previewData.word}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-extrabold text-[#2E6B6B] uppercase tracking-wider">
              2. Trace &amp; Write It
            </div>
            <div className="border-y border-slate-300 py-1.5 relative flex justify-around text-xl font-bold text-slate-300 tracking-widest">
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-300" />
              <span>{previewData.word}</span>
              <span>{previewData.word}</span>
              <span>{previewData.word}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-extrabold text-[#2E6B6B] uppercase tracking-wider">
              3. Find &amp; Circle &ldquo;{previewData.word.toUpperCase()}&rdquo; (8 times)
            </div>
            <div className="grid grid-cols-6 border border-slate-300 rounded-lg overflow-hidden">
              {previewData.findGrid.map((cell, i) => (
                <div
                  key={i}
                  className="py-1.5 text-center text-xs font-bold text-slate-800 border-r border-b border-slate-200"
                >
                  {cell}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-extrabold text-[#2E6B6B] uppercase tracking-wider">
              {includeCutAndPaste
                ? '4. Cut & Glue the Letters in Order'
                : '4. Use It in a Sentence'}
            </div>
            {includeCutAndPaste ? (
              <div className="space-y-2">
                <div className="flex justify-center gap-2">
                  {previewData.scrambledLetters.map((_, i) => (
                    <div
                      key={i}
                      className="w-9 h-9 rounded border-2 border-[#2E6B6B] bg-[#F0F7F7]/50"
                    />
                  ))}
                </div>
                <div className="border-t border-dashed border-slate-400 pt-2 flex justify-center gap-2">
                  {previewData.scrambledLetters.map((ch, i) => (
                    <div
                      key={i}
                      className="w-9 h-9 rounded border border-dashed border-slate-700 flex items-center justify-center text-base font-extrabold text-slate-900"
                    >
                      {ch}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-9 border-y border-slate-300 relative">
                <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-300" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
