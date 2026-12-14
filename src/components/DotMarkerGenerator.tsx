'use client';

import React, { useMemo, useState } from 'react';
import {
  buildDotMarkerRenderData,
  generateDotMarkerPdf,
  normalizeDotTokens,
  type DotMarkerStyle,
} from '@/lib/dot-marker-pdf';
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
import { FeedbackTrigger } from '@/components/FeedbackTrigger';
import { FileDown, Printer, Search, ShieldCheck, Sparkles } from 'lucide-react';

const DOT_PRESETS = [
  { label: 'A–E Letters', tokens: 'Aa, Bb, Cc, Dd, Ee' },
  { label: 'Numbers 1–5', tokens: '1, 2, 3, 4, 5' },
  { label: 'Numbers 6–10', tokens: '6, 7, 8, 9, 10' },
  { label: 'CVC Words', tokens: 'cat, dog, sun, pig' },
];

export function DotMarkerGenerator() {
  const [tokensText, setTokensText] = useState(DOT_PRESETS[0].tokens);
  const [dotStyle, setDotStyle] = useState<DotMarkerStyle>('dauber');
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [colorMode, setColorMode] = useState<ClipartColorMode>('bw');
  const [clipartId, setClipartId] = useState<string>('apple');
  const [showClipart, setShowClipart] = useState(true);
  const [includeBottomTrace, setIncludeBottomTrace] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewIdx, setPreviewIdx] = useState(0);
  const [generating, setGenerating] = useState(false);

  const tokens = useMemo(() => normalizeDotTokens(tokensText), [tokensText]);
  const activeToken = tokens[Math.min(previewIdx, tokens.length - 1)] || tokens[0];
  const dotRadius = dotStyle === 'dauber' ? 10 : 6.8;
  const activeClipart = showClipart && clipartId ? getClipart(clipartId) : undefined;
  const filteredClipart = useMemo(() => searchClipart(searchQuery), [searchQuery]);

  const previewData = useMemo(
    () =>
      buildDotMarkerRenderData(
        activeToken,
        { x: 20, y: 20, width: showClipart ? 360 : 460, height: 260 },
        dotRadius
      ),
    [activeToken, dotRadius, showClipart]
  );

  async function handlePdfAction(mode: 'download' | 'print') {
    setGenerating(true);
    try {
      const bytes = await generateDotMarkerPdf({
        tokens,
        dotStyle,
        paperSize,
        colorMode,
        clipartId: showClipart ? clipartId : undefined,
        includeBottomTrace,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      if (mode === 'download') {
        const a = document.createElement('a');
        a.href = url;
        a.download = `do-a-dot-${tokens.length}-pages.pdf`;
        a.click();
        trackEvent('dot_marker_pdf_download', {
          paper: paperSize,
          pages: tokens.length,
          style: dotStyle,
        });
      } else {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        trackEvent('dot_marker_pdf_print', {
          paper: paperSize,
          pages: tokens.length,
          style: dotStyle,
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
            Quick Presets
          </label>
          <div className="flex flex-wrap gap-1.5">
            {DOT_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTokensText(p.tokens);
                  setPreviewIdx(0);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#F0F7F7] hover:bg-[#dcecec] text-[#2E6B6B] border border-[#cde0e0] transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Letters, Numbers, or Short Words (up to 10 pages)
            </label>
            <span className="text-xs font-bold text-[#2E6B6B]">{tokens.length} pages</span>
          </div>
          <input
            type="text"
            value={tokensText}
            onChange={(e) => {
              setTokensText(e.target.value);
              setPreviewIdx(0);
            }}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
              Dot Size
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'dauber', label: 'Dauber (Lg)' },
                  { id: 'qtip', label: 'Q-Tip (Sm)' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setDotStyle(s.id)}
                  className={`py-2 px-1 rounded-lg text-xs font-bold border transition-colors ${
                    dotStyle === s.id
                      ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {s.label}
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

        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeBottomTrace}
              onChange={(e) => setIncludeBottomTrace(e.target.checked)}
              className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
            />
            <span>Include bottom handwriting tracing row</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showClipart}
              onChange={(e) => setShowClipart(e.target.checked)}
              className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
            />
            <span>Include corner picture badge</span>
          </label>
        </div>

        {showClipart && (
          <div className="border-t border-slate-200 pt-3 space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search corner picture..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>
            <div className="grid grid-cols-6 gap-1.5 max-h-28 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
              {filteredClipart.slice(0, 42).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setClipartId(item.id)}
                  title={formatClipartLabel(item)}
                  className={`p-1 rounded-lg border bg-white ${
                    clipartId === item.id
                      ? 'border-[#2E6B6B] ring-2 ring-[#2E6B6B]/30'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={clipartUrl(item, { colorMode })}
                    alt={formatClipartLabel(item)}
                    className="w-full h-7 object-contain"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            disabled={generating}
            onClick={() => handlePdfAction('download')}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-900 font-extrabold text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            <FileDown className="w-4 h-4" />
            <span>{generating ? 'Building PDF...' : `Download ${tokens.length}-Page PDF`}</span>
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
          <span>Instant {getPaperLabel(paperSize)} PDF · Built for fine-motor dabbers.</span>
        </p>
        <div className="pt-2 border-t border-slate-100">
          <FeedbackTrigger
            pageContext="Tool: Do-A-Dot Marker Maker"
            label="How did your printable turn out? Share quick feedback →"
          />
        </div>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-7 bg-slate-100 rounded-2xl border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            Page {Math.min(previewIdx + 1, tokens.length)} of {tokens.length}: {activeToken}
          </span>
          <div className="flex flex-wrap gap-1">
            {tokens.map((t, i) => (
              <button
                key={t}
                type="button"
                onClick={() => setPreviewIdx(i)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  i === previewIdx
                    ? 'bg-[#2E6B6B] text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-300 shadow-sm p-5 sm:p-7 space-y-4">
          <div className="flex items-end justify-between border-b-2 border-[#2E6B6B] pb-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Do-A-Dot Practice: {activeToken}
              </h2>
              <p className="text-[11px] text-slate-500">
                {dotStyle === 'dauber'
                  ? 'Dab each circle with a dot marker or bingo dauber!'
                  : 'Fill each circle with a Q-tip dot or sticker!'}
              </p>
            </div>
            <span className="text-[11px] text-slate-500 hidden sm:inline">Name: ____________</span>
          </div>

          <div className="relative rounded-xl border-2 border-[#d0e3e3] bg-white p-3">
            {activeClipart && (
              <div className="absolute top-3 right-3 rounded-lg bg-[#F0F7F7] border border-[#d0e3e3] p-2 flex flex-col items-center w-20">
                <img
                  src={clipartUrl(activeClipart, { colorMode })}
                  alt={formatClipartLabel(activeClipart)}
                  className="w-11 h-11 object-contain"
                />
                <span className="text-[9px] font-bold text-slate-700 truncate max-w-full">
                  {formatClipartLabel(activeClipart)}
                </span>
              </div>
            )}
            <svg viewBox="0 0 500 300" className="w-full h-64">
              {previewData.guidePaths.map((d, i) => (
                <path
                  key={`g-${i}`}
                  d={d}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={dotRadius * 1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {previewData.dots.map((d, i) => (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r={dotRadius}
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="1.8"
                />
              ))}
            </svg>
          </div>

          {includeBottomTrace && (
            <div className="border-y border-slate-300 py-2 relative flex justify-around text-xl font-bold text-slate-300 tracking-widest">
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-300" />
              {Array.from({ length: activeToken.length <= 2 ? 5 : 3 }).map((_, i) => (
                <span key={i}>{activeToken}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
