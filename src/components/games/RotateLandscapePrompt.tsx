'use client';

import React, { useEffect, useState } from 'react';
import { RotateCw, Smartphone } from 'lucide-react';

interface RotateLandscapePromptProps {
  /** Optional className for positioning (defaults to absolute inset-0 inside game frame). */
  className?: string;
}

/**
 * Shows a friendly, dismissible "Rotate to Landscape" overlay on mobile portrait
 * viewports (< 768px width and height > width). Automatically hides when rotated.
 */
export function RotateLandscapePrompt({ className = '' }: RotateLandscapePromptProps) {
  const [isMobilePortrait, setIsMobilePortrait] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const check = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsMobilePortrait(w < 768 && h > w);
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  if (!isMobilePortrait || dismissed) return null;

  return (
    <div
      className={`absolute inset-0 z-40 bg-slate-950/92 backdrop-blur-xs text-white flex flex-col items-center justify-center p-4 text-center ${className}`}
      role="dialog"
      aria-label="Rotate device to landscape"
    >
      <div className="flex items-center justify-center gap-2 mb-2.5 text-amber-300">
        <Smartphone className="w-7 h-7 -rotate-90 transition-transform" />
        <RotateCw className="w-5 h-5" />
      </div>
      <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-white">
        Rotate Phone for Best View
      </h3>
      <p className="text-[11px] sm:text-xs text-slate-300 max-w-[260px] mt-1 leading-relaxed">
        Smartboard games are built in 16:9 widescreen. Turn your phone sideways for full-size buttons!
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="mt-3 px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-[11px] font-bold text-white transition-colors"
      >
        Preview in Portrait Anyway
      </button>
    </div>
  );
}
