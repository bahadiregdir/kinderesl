'use client';

import React from 'react';
import { Printer } from 'lucide-react';

export function PrintSongButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#245656] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
    >
      <Printer className="w-4 h-4" />
      <span>Print Lyrics &amp; Motions</span>
    </button>
  );
}
