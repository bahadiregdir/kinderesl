'use client';

import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

interface LiteYouTubeEmbedProps {
  slug: string;
  youtubeId: string;
  title: string;
  thumbnailUrl?: string | null;
}

export function LiteYouTubeEmbed({
  slug,
  youtubeId,
  title,
  thumbnailUrl,
}: LiteYouTubeEmbedProps) {
  const [activated, setActivated] = useState(false);
  const poster =
    thumbnailUrl?.trim() ||
    `https://i.ytimg.com/vi/${encodeURIComponent(youtubeId)}/hqdefault.jpg`;

  function handleActivate() {
    setActivated(true);
    trackEvent('song_play', { slug });
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'interaction',
        category: 'song',
        action: 'play',
        target: slug,
      }),
      keepalive: true,
    }).catch(() => {});
  }

  if (activated) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleActivate}
      aria-label={`Play video: ${title}`}
      className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm text-left focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
    >
      <img
        src={poster}
        alt={`${title} video thumbnail`}
        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-300"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/15 to-transparent" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#C22B30] group-hover:bg-[#a82328] text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
          <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white ml-1" />
        </span>
      </span>
      <span className="absolute bottom-3 left-4 right-4 text-xs font-semibold text-white/95 flex items-center justify-between">
        <span>Click to load privacy-enhanced YouTube player</span>
        <span className="px-2 py-0.5 rounded bg-slate-900/75 text-[11px]">youtube-nocookie</span>
      </span>
    </button>
  );
}
