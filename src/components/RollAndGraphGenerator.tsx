'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ROLL_GRAPH_PRESETS,
  generateRollGraphPdf,
  type RollGraphPreset,
} from '@/lib/roll-and-graph-pdf';
import {
  CLIPART_COUNT,
  clipartUrl,
  formatClipartLabel,
  getClipart,
  listThemes,
  searchClipart,
  type ClipartColorMode,
} from '@/lib/clipart';
import { ClipartColorToggle } from '@/components/ClipartColorToggle';
import { getPaperLabel, type PaperSizeOption } from '@/lib/pdf-stroke-utils';
import { trackEvent } from '@/lib/analytics';
import { FileDown, Printer, Search, ShieldCheck, Shuffle, Sparkles } from 'lucide-react';

export function RollAndGraphGenerator() {
  const defaultPreset = ROLL_GRAPH_PRESETS[0];
  const [title, setTitle] = useState(defaultPreset.title);
  const [selectedIds, setSelectedIds] = useState<string[]>(defaultPreset.clipartIds);
  const [rows, setRows] = useState<6 | 8 | 10>(8);
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [colorMode, setColorMode] = useState<ClipartColorMode>('color');
  const [showWordLabels, setShowWordLabels] = useState(true);
  const [showSummaryPrompt, setShowSummaryPrompt] = useState(true);
  const [includeAudioQr, setIncludeAudioQr] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [themeFilter, setThemeFilter] = useState('all');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('theme');
    if (!param) return;
    const found = ROLL_GRAPH_PRESETS.find((p) => p.id === param);
    if (found) {
      setTitle(found.title);
      setSelectedIds(found.clipartIds);
    }
  }, []);

  const themes = useMemo(() => listThemes(), []);
  const filteredClipart = useMemo(
    () => searchClipart(searchQuery, { theme: themeFilter }),
    [searchQuery, themeFilter]
  );
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const activeItems = useMemo(
    () =>
      selectedIds
        .slice(0, 6)
        .map((id) => getClipart(id))
        .filter((i): i is NonNullable<typeof i> => Boolean(i)),
    [selectedIds]
  );

  function applyPreset(preset: RollGraphPreset) {
    setTitle(preset.title);
    setSelectedIds(preset.clipartIds);
  }

  function toggleClipart(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 6) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  }

  function randomizeClipart() {
    const pool = [...filteredClipart];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, 6).map((x) => x.id);
    if (picked.length >= 2) setSelectedIds(picked);
  }

  async function handlePdfAction(mode: 'download' | 'print') {
    setGenerating(true);
    try {
      const bytes = await generateRollGraphPdf({
        title,
        clipartIds: selectedIds,
        rows,
        paperSize,
        colorMode,
        showWordLabels,
        showSummaryPrompt,
        includeAudioQr,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      if (mode === 'download') {
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'roll-and-graph'}.pdf`;
        a.click();
        trackEvent('roll_and_graph_pdf_download', {
          paper: paperSize,
          rows,
          items: activeItems.length,
        });
      } else {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        trackEvent('roll_and_graph_pdf_print', {
          paper: paperSize,
          rows,
          items: activeItems.length,
        });
      }
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Controls */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
            Quick Presets
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ROLL_GRAPH_PRESETS.map((preset) => (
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
              Graph Rows
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {([6, 8, 10] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRows(r)}
                  className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                    rows === r
                      ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
              Paper Size
            </label>
            <div className="grid grid-cols-2 gap-1.5">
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
                  {p === 'letter' ? 'US Letter' : 'A4'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ClipartColorToggle value={colorMode} onChange={setColorMode} />

        <div className="space-y-2 pt-1">
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showWordLabels}
              onChange={(e) => setShowWordLabels(e.target.checked)}
              className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
            />
            <span>Show English word labels under pictures</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showSummaryPrompt}
              onChange={(e) => setShowSummaryPrompt(e.target.checked)}
              className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
            />
            <span>Include &ldquo;Most / Least&rdquo; math reflection bar</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAudioQr}
              onChange={(e) => setIncludeAudioQr(e.target.checked)}
              className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
            />
            <span>Include Listen-Aloud QR Code</span>
          </label>
        </div>

        {/* Clipart Picker */}
        <div className="border-t border-slate-200 pt-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Pick 2–6 Pictures ({activeItems.length}/6)
            </span>
            <button
              type="button"
              onClick={randomizeClipart}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle
            </button>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder={`Search ${CLIPART_COUNT} drawings...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>
            <select
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value)}
              className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
            >
              <option value="all">All Themes</option>
              {themes.map((t) => (
                <option key={t.theme} value={t.theme}>
                  {t.theme} ({t.count})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-6 gap-1.5 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
            {filteredClipart.slice(0, 60).map((item) => {
              const active = selectedSet.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleClipart(item.id)}
                  title={formatClipartLabel(item)}
                  className={`p-1 rounded-lg border transition-all bg-white ${
                    active
                      ? 'border-[#2E6B6B] ring-2 ring-[#2E6B6B]/30'
                      : 'border-slate-200 hover:border-slate-300 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={clipartUrl(item, { colorMode })}
                    alt={formatClipartLabel(item)}
                    className="w-full h-8 object-contain"
                  />
                </button>
              );
            })}
          </div>
        </div>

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
          <span>Instant {getPaperLabel(paperSize)} PDF · Zero sign-ups or watermarks.</span>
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
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
                {title || 'Roll & Graph'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Roll a die, find the matching picture, and color one box up!
              </p>
            </div>
            <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
              Name: _______________
            </span>
          </div>

          {/* Die legend strip */}
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${activeItems.length}, minmax(0, 1fr))` }}
          >
            {activeItems.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-lg bg-[#F0F7F7] border border-[#cde0e0] p-1.5 flex flex-col items-center gap-1"
              >
                <div className="flex items-center justify-between w-full px-0.5">
                  <span className="w-5 h-5 rounded border border-slate-800 bg-white text-[10px] font-black flex items-center justify-center text-slate-900">
                    {idx + 1}
                  </span>
                  <img
                    src={clipartUrl(item, { colorMode })}
                    alt={formatClipartLabel(item)}
                    className="w-7 h-7 object-contain"
                  />
                </div>
                {showWordLabels && (
                  <span className="text-[9px] font-bold text-slate-800 truncate max-w-full">
                    {formatClipartLabel(item)}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Graph Grid */}
          <div className="space-y-0 border border-slate-300 rounded-lg overflow-hidden">
            {Array.from({ length: rows }).map((_, rIdx) => (
              <div
                key={rIdx}
                className="grid border-b border-slate-200 last:border-b-0"
                style={{ gridTemplateColumns: `22px repeat(${activeItems.length}, minmax(0, 1fr))` }}
              >
                <div className="h-6 bg-slate-50 border-r border-slate-300 text-[9px] font-bold text-slate-500 flex items-center justify-center">
                  {rows - rIdx}
                </div>
                {activeItems.map((item) => (
                  <div
                    key={item.id}
                    className="h-6 border-r border-slate-200 last:border-r-0 bg-white"
                  />
                ))}
              </div>
            ))}
            <div
              className="grid bg-[#F0F7F7] border-t-2 border-[#2E6B6B]"
              style={{ gridTemplateColumns: `22px repeat(${activeItems.length}, minmax(0, 1fr))` }}
            >
              <div className="border-r border-slate-300" />
              {activeItems.map((item) => (
                <div
                  key={item.id}
                  className="py-1.5 px-1 border-r border-slate-200 last:border-r-0 flex flex-col items-center justify-center"
                >
                  <img
                    src={clipartUrl(item, { colorMode })}
                    alt={formatClipartLabel(item)}
                    className="w-6 h-6 object-contain"
                  />
                  {showWordLabels && (
                    <span className="text-[8px] font-bold text-slate-700 truncate max-w-full">
                      {formatClipartLabel(item)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {showSummaryPrompt && (
            <div className="rounded-lg bg-amber-50/70 border border-amber-200 px-3 py-2 text-[11px] font-bold text-slate-700">
              Which picture got the MOST? _____________ &nbsp;&nbsp; LEAST? _____________
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
