'use client';

import React, { useMemo, useState } from 'react';
import {
  SENTENCE_PRESETS,
  buildShuffledTiles,
  generateSentenceBuilderPdf,
  type SentenceItem,
  type SentencePreset,
} from '@/lib/sentence-builder-pdf';
import {
  clipartUrl,
  formatClipartLabel,
  getClipart,
  searchClipart,
  type ClipartColorMode,
} from '@/lib/clipart';
import { ClipartColorToggle } from '@/components/ClipartColorToggle';
import { getPaperLabel, type PaperSizeOption } from '@/lib/pdf-stroke-utils';
import { trackEvent } from '@/lib/analytics';
import { FileDown, Printer, ShieldCheck, Shuffle, Sparkles } from 'lucide-react';

export function SentenceBuilderGenerator() {
  const defaultPreset = SENTENCE_PRESETS[0];
  const [title, setTitle] = useState(defaultPreset.title);
  const [items, setItems] = useState<SentenceItem[]>(defaultPreset.items);
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [colorMode, setColorMode] = useState<ClipartColorMode>('color');
  const [includeWriteLine, setIncludeWriteLine] = useState(true);
  const [seed, setSeed] = useState(1);
  const [generating, setGenerating] = useState(false);

  const clipartOptions = useMemo(() => searchClipart('').slice(0, 80), []);
  const previewRows = useMemo(() => buildShuffledTiles(items, seed), [items, seed]);

  function applyPreset(preset: SentencePreset) {
    setTitle(preset.title);
    setItems(preset.items);
  }

  function updateItem(idx: number, patch: Partial<SentenceItem>) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  }

  async function handlePdfAction(mode: 'download' | 'print') {
    setGenerating(true);
    try {
      const bytes = await generateSentenceBuilderPdf({
        title,
        items,
        paperSize,
        colorMode,
        includeWriteLine,
        seed,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      if (mode === 'download') {
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'sentence-builder'}.pdf`;
        a.click();
        trackEvent('sentence_builder_pdf_download', {
          paper: paperSize,
          sentences: items.length,
        });
      } else {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        trackEvent('sentence_builder_pdf_print', {
          paper: paperSize,
          sentences: items.length,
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
            Sentence Presets
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SENTENCE_PRESETS.map((preset) => (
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
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
            Worksheet Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={50}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Sentences (3 rows · max 7 words each)
            </label>
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Reshuffle Tiles
            </button>
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-[#2E6B6B] w-4">{idx + 1}.</span>
                <input
                  type="text"
                  value={item.sentence}
                  onChange={(e) => updateItem(idx, { sentence: e.target.value })}
                  maxLength={48}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
                />
              </div>
              <div className="flex items-center gap-2 pl-6">
                <span className="text-[11px] font-semibold text-slate-500">Picture:</span>
                <select
                  value={item.clipartId || ''}
                  onChange={(e) => updateItem(idx, { clipartId: e.target.value || undefined })}
                  className="flex-1 px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
                >
                  <option value="">No Picture</option>
                  {clipartOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {formatClipartLabel(c)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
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

        <ClipartColorToggle value={colorMode} onChange={setColorMode} />

        <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={includeWriteLine}
            onChange={(e) => setIncludeWriteLine(e.target.checked)}
            className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
          />
          <span>Include handwriting write-it line under glue boxes</span>
        </label>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            disabled={generating}
            onClick={() => handlePdfAction('download')}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-900 font-extrabold text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            <FileDown className="w-4 h-4" />
            <span>{generating ? 'Building PDF...' : 'Download PDF'}</span>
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
          <span>Instant {getPaperLabel(paperSize)} PDF · Zero sign-ups or ads.</span>
        </p>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-7 bg-slate-100 rounded-2xl border border-slate-200 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            Live Printable Preview ({getPaperLabel(paperSize)})
          </span>
        </div>

        <div className="bg-white rounded-xl border border-slate-300 shadow-sm p-5 sm:p-7 space-y-4">
          <div className="flex items-end justify-between border-b-2 border-[#2E6B6B] pb-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {title || 'Cut & Paste Sentence Builder'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Cut out the word tiles, glue them in order, then write the sentence!
              </p>
            </div>
            <span className="text-[11px] text-slate-500 hidden sm:inline">Name: ____________</span>
          </div>

          <div className="space-y-3">
            {previewRows.map((row, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#d0e3e3] p-3 flex items-center gap-3 bg-white"
              >
                <span className="text-xs font-extrabold text-[#2E6B6B]">{idx + 1}.</span>
                {(() => {
                  const pic = row.clipartId ? getClipart(row.clipartId) : undefined;
                  return pic ? (
                    <img
                      src={clipartUrl(pic, { colorMode })}
                      alt={formatClipartLabel(pic)}
                      className="w-11 h-11 object-contain shrink-0"
                    />
                  ) : null;
                })()}
                <div className="flex-1 space-y-2">
                  <div className="flex gap-1.5">
                    {row.words.map((_, wIdx) => (
                      <div
                        key={wIdx}
                        className="flex-1 h-8 rounded bg-[#F0F7F7] border border-[#2E6B6B]"
                      />
                    ))}
                  </div>
                  {includeWriteLine && (
                    <div className="h-7 border-y border-slate-300 relative">
                      <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-300" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-400 pt-3 space-y-2">
            <div className="text-[10px] font-extrabold text-[#2E6B6B] uppercase tracking-wider">
              Cut Out the Word Tiles Below:
            </div>
            {previewRows.map((row, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500 w-4">{idx + 1})</span>
                <div className="flex-1 flex gap-1.5">
                  {row.scrambled.map((word, wIdx) => (
                    <div
                      key={wIdx}
                      className="flex-1 py-1.5 px-1 text-center rounded border border-dashed border-slate-700 text-xs font-extrabold text-slate-900 bg-white truncate"
                    >
                      {word}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
