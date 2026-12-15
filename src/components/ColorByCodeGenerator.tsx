'use client';

import React, { useMemo, useState } from 'react';
import {
  COLOR_BY_CODE_TEMPLATES,
  generateColorByCodePdf,
  getDefaultCodes,
  type ColorCodeMode,
} from '@/lib/color-by-code-pdf';
import { getPaperLabel, type PaperSizeOption } from '@/lib/pdf-stroke-utils';
import { trackEvent } from '@/lib/analytics';
import { Eye, FileDown, Palette, Printer, ShieldCheck, Sparkles } from 'lucide-react';

export function ColorByCodeGenerator() {
  const [templateId, setTemplateId] = useState('christmas-tree');
  const [mode, setMode] = useState<ColorCodeMode>('sight-words');
  const [codes, setCodes] = useState<string[]>(getDefaultCodes('sight-words'));
  const [showColorDotsInKey, setShowColorDotsInKey] = useState(true);
  const [previewColored, setPreviewColored] = useState(false);
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [generating, setGenerating] = useState(false);

  const template = useMemo(
    () =>
      COLOR_BY_CODE_TEMPLATES.find((t) => t.id === templateId) ||
      COLOR_BY_CODE_TEMPLATES[0],
    [templateId]
  );

  function handleModeChange(next: ColorCodeMode) {
    setMode(next);
    setCodes(getDefaultCodes(next));
  }

  function updateCode(index: number, val: string) {
    setCodes((prev) => {
      const copy = [...prev];
      copy[index] = val.slice(0, 8);
      return copy;
    });
  }

  async function handlePdfAction(action: 'download' | 'print') {
    setGenerating(true);
    try {
      const bytes = await generateColorByCodePdf({
        templateId,
        mode,
        codes,
        paperSize,
        showColorDotsInKey,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      if (action === 'download') {
        const a = document.createElement('a');
        a.href = url;
        a.download = `color-by-code-${template.id}.pdf`;
        a.click();
        trackEvent('color_by_code_pdf_download', {
          template: template.id,
          mode,
          paper: paperSize,
        });
      } else {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        trackEvent('color_by_code_pdf_print', {
          template: template.id,
          mode,
          paper: paperSize,
        });
      }
    } finally {
      setGenerating(false);
    }
  }

  const modeTitle =
    mode === 'numbers'
      ? 'Color by Number'
      : mode === 'letters'
      ? 'Color by Letter'
      : 'Color by Sight Word';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Controls */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            1. Choose Picture Template
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
            {COLOR_BY_CODE_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTemplateId(t.id)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  templateId === t.id
                    ? 'bg-[#F0F7F7] border-[#2E6B6B] text-[#2E6B6B]'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold">{t.name}</div>
                <div className="text-[10px] font-semibold opacity-75">{t.season}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            2. Code Type
          </label>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(
              [
                { id: 'sight-words', label: 'Sight Words' },
                { id: 'numbers', label: 'Numbers' },
                { id: 'letters', label: 'Letters' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                  mode === m.id
                    ? 'bg-white text-[#2E6B6B] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* 5 Custom Code Inputs */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            3. Customize Codes (5 Colors)
          </label>
          <div className="space-y-2">
            {template.slots.map((slot, idx) => (
              <div
                key={slot.colorName + idx}
                className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5"
              >
                <span
                  className="w-5 h-5 rounded-full border border-slate-400 shrink-0"
                  style={{ backgroundColor: slot.hex }}
                />
                <span className="text-xs font-semibold text-slate-700 w-20 shrink-0">
                  {slot.colorName}
                </span>
                <input
                  type="text"
                  value={codes[idx] ?? ''}
                  onChange={(e) => updateCode(idx, e.target.value)}
                  placeholder={getDefaultCodes(mode)[idx]}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2E6B6B]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showColorDotsInKey}
              onChange={(e) => setShowColorDotsInKey(e.target.checked)}
              className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
            />
            <span>Color dots in key (Pre-K)</span>
          </label>

          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(['letter', 'a4'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPaperSize(p)}
                className={`py-1 rounded-lg text-xs font-bold transition-all ${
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
          <span>Free crisp vector PDF — never blurry when printed.</span>
        </p>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <Palette className="w-4 h-4 text-[#2E6B6B]" />
            <span>Live Preview ({getPaperLabel(paperSize)})</span>
          </div>
          <button
            type="button"
            onClick={() => setPreviewColored((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
              previewColored
                ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{previewColored ? 'Showing Answer Preview' : 'Preview Colored Result'}</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-heading">
                {modeTitle}: {template.name}
              </h2>
              <p className="text-xs text-slate-500">
                Match each code to the color key below and color neatly!
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-500">Name: ____________</div>
          </div>

          {/* Color Key */}
          <div className="grid grid-cols-5 gap-2 bg-[#F0F7F7]/70 border border-[#d0e3e3] rounded-xl p-2.5">
            {template.slots.map((slot, idx) => (
              <div key={slot.colorName + idx} className="flex items-center gap-1.5 justify-center">
                {showColorDotsInKey && (
                  <span
                    className="w-4 h-4 rounded-full border border-slate-400 shrink-0"
                    style={{ backgroundColor: slot.hex }}
                  />
                )}
                <span className="text-[11px] font-bold text-slate-800 truncate">
                  {codes[idx] || getDefaultCodes(mode)[idx]} = {slot.colorName}
                </span>
              </div>
            ))}
          </div>

          {/* Vector SVG matching PDF 1:1 */}
          <div className="max-w-md mx-auto">
            <svg viewBox="0 0 100 100" className="w-full h-auto">
              {template.regions.map((region, idx) => {
                const slot = template.slots[region.slotIndex];
                const fill = previewColored ? slot.hex : '#FFFFFF';
                const labelText =
                  codes[region.slotIndex] || getDefaultCodes(mode)[region.slotIndex];
                const textFill = previewColored ? '#FFFFFF' : '#334155';

                return (
                  <g key={idx}>
                    {region.kind === 'polygon' && region.points && (
                      <polygon
                        points={region.points.map((p) => p.join(',')).join(' ')}
                        fill={fill}
                        stroke="#1E293B"
                        strokeWidth="0.7"
                        strokeLinejoin="round"
                      />
                    )}
                    {region.kind === 'circle' &&
                      region.cx !== undefined &&
                      region.cy !== undefined &&
                      region.r !== undefined && (
                        <circle
                          cx={region.cx}
                          cy={region.cy}
                          r={region.r}
                          fill={fill}
                          stroke="#1E293B"
                          strokeWidth="0.7"
                        />
                      )}
                    <text
                      x={region.labelX}
                      y={region.labelY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={labelText.length > 3 ? '3.3' : '4.2'}
                      fontWeight="700"
                      fill={textFill}
                      style={{
                        paintOrder: previewColored ? 'stroke' : undefined,
                        stroke: previewColored ? 'rgba(15,23,42,0.55)' : undefined,
                        strokeWidth: previewColored ? '0.6' : undefined,
                      }}
                    >
                      {labelText}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="rounded-xl bg-[#F0F7F7] border border-[#d0e3e3] p-3.5 text-xs text-slate-700 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-[#F2B544] shrink-0 mt-0.5" />
          <span>
            <strong>Teacher Tip:</strong> Keep <strong>Color dots in key</strong> checked for ages 3–5 who are still learning color words, or uncheck it for Kindergarten reading practice!
          </span>
        </div>
      </div>
    </div>
  );
}
