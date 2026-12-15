'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  SANTA_WISH_OPTIONS,
  generateLetterToSantaPdf,
  normalizeSantaNames,
  type SantaLetterTemplate,
} from '@/lib/letter-to-santa-pdf';
import { clipartUrl, getClipart, type ClipartColorMode } from '@/lib/clipart';
import { ClipartColorToggle } from '@/components/ClipartColorToggle';
import { getPaperLabel, type PaperSizeOption } from '@/lib/pdf-stroke-utils';
import { loadClassesFromStorage, type SavedClass } from '@/lib/my-classes-storage';
import { trackEvent } from '@/lib/analytics';
import { FileDown, Gift, Printer, ShieldCheck, Sparkles, Users } from 'lucide-react';

export function LetterToSantaGenerator() {
  const [template, setTemplate] = useState<SantaLetterTemplate>('picture-wishlist');
  const [namesText, setNamesText] = useState('Emma, Noah, Olivia, Liam');
  const [ageText, setAgeText] = useState('');
  const [includeTracingName, setIncludeTracingName] = useState(true);
  const [selectedWishIds, setSelectedWishIds] = useState<string[]>([
    'book',
    'blocks',
    'doll',
    'robot',
    'crayon',
    'gift',
  ]);
  const [colorMode, setColorMode] = useState<ClipartColorMode>('color');
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [savedClasses, setSavedClasses] = useState<SavedClass[]>([]);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    try {
      const { classes } = loadClassesFromStorage();
      setSavedClasses(classes);
    } catch {
      // ignore storage access issues
    }
  }, []);

  const studentNames = useMemo(() => normalizeSantaNames(namesText), [namesText]);
  const activeName =
    studentNames[Math.min(previewIdx, studentNames.length - 1)] || studentNames[0] || '';

  const activeWishes = useMemo(
    () =>
      SANTA_WISH_OPTIONS.filter((w) => selectedWishIds.includes(w.id)).slice(0, 6),
    [selectedWishIds]
  );

  function toggleWish(id: string) {
    setSelectedWishIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 3) return prev; // keep at least 3 wishes
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 6) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  }

  async function handlePdfAction(mode: 'download' | 'print') {
    setGenerating(true);
    try {
      const bytes = await generateLetterToSantaPdf({
        template,
        studentNames,
        ageText,
        selectedWishIds,
        colorMode,
        paperSize,
        includeTracingName,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      if (mode === 'download') {
        const a = document.createElement('a');
        a.href = url;
        a.download = `letter-to-santa-${studentNames.length}.pdf`;
        a.click();
        trackEvent('letter_to_santa_pdf_download', {
          template,
          paper: paperSize,
          pages: studentNames.length,
          colorMode,
        });
      } else {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        trackEvent('letter_to_santa_pdf_print', {
          template,
          paper: paperSize,
          pages: studentNames.length,
        });
      }
    } finally {
      setGenerating(false);
    }
  }

  const isBw = colorMode === 'bw';
  const iconSrc = (id: string) => {
    const item = getClipart(id);
    return item ? clipartUrl(item, { colorMode }) : '';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Controls */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            1. Letter Style
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTemplate('picture-wishlist')}
              className={`px-3 py-2.5 rounded-xl text-left border text-xs font-bold transition-all ${
                template === 'picture-wishlist'
                  ? 'bg-[#F0F7F7] border-[#2E6B6B] text-[#2E6B6B]'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div>Picture Wish List</div>
              <div className="text-[11px] font-normal opacity-80">Ages 3–5 · Checkboxes + Draw</div>
            </button>
            <button
              type="button"
              onClick={() => setTemplate('guided-letter')}
              className={`px-3 py-2.5 rounded-xl text-left border text-xs font-bold transition-all ${
                template === 'guided-letter'
                  ? 'bg-[#F0F7F7] border-[#2E6B6B] text-[#2E6B6B]'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div>Guided Letter</div>
              <div className="text-[11px] font-normal opacity-80">Ages 5–6 · Ruled Lines</div>
            </button>
          </div>
        </div>

        {/* Student Names + My Classes */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="santa-names" className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              2. Student Name(s) (Up to 30)
            </label>
            <span className="text-[11px] font-semibold text-slate-500">
              {studentNames.length} {studentNames.length === 1 ? 'page' : 'pages'}
            </span>
          </div>
          <textarea
            id="santa-names"
            rows={3}
            value={namesText}
            onChange={(e) => {
              setNamesText(e.target.value);
              setPreviewIdx(0);
            }}
            placeholder="Emma, Noah, Olivia (or leave blank for a blank worksheet)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]/25 focus:border-[#2E6B6B]"
          />

          {savedClasses.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E6B6B]">
                <Users className="w-3.5 h-3.5" />
                <span>My Classes:</span>
              </span>
              {savedClasses.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => {
                    setNamesText(cls.students.slice(0, 30).join(', '));
                    setPreviewIdx(0);
                  }}
                  className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0F7F7] hover:bg-[#dcebeb] text-[#2E6B6B] border border-[#cde0e0] transition-colors"
                >
                  {cls.name} ({cls.students.length})
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeTracingName}
                onChange={(e) => setIncludeTracingName(e.target.checked)}
                className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
              />
              <span>Dotted tracing name on line</span>
            </label>
            <input
              type="text"
              value={ageText}
              onChange={(e) => setAgeText(e.target.value)}
              placeholder="Age (optional)"
              className="w-28 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700"
            />
          </div>
        </div>

        {/* Wish icons selector */}
        {template === 'picture-wishlist' && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              3. Picture Wish Icons (Pick 3–6)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {SANTA_WISH_OPTIONS.map((opt) => {
                const selected = selectedWishIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleWish(opt.id)}
                    className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                      selected
                        ? 'bg-[#F0F7F7] border-[#2E6B6B] ring-1 ring-[#2E6B6B]/20'
                        : 'bg-white border-slate-200 hover:border-slate-300 opacity-70'
                    }`}
                  >
                    <img
                      src={iconSrc(opt.clipartId)}
                      alt={opt.label}
                      className="w-8 h-8 object-contain"
                    />
                    <span className="text-[10px] font-semibold text-slate-700 leading-tight line-clamp-1">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Color Mode + Paper Size */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Ink Mode
            </label>
            <ClipartColorToggle value={colorMode} onChange={setColorMode} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Paper Size
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(['letter', 'a4'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPaperSize(p)}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                    paperSize === p
                      ? 'bg-white text-[#2E6B6B] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {getPaperLabel(p)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Download / Print */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            disabled={generating}
            onClick={() => handlePdfAction('download')}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#2E6B6B] hover:bg-[#245656] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>{generating ? 'Building...' : 'Download PDF'}</span>
          </button>
          <button
            type="button"
            disabled={generating}
            onClick={() => handlePdfAction('print')}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>100% browser-generated PDF. Student names never leave your device.</span>
        </p>
      </div>

      {/* Right Live Preview */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <Gift className="w-4 h-4 text-rose-600" />
            <span>Live Sheet Preview ({getPaperLabel(paperSize)})</span>
          </div>
          {studentNames.length > 1 && (
            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setPreviewIdx((i) => Math.max(0, i - 1))}
                disabled={previewIdx === 0}
                className="px-2 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
              >
                Prev
              </button>
              <span className="font-semibold text-slate-700">
                {previewIdx + 1} / {studentNames.length}
              </span>
              <button
                type="button"
                onClick={() => setPreviewIdx((i) => Math.min(studentNames.length - 1, i + 1))}
                disabled={previewIdx >= studentNames.length - 1}
                className="px-2 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>

        <div
          className={`bg-white rounded-2xl border-4 p-5 sm:p-7 shadow-md space-y-4 ${
            isBw ? 'border-slate-800' : 'border-[#C22B30]'
          }`}
        >
          <div
            className={`border rounded-xl p-4 sm:p-6 space-y-4 ${
              isBw ? 'border-slate-500' : 'border-[#2E6B6B]'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <img
                src={iconSrc('christmas-tree')}
                alt="Christmas tree"
                className="w-11 h-11 object-contain"
              />
              <div className="text-center">
                <h2
                  className={`text-xl sm:text-2xl font-extrabold font-heading ${
                    isBw ? 'text-slate-900' : 'text-[#C22B30]'
                  }`}
                >
                  Dear Santa Claus,
                </h2>
                <p
                  className={`text-[11px] font-semibold ${
                    isBw ? 'text-slate-600' : 'text-[#2E6B6B]'
                  }`}
                >
                  North Pole Express · Preschool &amp; Kindergarten Wish Letter
                </p>
              </div>
              <img
                src={iconSrc('gift')}
                alt="Gift box"
                className="w-11 h-11 object-contain"
              />
            </div>

            {/* Name row */}
            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm font-bold text-slate-800 shrink-0">
                My name is:
              </span>
              <div className="flex-1 border-b-2 border-t border-slate-300 py-1 px-2 relative">
                <div className="border-b border-dashed border-slate-300 pb-0.5 text-lg font-bold tracking-wider text-slate-400">
                  {includeTracingName && activeName ? activeName : '\u00A0'}
                </div>
              </div>
            </div>

            {/* Age & Mood */}
            <div className="space-y-2 text-xs text-slate-700">
              <p className="font-bold">
                I am {ageText.trim() || '_____'} years old. This year I have been:
              </p>
              <div className="flex flex-wrap gap-4">
                {['Super Helpful', 'Kind to Friends', 'Trying My Best'].map((m) => (
                  <span key={m} className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded-xs border border-[#2E6B6B] inline-block" />
                    <span>{m}</span>
                  </span>
                ))}
              </div>
            </div>

            {template === 'picture-wishlist' ? (
              <>
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#2E6B6B]">
                    Check or color up to 3 wishes from my list:
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {activeWishes.map((w) => (
                      <div
                        key={w.id}
                        className={`rounded-xl border p-2.5 flex flex-col items-center gap-1 ${
                          isBw
                            ? 'border-slate-400 bg-slate-50/50'
                            : 'border-[#E3AB38] bg-[#FAF8F3]'
                        }`}
                      >
                        <div className="w-full flex justify-start">
                          <span className="w-3 h-3 rounded-xs border border-[#2E6B6B] inline-block" />
                        </div>
                        <img
                          src={iconSrc(w.clipartId)}
                          alt={w.label}
                          className="w-10 h-10 object-contain"
                        />
                        <span className="text-[11px] font-bold text-slate-800 text-center">
                          {w.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#2E6B6B]">
                    Draw one special wish or a picture for Santa:
                  </p>
                  <div className="h-24 rounded-xl border-2 border-dashed border-[#2E6B6B]/60 bg-white" />
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#2E6B6B]">
                    One thing I am proud of this year:
                  </p>
                  <div className="h-7 border-y border-slate-300 flex items-center">
                    <div className="w-full border-b border-dashed border-slate-300" />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#2E6B6B]">My 3 Christmas wishes:</p>
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#C22B30]">{n}.</span>
                      <div className="flex-1 h-7 border-y border-slate-300 flex items-center">
                        <div className="w-full border-b border-dashed border-slate-300" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#2E6B6B]">
                    A picture for Santa &amp; his reindeer:
                  </p>
                  <div className="h-20 rounded-xl border-2 border-dashed border-[#2E6B6B]/60 bg-white" />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 text-[11px]">
              <img
                src={iconSrc('star')}
                alt="Star"
                className="w-6 h-6 object-contain"
              />
              <span className={`font-bold ${isBw ? 'text-slate-800' : 'text-[#C22B30]'}`}>
                Thank you, Santa! Love, ____________________
              </span>
              <img
                src={iconSrc('candy-cane')}
                alt="Candy cane"
                className="w-6 h-6 object-contain"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#F0F7F7] border border-[#d0e3e3] p-3.5 text-xs text-slate-700 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-[#F2B544] shrink-0 mt-0.5" />
          <span>
            <strong>Teacher Tip:</strong> Print in <strong>B&amp;W Ink-Saver</strong> mode so preschoolers can color the tree, gift box, and wish icons after tracing their name.
          </span>
        </div>
      </div>
    </div>
  );
}
