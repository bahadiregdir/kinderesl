'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  HOLIDAY_CARD_PRESETS,
  generateHolidayCardsPdf,
  normalizeCardNames,
  type HolidayCardLayout,
  type HolidayCardPreset,
} from '@/lib/holiday-cards-pdf';
import { clipartUrl, getClipart, type ClipartColorMode } from '@/lib/clipart';
import { ClipartColorToggle } from '@/components/ClipartColorToggle';
import { getPaperLabel, type PaperSizeOption } from '@/lib/pdf-stroke-utils';
import { loadClassesFromStorage, type SavedClass } from '@/lib/my-classes-storage';
import { trackEvent } from '@/lib/analytics';
import { FileDown, Printer, ShieldCheck, Sparkles, Tag, Users } from 'lucide-react';

const CARD_ICON_CHOICES = [
  'christmas-tree',
  'snowman',
  'gift',
  'star',
  'bell',
  'candy-cane',
  'apple',
  'balloon',
];

export function HolidayCardsGenerator() {
  const defaultPreset = HOLIDAY_CARD_PRESETS[0];
  const [layout, setLayout] = useState<HolidayCardLayout>('cards-4');
  const [headline, setHeadline] = useState(defaultPreset.headline);
  const [subline, setSubline] = useState(defaultPreset.subline);
  const [fromText, setFromText] = useState('Ms. Taylor');
  const [namesText, setNamesText] = useState('Emma, Noah, Olivia, Liam');
  const [clipartId, setClipartId] = useState(defaultPreset.clipartId);
  const [colorMode, setColorMode] = useState<ClipartColorMode>('color');
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [savedClasses, setSavedClasses] = useState<SavedClass[]>([]);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    try {
      const { classes } = loadClassesFromStorage();
      setSavedClasses(classes);
    } catch {
      // ignore storage access issues
    }
  }, []);

  const studentNames = useMemo(() => normalizeCardNames(namesText), [namesText]);
  const perPage = layout === 'cards-4' ? 4 : 8;
  const previewNames = studentNames.slice(0, perPage);

  function applyPreset(preset: HolidayCardPreset) {
    setHeadline(preset.headline);
    setSubline(preset.subline);
    setClipartId(preset.clipartId);
  }

  async function handlePdfAction(action: 'download' | 'print') {
    setGenerating(true);
    try {
      const bytes = await generateHolidayCardsPdf({
        layout,
        headline,
        subline,
        fromText,
        studentNames,
        clipartId,
        colorMode,
        paperSize,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      if (action === 'download') {
        const a = document.createElement('a');
        a.href = url;
        a.download = `classroom-${layout}-${studentNames.length}.pdf`;
        a.click();
        trackEvent('holiday_cards_pdf_download', {
          layout,
          paper: paperSize,
          count: studentNames.length,
          colorMode,
        });
      } else {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        trackEvent('holiday_cards_pdf_print', {
          layout,
          paper: paperSize,
          count: studentNames.length,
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
      {/* Controls */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            1. Layout
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLayout('cards-4')}
              className={`px-3 py-2.5 rounded-xl text-left border text-xs font-bold transition-all ${
                layout === 'cards-4'
                  ? 'bg-[#F0F7F7] border-[#2E6B6B] text-[#2E6B6B]'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div>Greeting Cards (4/page)</div>
              <div className="text-[11px] font-normal opacity-80">Half-quarter classroom cards</div>
            </button>
            <button
              type="button"
              onClick={() => setLayout('tags-8')}
              className={`px-3 py-2.5 rounded-xl text-left border text-xs font-bold transition-all ${
                layout === 'tags-8'
                  ? 'bg-[#F0F7F7] border-[#2E6B6B] text-[#2E6B6B]'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div>Gift Tags (8/page)</div>
              <div className="text-[11px] font-normal opacity-80">With hole-punch guide</div>
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            2. Theme Preset (Holiday &amp; Year-Round)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {HOLIDAY_CARD_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 hover:bg-[#F0F7F7] hover:text-[#2E6B6B] text-slate-700 border border-slate-200 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Text inputs */}
        <div className="space-y-3">
          <div>
            <label htmlFor="card-headline" className="text-xs font-bold text-slate-700 block mb-1">
              Greeting Title
            </label>
            <input
              id="card-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
            />
          </div>
          {layout === 'cards-4' && (
            <div>
              <label htmlFor="card-subline" className="text-xs font-bold text-slate-700 block mb-1">
                Short Message
              </label>
              <input
                id="card-subline"
                type="text"
                value={subline}
                onChange={(e) => setSubline(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
              />
            </div>
          )}
          <div>
            <label htmlFor="card-from" className="text-xs font-bold text-slate-700 block mb-1">
              From (Teacher / Family)
            </label>
            <input
              id="card-from"
              type="text"
              value={fromText}
              onChange={(e) => setFromText(e.target.value)}
              placeholder="Ms. Taylor"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
            />
          </div>
        </div>

        {/* Recipient names + My Classes */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="card-names" className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              3. Student Names (Up to 32)
            </label>
            <span className="text-[11px] font-semibold text-slate-500">
              {Math.ceil(studentNames.length / perPage)} page(s)
            </span>
          </div>
          <textarea
            id="card-names"
            rows={2}
            value={namesText}
            onChange={(e) => setNamesText(e.target.value)}
            placeholder="Emma, Noah, Olivia, Liam"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
          />
          {savedClasses.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E6B6B]">
                <Users className="w-3.5 h-3.5" />
                <span>My Classes:</span>
              </span>
              {savedClasses.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setNamesText(cls.students.slice(0, 32).join(', '))}
                  className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0F7F7] hover:bg-[#dcebeb] text-[#2E6B6B] border border-[#cde0e0] transition-colors"
                >
                  {cls.name} ({cls.students.length})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Icon picker */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            4. Illustration
          </label>
          <div className="grid grid-cols-4 gap-2">
            {CARD_ICON_CHOICES.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setClipartId(id)}
                className={`p-2 rounded-xl border flex items-center justify-center transition-all ${
                  clipartId === id
                    ? 'bg-[#F0F7F7] border-[#2E6B6B] ring-1 ring-[#2E6B6B]/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <img
                  src={iconSrc(id)}
                  alt={id}
                  className="w-8 h-8 object-contain"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ClipartColorToggle value={colorMode} onChange={setColorMode} />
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

        <div className="grid grid-cols-2 gap-3 pt-1">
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
          <span>Dashed cut lines included on every page.</span>
        </p>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-7 space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
          <Tag className="w-4 h-4 text-[#2E6B6B]" />
          <span>Page 1 Preview ({getPaperLabel(paperSize)})</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-md">
          <div className={`grid grid-cols-2 gap-3`}>
            {Array.from({ length: perPage }).map((_, idx) => {
              const name = previewNames[idx] || '';
              return (
                <div
                  key={idx}
                  className="border border-dashed border-slate-300 p-1.5 rounded-lg bg-white"
                >
                  <div
                    className={`border-2 rounded-md p-3 h-full flex ${
                      layout === 'cards-4'
                        ? 'flex-col items-center text-center justify-between gap-2 min-h-[210px]'
                        : 'flex-row items-center gap-3 min-h-[100px]'
                    } ${isBw ? 'border-slate-700' : 'border-[#2E6B6B]'}`}
                  >
                    {layout === 'tags-8' && (
                      <span className="w-3 h-3 rounded-full border border-[#2E6B6B] shrink-0" />
                    )}
                    <img
                      src={iconSrc(clipartId)}
                      alt={headline}
                      className={layout === 'cards-4' ? 'w-16 h-16 object-contain' : 'w-12 h-12 object-contain shrink-0'}
                    />
                    <div className={layout === 'cards-4' ? 'space-y-1 w-full' : 'space-y-0.5 min-w-0 flex-1'}>
                      <div
                        className={`font-extrabold font-heading leading-tight ${
                          layout === 'cards-4' ? 'text-base' : 'text-xs'
                        } ${isBw ? 'text-slate-900' : 'text-[#C22B30]'}`}
                      >
                        {headline || 'Happy Holidays!'}
                      </div>
                      {layout === 'cards-4' && subline && (
                        <p className="text-[11px] text-slate-500 leading-snug">{subline}</p>
                      )}
                      <div className="pt-1 text-left text-[11px] text-slate-800 space-y-0.5">
                        <div className="font-bold truncate">
                          To: {name || '____________'}
                        </div>
                        <div className="text-slate-600 truncate">
                          From: {fromText || '__________'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-[#F0F7F7] border border-[#d0e3e3] p-3.5 text-xs text-slate-700 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-[#F2B544] shrink-0 mt-0.5" />
          <span>
            <strong>Teacher Tip:</strong> Print on cardstock in <strong>B&amp;W Ink-Saver</strong> mode and let students color their own cards or gift tags for parents!
          </span>
        </div>
      </div>
    </div>
  );
}
