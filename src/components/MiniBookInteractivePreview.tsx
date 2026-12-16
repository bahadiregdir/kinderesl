'use client';

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Scissors,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Layers,
} from 'lucide-react';

interface MiniBookInteractivePreviewProps {
  title: string;
  previewImage: string | null;
  coverImage: string | null;
  pageTexts: string[];
}

const PANEL_LABELS = [
  'Cover',
  'Page 1',
  'Page 2',
  'Page 3',
  'Page 4',
  'Page 5',
  'Page 6',
  'Back Cover',
];

const FOLD_STEPS = [
  {
    step: 1,
    title: 'Print 1 Sheet (No Duplex Needed)',
    instruction:
      'Print the PDF single-sided on US Letter or A4 paper in landscape orientation. All 8 panels are on one side.',
  },
  {
    step: 2,
    title: 'Fold Lengthwise (Hot-Dog Fold)',
    instruction:
      'Fold the paper in half lengthwise (top edge down to bottom edge), crease firmly, then unfold.',
  },
  {
    step: 3,
    title: 'Fold Widthwise & Outer Quarters',
    instruction:
      'Fold in half widthwise (left to right), then fold each outer flap back to the center crease to form 8 equal panels.',
  },
  {
    step: 4,
    title: 'Cut the Center Slit Only',
    instruction:
      'Fold in half widthwise again. Using scissors, cut ONLY along the center crease from the folded spine to the middle intersection.',
  },
  {
    step: 5,
    title: 'Push Together & Fold into a Book',
    instruction:
      'Open flat, fold lengthwise, and gently push the left and right ends inward so the slit opens into a diamond. Wrap the Cover to the front!',
  },
];

function PanelCrop({
  previewImage,
  panelIndex,
  fallbackText,
  label,
}: {
  previewImage: string | null;
  panelIndex: number;
  fallbackText?: string;
  label: string;
}) {
  const col = panelIndex % 4;
  const row = Math.floor(panelIndex / 4);

  if (!previewImage) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-white text-center gap-2">
        <span className="px-2 py-0.5 rounded bg-[#F0F7F7] text-[#2E6B6B] text-[10px] font-bold uppercase tracking-wider">
          {label}
        </span>
        <p className="text-sm font-medium text-slate-800 leading-snug">
          {fallbackText || label}
        </p>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full bg-no-repeat bg-white"
      style={{
        backgroundImage: `url(${previewImage})`,
        backgroundSize: '400% 200%',
        backgroundPosition: `${(col / 3) * 100}% ${row * 100}%`,
      }}
      role="img"
      aria-label={`${label}${fallbackText ? `: ${fallbackText}` : ''}`}
    />
  );
}

export function MiniBookInteractivePreview({
  title,
  previewImage,
  coverImage,
  pageTexts,
}: MiniBookInteractivePreviewProps) {
  const [activeTab, setActiveTab] = useState<'flipbook' | 'fold'>('flipbook');
  // Flipbook spreads: 0 = Cover, 1 = P1-P2, 2 = P3-P4, 3 = P5-P6, 4 = Back Cover
  const [spreadIdx, setSpreadIdx] = useState(0);
  // Fold simulator steps: 0..4
  const [foldStep, setFoldStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay || activeTab !== 'fold') return;
    const timer = setInterval(() => {
      setFoldStep((prev) => (prev + 1) % FOLD_STEPS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [autoPlay, activeTab]);

  const spreads = [
    { label: 'Cover', panels: [0] },
    { label: 'Pages 1 – 2', panels: [1, 2] },
    { label: 'Pages 3 – 4', panels: [3, 4] },
    { label: 'Pages 5 – 6', panels: [5, 6] },
    { label: 'Back Cover', panels: [7] },
  ];

  const currentSpread = spreads[spreadIdx];
  const currentFold = FOLD_STEPS[foldStep];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
      {/* Header & Mode Switcher */}
      <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#2E6B6B]" />
            <span>Interactive Book Preview &amp; Folding Guide</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Flip through the finished 8-page booklet or preview the 1-sheet fold &amp; cut steps.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-200/70 border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('flipbook');
              setAutoPlay(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'flipbook'
                ? 'bg-white text-[#2E6B6B] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Live Flipbook</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('fold')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'fold'
                ? 'bg-white text-[#2E6B6B] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Fold &amp; Cut Steps</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6 bg-[#FAF8F3]/60">
        {activeTab === 'flipbook' ? (
          <div className="space-y-4">
            {/* Booklet Stage */}
            <div className="flex items-center justify-center">
              {currentSpread.panels.length === 1 ? (
                <div className="w-full max-w-[260px] aspect-[432/695] rounded-xl overflow-hidden border-2 border-slate-300 shadow-lg bg-white relative">
                  {currentSpread.panels[0] === 0 && !previewImage && coverImage ? (
                    <img
                      src={coverImage}
                      alt={`${title} cover`}
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <PanelCrop
                      previewImage={previewImage}
                      panelIndex={currentSpread.panels[0]}
                      fallbackText={pageTexts[currentSpread.panels[0]]}
                      label={PANEL_LABELS[currentSpread.panels[0]]}
                    />
                  )}
                </div>
              ) : (
                <div className="w-full max-w-[540px] grid grid-cols-2 rounded-xl overflow-hidden border-2 border-slate-300 shadow-lg bg-white relative">
                  {/* Center Fold Spine Shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-r from-transparent via-slate-900/12 to-transparent z-10"
                  />
                  {currentSpread.panels.map((pIdx, i) => (
                    <div
                      key={pIdx}
                      className={`aspect-[432/695] bg-white ${
                        i === 0 ? 'border-r border-slate-200/80' : ''
                      }`}
                    >
                      <PanelCrop
                        previewImage={previewImage}
                        panelIndex={pIdx}
                        fallbackText={pageTexts[pIdx]}
                        label={PANEL_LABELS[pIdx]}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Page Text Caption */}
            {pageTexts.length > 0 && (
              <div className="max-w-xl mx-auto rounded-xl bg-white border border-slate-200/90 px-4 py-2.5 text-center space-y-1">
                {currentSpread.panels.map((pIdx) =>
                  pageTexts[pIdx] ? (
                    <p key={pIdx} className="text-xs text-slate-700">
                      <span className="font-bold text-[#2E6B6B] mr-1.5">
                        {PANEL_LABELS[pIdx]}:
                      </span>
                      <span>{pageTexts[pIdx]}</span>
                    </p>
                  ) : null
                )}
              </div>
            )}

            {/* Flipbook Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSpreadIdx((prev) => Math.max(0, prev - 1))}
                disabled={spreadIdx === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-[#2E6B6B] hover:text-[#2E6B6B] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-1.5">
                {spreads.map((sp, idx) => (
                  <button
                    key={sp.label}
                    type="button"
                    onClick={() => setSpreadIdx(idx)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                      spreadIdx === idx
                        ? 'bg-[#2E6B6B] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-[#2E6B6B]/50'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setSpreadIdx((prev) => Math.min(spreads.length - 1, prev + 1))
                }
                disabled={spreadIdx === spreads.length - 1}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#245656] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <span>Turn Page</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Animated 3D Paper Stage */}
            <div className="flex flex-col items-center justify-center py-3" style={{ perspective: '1000px' }}>
              {foldStep === 0 && (
                <div className="w-full max-w-[440px] aspect-[11/8.5] rounded-xl border-2 border-slate-300 bg-white shadow-md p-2.5 grid grid-cols-4 grid-rows-2 gap-1.5 transition-all duration-500">
                  {[
                    'P.4 ↓',
                    'P.3 ↓',
                    'P.2 ↓',
                    'P.1 ↓',
                    'P.5',
                    'P.6',
                    'Back',
                    'Cover',
                  ].map((lbl, i) => (
                    <div
                      key={lbl}
                      className={`rounded border border-dashed border-slate-300 flex items-center justify-center text-[11px] font-bold ${
                        i < 4
                          ? 'bg-slate-50 text-slate-500 rotate-180'
                          : i === 7
                            ? 'bg-[#F0F7F7] text-[#2E6B6B] border-[#2E6B6B]/40'
                            : 'bg-slate-50 text-slate-700'
                      }`}
                    >
                      {lbl}
                    </div>
                  ))}
                </div>
              )}

              {foldStep === 1 && (
                <div className="w-full max-w-[440px] aspect-[11/8.5] flex flex-col justify-center items-center relative">
                  <div className="w-full h-1/2 rounded-t-xl border-2 border-b border-dashed border-slate-300 bg-slate-100/80 grid grid-cols-4 gap-1.5 p-2 transition-all duration-500 origin-bottom"
                    style={{ transform: 'rotateX(-55deg)' }}
                  >
                    {['P.4', 'P.3', 'P.2', 'P.1'].map((lbl) => (
                      <div key={lbl} className="rounded bg-white/70 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-400">
                        {lbl}
                      </div>
                    ))}
                  </div>
                  <div className="w-full h-1/2 rounded-b-xl border-2 border-t-2 border-[#2E6B6B] bg-white shadow-md grid grid-cols-4 gap-1.5 p-2">
                    {['P.5', 'P.6', 'Back', 'Cover'].map((lbl, i) => (
                      <div
                        key={lbl}
                        className={`rounded border flex items-center justify-center text-[11px] font-bold ${
                          i === 3
                            ? 'bg-[#F0F7F7] text-[#2E6B6B] border-[#2E6B6B]/40'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {lbl}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {foldStep === 2 && (
                <div className="w-full max-w-[440px] aspect-[11/8.5] flex items-center justify-center">
                  <div className="w-1/2 h-full rounded-xl border-2 border-[#2E6B6B] bg-white shadow-lg grid grid-cols-2 grid-rows-2 gap-1.5 p-2.5 transition-all duration-500">
                    {['P.2 ↓', 'P.1 ↓', 'Back', 'Cover'].map((lbl, i) => (
                      <div
                        key={lbl}
                        className={`rounded border border-dashed border-slate-300 flex items-center justify-center text-xs font-bold ${
                          i < 2
                            ? 'bg-slate-50 text-slate-500 rotate-180'
                            : i === 3
                              ? 'bg-[#F0F7F7] text-[#2E6B6B] border-[#2E6B6B]/50'
                              : 'bg-slate-50 text-slate-700'
                        }`}
                      >
                        {lbl}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {foldStep === 3 && (
                <div className="w-full max-w-[440px] aspect-[11/8.5] flex items-center justify-center">
                  <div className="w-1/2 h-full rounded-xl border-2 border-slate-300 bg-white shadow-lg grid grid-cols-2 grid-rows-2 gap-1.5 p-2.5 relative">
                    {/* Cut Line Highlight */}
                    <div className="absolute left-0 right-1/2 top-1/2 -translate-y-1/2 border-t-[3px] border-dashed border-rose-500 z-10 flex items-center">
                      <span className="-ml-3 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold shadow-sm inline-flex items-center gap-1">
                        <Scissors className="w-3 h-3" />
                        <span>Cut</span>
                      </span>
                    </div>
                    {['Folded Spine', 'Open Edge', 'Folded Spine', 'Open Edge'].map(
                      (lbl, i) => (
                        <div
                          key={i}
                          className="rounded border border-slate-200 bg-slate-50/80 flex items-center justify-center text-[10px] font-semibold text-slate-500 text-center p-1"
                        >
                          {lbl}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {foldStep === 4 && (
                <div className="w-full max-w-[440px] aspect-[11/8.5] flex items-center justify-center">
                  <div className="w-[180px] aspect-[432/695] rounded-xl border-2 border-[#2E6B6B] bg-white shadow-xl overflow-hidden relative transition-all duration-500">
                    {previewImage ? (
                      <PanelCrop
                        previewImage={previewImage}
                        panelIndex={0}
                        fallbackText={pageTexts[0]}
                        label="Cover"
                      />
                    ) : coverImage ? (
                      <img
                        src={coverImage}
                        alt={`${title} cover`}
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-[#F0F7F7] text-center">
                        <BookOpen className="w-8 h-8 text-[#2E6B6B] mb-2" />
                        <span className="text-xs font-bold text-slate-900">{title}</span>
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow-xs">
                      Ready!
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Step Description Box */}
            <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2E6B6B]">
                  Step {currentFold.step} of {FOLD_STEPS.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAutoPlay((p) => !p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 transition-colors"
                  >
                    {autoPlay ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Auto-Play</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setFoldStep(0);
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                    aria-label="Reset steps"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="text-sm font-bold text-slate-900 font-heading">
                {currentFold.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {currentFold.instruction}
              </p>
            </div>

            {/* Step Navigation */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setFoldStep((prev) => Math.max(0, prev - 1));
                }}
                disabled={foldStep === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-[#2E6B6B] hover:text-[#2E6B6B] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev Step</span>
              </button>

              <div className="flex items-center gap-1.5">
                {FOLD_STEPS.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setFoldStep(idx);
                    }}
                    className={`w-7 h-7 rounded-full text-xs font-bold transition-colors ${
                      foldStep === idx
                        ? 'bg-[#2E6B6B] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-[#2E6B6B]/50'
                    }`}
                  >
                    {s.step}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setFoldStep((prev) => Math.min(FOLD_STEPS.length - 1, prev + 1));
                }}
                disabled={foldStep === FOLD_STEPS.length - 1}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#245656] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <span>Next Step</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
