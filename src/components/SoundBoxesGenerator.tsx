'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  SOUND_BOX_PRESETS,
  generateSoundBoxesPdf,
  isVowelPhoneme,
  listSoundBoxWords,
  resolveSoundBoxWords,
  type SoundBoxCategory,
  type SoundBoxLayout,
  type SoundBoxPreset,
  type SoundBoxScaffold,
} from '@/lib/sound-boxes-pdf';
import {
  clipartUrl,
  formatClipartLabel,
  getClipart,
  type ClipartColorMode,
} from '@/lib/clipart';
import { ClipartColorToggle } from '@/components/ClipartColorToggle';
import { getPaperLabel, type PaperSizeOption } from '@/lib/pdf-stroke-utils';
import { trackEvent } from '@/lib/analytics';
import {
  FileDown,
  Printer,
  ShieldCheck,
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export interface SoundBoxesGeneratorProps {
  initialPresetId?: string;
}

export function SoundBoxesGenerator({ initialPresetId }: SoundBoxesGeneratorProps = {}) {
  const defaultPreset =
    (initialPresetId && SOUND_BOX_PRESETS.find((p) => p.id === initialPresetId)) ||
    SOUND_BOX_PRESETS[0];
  const [title, setTitle] = useState(defaultPreset.title);
  const [selectedIds, setSelectedIds] = useState<string[]>(defaultPreset.clipartIds);
  const [layout, setLayout] = useState<SoundBoxLayout>('worksheet');
  const [scaffold, setScaffold] = useState<SoundBoxScaffold>('blank');
  const [rowsPerPage, setRowsPerPage] = useState<4 | 5>(5);
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [colorMode, setColorMode] = useState<ClipartColorMode>('color');
  const [showTapDots, setShowTapDots] = useState(true);
  const [showWriteLine, setShowWriteLine] = useState(true);
  const [highlightVowels, setHighlightVowels] = useState(false);
  const [showCutLines, setShowCutLines] = useState(true);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [includeAudioQr, setIncludeAudioQr] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<SoundBoxCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewPage, setPreviewPage] = useState(0);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('theme');
    if (!param) return;
    const found = SOUND_BOX_PRESETS.find((p) => p.id === param);
    if (found) {
      setTitle(found.title);
      setSelectedIds(found.clipartIds);
      setPreviewPage(0);
    }
  }, []);

  const filteredWords = useMemo(
    () => listSoundBoxWords(categoryFilter, searchQuery),
    [categoryFilter, searchQuery]
  );
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const entries = useMemo(() => resolveSoundBoxWords(selectedIds), [selectedIds]);

  const perPage = layout === 'center-cards' ? 4 : rowsPerPage;
  const totalPages = Math.max(1, Math.ceil(entries.length / perPage));
  const safePage = Math.min(previewPage, totalPages - 1);
  const pageEntries = entries.slice(safePage * perPage, (safePage + 1) * perPage);
  const paperLabel = getPaperLabel(paperSize);

  const applyPreset = (preset: SoundBoxPreset) => {
    setTitle(preset.title);
    setSelectedIds(preset.clipartIds);
    setPreviewPage(0);
  };

  const toggleWord = (clipartId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(clipartId)) {
        if (prev.length <= 4) return prev;
        return prev.filter((id) => id !== clipartId);
      }
      if (prev.length >= 16) return prev;
      return [...prev, clipartId];
    });
    setPreviewPage(0);
  };

  const buildPdfBytes = () =>
    generateSoundBoxesPdf(
      {
        title,
        clipartIds: selectedIds,
        layout,
        scaffold,
        rowsPerPage,
        showTapDots,
        showWriteLine,
        highlightVowels,
        showCutLines,
        includeAnswerKey,
        includeAudioQr,
        paperSize,
      },
      { colorMode }
    );

  const handleDownload = async () => {
    if (generating) return;
    setGenerating(true);
    try {
      const pdfBytes = await buildPdfBytes();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);
      const slug = (title || 'elkonin-sound-boxes')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `sound-boxes-${slug || 'phonics'}${colorMode === 'color' ? '-color' : ''}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);

      trackEvent('sound_boxes_pdf_download', {
        wordCount: entries.length,
        layout,
        scaffold,
        paperSize,
      });
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = async () => {
    if (generating) return;
    setGenerating(true);
    try {
      const pdfBytes = await buildPdfBytes();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);
      const win = window.open(blobUrl, '_blank');
      if (win) win.focus();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);

      trackEvent('sound_boxes_pdf_print', {
        wordCount: entries.length,
        layout,
        paperSize,
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            1. Quick Phonics Skill Sets
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SOUND_BOX_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  title === p.title
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#2E6B6B] hover:text-[#2E6B6B]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="soundbox-title-input"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600"
          >
            2. Worksheet Title
          </label>
          <input
            id="soundbox-title-input"
            type="text"
            maxLength={54}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2 text-sm font-medium bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              3. Pick Phonics Words (4–16 Words)
            </span>
            <span className="text-[11px] font-bold text-[#2E6B6B]">
              {entries.length} / 16 selected
            </span>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cat, fish, sh, oa..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as SoundBoxCategory)}
              aria-label="Filter phonics words by skill"
              className="px-2.5 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
            >
              <option value="all">All Skills</option>
              <option value="cvc">CVC Short Vowels</option>
              <option value="digraphs">Digraphs (sh/ch/ck)</option>
              <option value="blends">4-Sound Blends</option>
              <option value="vowel-teams">Vowel Teams</option>
            </select>
          </div>

          <div className="grid grid-cols-4 gap-1.5 max-h-44 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-200">
            {filteredWords.map((entry) => {
              const item = getClipart(entry.clipartId);
              if (!item) return null;
              const active = selectedSet.has(entry.clipartId);
              return (
                <button
                  key={entry.clipartId}
                  type="button"
                  onClick={() => toggleWord(entry.clipartId)}
                  className={`p-1.5 rounded-lg border flex flex-col items-center gap-0.5 transition-all relative ${
                    active
                      ? 'bg-[#F0F7F7] border-[#2E6B6B] ring-1 ring-[#2E6B6B]/25'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="absolute top-1 right-1 px-1 rounded bg-slate-100 text-[8px] font-bold text-slate-600">
                    {entry.phonemes.length}s
                  </span>
                  <img
                    src={clipartUrl(item, { colorMode })}
                    alt={entry.word}
                    className="w-8 h-8 object-contain"
                    loading="lazy"
                  />
                  <span className="text-[10px] font-semibold text-slate-700 truncate w-full text-center">
                    {formatClipartLabel(item)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              4. Sheet Layout
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
              {(
                [
                  { id: 'worksheet', label: 'Practice Sheet' },
                  { id: 'center-cards', label: 'Center Mats 2×2' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setLayout(opt.id);
                    setPreviewPage(0);
                  }}
                  className={`py-2 px-1.5 rounded-lg font-bold transition-colors ${
                    layout === opt.id
                      ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                      : 'text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              5. Paper Size
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
              {(
                [
                  { id: 'letter', label: 'Letter' },
                  { id: 'a4', label: 'A4' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaperSize(opt.id)}
                  className={`py-2 px-2 rounded-lg font-bold transition-colors ${
                    paperSize === opt.id
                      ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                      : 'text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              6. Box Scaffold
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 text-[11px]">
              {(
                [
                  { id: 'blank', label: 'Blank' },
                  { id: 'first-sound', label: '1st Sound' },
                  { id: 'trace', label: 'Trace' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScaffold(opt.id)}
                  className={`py-2 px-1 rounded-lg font-bold transition-colors ${
                    scaffold === opt.id
                      ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                      : 'text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {layout === 'worksheet' && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Rows Per Page
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                {([4, 5] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRowsPerPage(r);
                      setPreviewPage(0);
                    }}
                    className={`py-2 px-2 rounded-lg font-bold transition-colors ${
                      rowsPerPage === r
                        ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                        : 'text-slate-600'
                    }`}
                  >
                    {r} Rows
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <ClipartColorToggle value={colorMode} onChange={setColorMode} />

        <div className="space-y-2 p-3 rounded-xl bg-[#F0F7F7]/70 border border-[#d0e3e3]">
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={showTapDots}
              onChange={(e) => setShowTapDots(e.target.checked)}
              className="w-4 h-4 accent-[#2E6B6B] rounded"
            />
            <span>Include phoneme tapping dots below boxes</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={showWriteLine}
              onChange={(e) => setShowWriteLine(e.target.checked)}
              className="w-4 h-4 accent-[#2E6B6B] rounded"
            />
            <span>Include &ldquo;Write It&rdquo; handwriting guide lines</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={highlightVowels}
              onChange={(e) => setHighlightVowels(e.target.checked)}
              className="w-4 h-4 accent-[#2E6B6B] rounded"
            />
            <span>Highlight vowel sound boxes (warm amber tint)</span>
          </label>
          {layout === 'center-cards' && (
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={showCutLines}
                onChange={(e) => setShowCutLines(e.target.checked)}
                className="w-4 h-4 accent-[#2E6B6B] rounded"
              />
              <span>Show dashed cut guidelines between center mats</span>
            </label>
          )}
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={includeAnswerKey}
              onChange={(e) => setIncludeAnswerKey(e.target.checked)}
              className="w-4 h-4 accent-[#2E6B6B] rounded"
            />
            <span>Include Teacher Answer Key page</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={includeAudioQr}
              onChange={(e) => setIncludeAudioQr(e.target.checked)}
              className="w-4 h-4 accent-[#2E6B6B] rounded"
            />
            <span>Include &ldquo;Scan &amp; Listen&rdquo; Audio QR Code</span>
          </label>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={handleDownload}
            disabled={generating}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-60"
          >
            <FileDown className="w-4 h-4" />
            <span>
              {generating
                ? 'Creating Sound Boxes PDF...'
                : 'Download Free Sound Boxes PDF'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={generating}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors disabled:opacity-60"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Print Sound Boxes PDF</span>
          </button>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-600 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#2E6B6B] shrink-0 mt-0.5" />
          <span>
            <strong>Orthographic Mapping Built-In:</strong> Each box stands for one spoken phoneme (e.g. <em>sh</em>, <em>ck</em>, <em>oa</em> share a single box) to build lasting decoding fluency.
          </span>
        </div>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>
              Live Sheet Preview · {paperLabel} (
              {layout === 'center-cards' ? '2×2 Center Mats' : `${rowsPerPage}-Row Worksheet`})
            </span>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreviewPage((p) => Math.max(0, p - 1))}
                disabled={safePage === 0}
                aria-label="Previous page"
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-slate-700">
                Page {safePage + 1} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPreviewPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePage >= totalPages - 1}
                aria-label="Next page"
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="bg-slate-100/90 border border-slate-200 rounded-2xl p-4 sm:p-6 flex items-center justify-center">
          <div className="w-full max-w-[560px] bg-white rounded-xl shadow-md border border-slate-200 p-4 sm:p-5 aspect-[8.5/11] flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between border-b-2 border-[#2E6B6B] pb-1.5">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate pr-2">
                  {title || 'Elkonin Sound Boxes'}
                </h2>
                <span className="text-[9px] text-slate-400 shrink-0">
                  KinderESL.com
                </span>
              </div>

              {layout === 'worksheet' && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2">
                  <span className="px-2 py-0.5 rounded bg-[#F0F7F7] border border-[#d0e3e3] text-[9px] font-bold text-[#2E6B6B]">
                    1. Say It
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#F0F7F7] border border-[#d0e3e3] text-[9px] font-bold text-[#2E6B6B]">
                    2. Tap &amp; Map Sounds
                  </span>
                  {showWriteLine && (
                    <span className="px-2 py-0.5 rounded bg-[#F0F7F7] border border-[#d0e3e3] text-[9px] font-bold text-[#2E6B6B]">
                      3. Write the Word
                    </span>
                  )}
                </div>
              )}
            </div>

            {layout === 'worksheet' ? (
              <div className="flex-1 flex flex-col justify-center gap-2 py-2.5">
                {pageEntries.map((entry, idx) => {
                  const item = getClipart(entry.clipartId);
                  const globalNum = safePage * perPage + idx + 1;
                  return (
                    <div
                      key={`${entry.clipartId}-${globalNum}`}
                      className="flex-1 min-h-0 rounded-lg border border-[#d0e3e3] px-2.5 py-1.5 flex items-center justify-between gap-2 bg-white"
                    >
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-bold text-[#2E6B6B] w-4">
                          {globalNum}.
                        </span>
                        {item && (
                          <img
                            src={clipartUrl(item, { colorMode })}
                            alt={entry.word}
                            className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
                          />
                        )}
                      </div>

                      <div className="flex flex-col items-center justify-center flex-1">
                        <div className="flex">
                          {entry.phonemes.map((ph, pIdx) => {
                            const isV = highlightVowels && isVowelPhoneme(ph);
                            return (
                              <div
                                key={`${ph}-${pIdx}`}
                                className={`w-8 h-8 sm:w-9 sm:h-9 border-2 flex items-center justify-center text-sm font-extrabold -ml-[2px] first:ml-0 ${
                                  isV
                                    ? 'bg-amber-50 border-amber-500 z-10'
                                    : 'bg-white border-[#2E6B6B]'
                                }`}
                              >
                                {scaffold === 'first-sound' && pIdx === 0 && (
                                  <span className="text-slate-900">{ph}</span>
                                )}
                                {scaffold === 'trace' && (
                                  <span className="text-slate-400 tracking-tight">{ph}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        {showTapDots && (
                          <div className="flex mt-1">
                            {entry.phonemes.map((_, dIdx) => (
                              <div
                                key={dIdx}
                                className="w-8 sm:w-9 flex justify-center -ml-[2px] first:ml-0"
                              >
                                <span className="w-2.5 h-2.5 rounded-full border-2 border-[#2E6B6B] bg-white" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {showWriteLine && (
                        <div className="w-20 sm:w-28 h-8 sm:h-9 border-y border-slate-400 relative shrink-0 flex items-center">
                          <div className="w-full border-t border-dashed border-slate-300" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 grid-rows-2 gap-3 flex-1 py-3 relative">
                {showCutLines && (
                  <>
                    <div className="absolute inset-y-3 left-1/2 -translate-x-px border-l border-dashed border-slate-300 pointer-events-none" />
                    <div className="absolute inset-x-0 top-1/2 -translate-y-px border-t border-dashed border-slate-300 pointer-events-none" />
                  </>
                )}
                {pageEntries.map((entry, idx) => {
                  const item = getClipart(entry.clipartId);
                  return (
                    <div
                      key={`${entry.clipartId}-${idx}`}
                      className="rounded-lg border-2 border-[#2E6B6B] bg-white flex flex-col justify-between p-2.5 overflow-hidden"
                    >
                      <div className="h-1 bg-[#F0F7F7] rounded -mx-1 -mt-1" />
                      <div className="flex-1 min-h-0 flex items-center justify-center py-1">
                        {item && (
                          <img
                            src={clipartUrl(item, { colorMode })}
                            alt={entry.word}
                            className="max-w-full max-h-20 object-contain"
                          />
                        )}
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="flex">
                          {entry.phonemes.map((ph, pIdx) => {
                            const isV = highlightVowels && isVowelPhoneme(ph);
                            return (
                              <div
                                key={`${ph}-${pIdx}`}
                                className={`w-7 h-7 sm:w-8 sm:h-8 border-2 flex items-center justify-center text-xs font-extrabold -ml-[2px] first:ml-0 ${
                                  isV
                                    ? 'bg-amber-50 border-amber-500 z-10'
                                    : 'bg-white border-[#2E6B6B]'
                                }`}
                              >
                                {scaffold === 'first-sound' && pIdx === 0 && (
                                  <span className="text-slate-900">{ph}</span>
                                )}
                                {scaffold === 'trace' && (
                                  <span className="text-slate-400">{ph}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        {showTapDots && (
                          <div className="flex">
                            {entry.phonemes.map((_, dIdx) => (
                              <div
                                key={dIdx}
                                className="w-7 sm:w-8 flex justify-center -ml-[2px] first:ml-0"
                              >
                                <span className="w-2 h-2 rounded-full border border-[#2E6B6B] bg-white" />
                              </div>
                            ))}
                          </div>
                        )}
                        {showWriteLine && (
                          <div className="w-full h-5 border-y border-slate-400 relative mt-1 flex items-center">
                            <div className="w-full border-t border-dashed border-slate-300" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-1.5 border-t border-slate-200 flex justify-between text-[8px] text-slate-400">
              <span>Free for home &amp; classroom use · KinderESL.com</span>
              {includeAnswerKey && <span>+ Teacher Answer Key</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
