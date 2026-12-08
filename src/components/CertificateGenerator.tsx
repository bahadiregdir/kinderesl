'use client';

import React, { useMemo, useState } from 'react';
import {
  CERTIFICATE_PRESETS,
  generateCertificatePdf,
  normalizeStudentNames,
  type CertificatePreset,
  type CertificateTheme,
} from '@/lib/certificate-pdf';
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
import { Award, FileDown, Printer, Search, ShieldCheck, Sparkles } from 'lucide-react';

export function CertificateGenerator() {
  const defaultPreset = CERTIFICATE_PRESETS[0];
  const [awardTitle, setAwardTitle] = useState(defaultPreset.awardTitle);
  const [namesText, setNamesText] = useState('Emma, Noah, Olivia, Liam');
  const [reasonLine, setReasonLine] = useState(defaultPreset.reasonLine);
  const [teacherName, setTeacherName] = useState('Ms. Taylor');
  const [dateText, setDateText] = useState('December 2026');
  const [clipartId, setClipartId] = useState(defaultPreset.clipartId);
  const [theme, setTheme] = useState<CertificateTheme>('teal-gold');
  const [colorMode, setColorMode] = useState<ClipartColorMode>('color');
  const [paperSize, setPaperSize] = useState<PaperSizeOption>('letter');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewIdx, setPreviewIdx] = useState(0);
  const [generating, setGenerating] = useState(false);

  const studentNames = useMemo(() => normalizeStudentNames(namesText), [namesText]);
  const activeStudent = studentNames[Math.min(previewIdx, studentNames.length - 1)] || studentNames[0];
  const filteredClipart = useMemo(() => searchClipart(searchQuery), [searchQuery]);
  const activeClipart = getClipart(clipartId);

  function applyPreset(preset: CertificatePreset) {
    setAwardTitle(preset.awardTitle);
    setReasonLine(preset.reasonLine);
    if (getClipart(preset.clipartId)) {
      setClipartId(preset.clipartId);
    }
  }

  async function handlePdfAction(mode: 'download' | 'print') {
    setGenerating(true);
    try {
      const bytes = await generateCertificatePdf({
        awardTitle,
        studentNames,
        reasonLine,
        teacherName,
        dateText,
        clipartId,
        theme,
        colorMode,
        paperSize,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      if (mode === 'download') {
        const a = document.createElement('a');
        a.href = url;
        a.download = `certificates-${studentNames.length}.pdf`;
        a.click();
        trackEvent('certificate_pdf_download', {
          paper: paperSize,
          pages: studentNames.length,
          theme,
        });
      } else {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        trackEvent('certificate_pdf_print', {
          paper: paperSize,
          pages: studentNames.length,
          theme,
        });
      }
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } finally {
      setGenerating(false);
    }
  }

  const borderClasses =
    theme === 'bw'
      ? 'border-slate-800 bg-white'
      : theme === 'sunny'
      ? 'border-amber-500 bg-amber-50/40'
      : 'border-[#2E6B6B] bg-[#F0F7F7]/40';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
            Award Presets
          </label>
          <div className="flex flex-wrap gap-1.5">
            {CERTIFICATE_PRESETS.map((preset) => (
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
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
            Award Title
          </label>
          <input
            type="text"
            value={awardTitle}
            onChange={(e) => setAwardTitle(e.target.value)}
            maxLength={40}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Student Name(s) — up to 30 kids
            </label>
            <span className="text-xs font-bold text-[#2E6B6B]">{studentNames.length} certs</span>
          </div>
          <textarea
            rows={2}
            value={namesText}
            onChange={(e) => {
              setNamesText(e.target.value);
              setPreviewIdx(0);
            }}
            placeholder="Emma, Noah, Olivia..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
            Achievement Message
          </label>
          <input
            type="text"
            value={reasonLine}
            onChange={(e) => setReasonLine(e.target.value)}
            maxLength={90}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
              Teacher / Presenter
            </label>
            <input
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              maxLength={32}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
              Date
            </label>
            <input
              type="text"
              value={dateText}
              onChange={(e) => setDateText(e.target.value)}
              maxLength={24}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
              Border Style
            </label>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'teal-gold', label: 'Teal' },
                  { id: 'sunny', label: 'Gold' },
                  { id: 'bw', label: 'B&W' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`py-1.5 rounded-lg text-xs font-bold border ${
                    theme === t.id
                      ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
              Paper (Landscape)
            </label>
            <div className="grid grid-cols-2 gap-1">
              {(['letter', 'a4'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPaperSize(p)}
                  className={`py-1.5 rounded-lg text-xs font-bold border ${
                    paperSize === p
                      ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {p === 'letter' ? 'Letter' : 'A4'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {theme !== 'bw' && <ClipartColorToggle value={colorMode} onChange={setColorMode} />}

        <div className="border-t border-slate-200 pt-3 space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Choose award mascot..."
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
                  src={clipartUrl(item, { colorMode: theme === 'bw' ? 'bw' : colorMode })}
                  alt={formatClipartLabel(item)}
                  className="w-full h-7 object-contain"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            disabled={generating}
            onClick={() => handlePdfAction('download')}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-900 font-extrabold text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            <FileDown className="w-4 h-4" />
            <span>
              {generating ? 'Building PDF...' : `Download ${studentNames.length} Certificate(s)`}
            </span>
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
          <span>Landscape {getPaperLabel(paperSize)} PDF · Up to 30 kids in one download.</span>
        </p>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-7 bg-slate-100 rounded-2xl border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            Certificate {Math.min(previewIdx + 1, studentNames.length)} of {studentNames.length}
          </span>
          <div className="flex flex-wrap gap-1">
            {studentNames.slice(0, 8).map((n, i) => (
              <button
                key={n}
                type="button"
                onClick={() => setPreviewIdx(i)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  i === previewIdx
                    ? 'bg-[#2E6B6B] text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className={`rounded-xl border-4 p-2 shadow-sm ${borderClasses}`}>
          <div className="bg-white rounded-lg border-2 border-[#F2B544] p-6 sm:p-8 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#F0F7F7] border border-[#F2B544] text-lg sm:text-xl font-black uppercase tracking-wide text-[#2E6B6B]">
              <Award className="w-5 h-5 text-[#F2B544]" />
              <span>{awardTitle || 'Certificate of Achievement'}</span>
            </div>

            {activeClipart && (
              <img
                src={clipartUrl(activeClipart, { colorMode: theme === 'bw' ? 'bw' : colorMode })}
                alt={formatClipartLabel(activeClipart)}
                className="w-16 h-16 object-contain mx-auto"
              />
            )}

            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
              This Certificate is Proudly Presented To
            </div>

            <div className="text-3xl sm:text-4xl font-black text-slate-900 border-b-2 border-[#F2B544] pb-2 max-w-sm mx-auto">
              {activeStudent}
            </div>

            <p className="text-sm italic text-slate-600 max-w-md mx-auto">
              {reasonLine || 'For outstanding effort and kindness in class!'}
            </p>

            <div className="grid grid-cols-2 gap-8 pt-6 max-w-md mx-auto text-xs">
              <div>
                <div className="font-bold text-slate-900 border-b border-slate-800 pb-1">
                  {teacherName || 'Teacher'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Teacher / Presenter</div>
              </div>
              <div>
                <div className="font-bold text-slate-900 border-b border-slate-800 pb-1">
                  {dateText || ' '}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Date</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
