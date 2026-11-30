'use client';

import React from 'react';
import { Palette } from 'lucide-react';
import type { ClipartColorMode } from '@/lib/clipart';

interface ClipartColorToggleProps {
  value: ClipartColorMode;
  onChange: (mode: ClipartColorMode) => void;
  label?: string;
}

export function ClipartColorToggle({
  value,
  onChange,
  label = 'Illustration Style',
}: ClipartColorToggleProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
          <Palette className="w-3.5 h-3.5 text-[#2E6B6B]" />
          <span>{label}</span>
        </span>
        <span className="text-[11px] font-medium text-slate-500">
          {value === 'color' ? 'Classroom posters & cards' : 'Coloring & ink-saver'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
        <button
          type="button"
          onClick={() => onChange('color')}
          className={`py-2 px-2 rounded-lg font-bold transition-colors ${
            value === 'color'
              ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Full Color
        </button>
        <button
          type="button"
          onClick={() => onChange('bw')}
          className={`py-2 px-2 rounded-lg font-bold transition-colors ${
            value === 'bw'
              ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          B&amp;W (Ink-Saver)
        </button>
      </div>
    </div>
  );
}
