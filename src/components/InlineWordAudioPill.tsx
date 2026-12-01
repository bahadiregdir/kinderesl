'use client';

import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';

interface InlineWordAudioPillProps {
  word: string;
  audioUrl?: string | null;
}

export function InlineWordAudioPill({ word, audioUrl }: InlineWordAudioPillProps) {
  const [playing, setPlaying] = useState(false);

  const handlePlay = () => {
    setPlaying(true);
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.onended = () => setPlaying(false);
      audio.onerror = () => setPlaying(false);
      audio.play().catch(() => setPlaying(false));
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = 0.85;
      utter.onend = () => setPlaying(false);
      utter.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utter);
      return;
    }
    setTimeout(() => setPlaying(false), 500);
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
        playing
          ? 'bg-[#2E6B6B] text-white border-[#2E6B6B] scale-105 shadow-xs'
          : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B] hover:text-[#2E6B6B]'
      }`}
    >
      <Volume2 className="w-3.5 h-3.5" />
      <span className="capitalize">{word}</span>
    </button>
  );
}
