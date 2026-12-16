'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

export function PrintSongButton({ slug }: { slug: string }) {
  function handlePrint() {
    trackEvent('song_print_lyrics', { slug });
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'interaction',
        category: 'song',
        action: 'print_lyrics',
        target: slug,
      }),
      keepalive: true,
    }).catch(() => {});
    window.print();
  }

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#245656] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
    >
      <Printer className="w-4 h-4" />
      <span>Print Lyrics &amp; Motions</span>
    </button>
  );
}
