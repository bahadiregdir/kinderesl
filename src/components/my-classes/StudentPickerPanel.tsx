'use client';

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useMyClasses } from '@/context/MyClassesContext';
import type { SavedClass } from '@/lib/my-classes-storage';

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.08, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.26);
    });
  } catch {
    // Audio optional
  }
}

export function StudentPickerPanel({
  cls,
  gameSlug = 'classroom-picker',
}: {
  cls: SavedClass;
  gameSlug?: string;
}) {
  const { getGameSession, recordPickedStudent, resetPickerHistory } = useMyClasses();
  const [avoidRepeats, setAvoidRepeats] = useState(true);
  const [includeAbsent, setIncludeAbsent] = useState(false);
  const [muted, setMuted] = useState(false);
  const [picking, setPicking] = useState(false);
  const [displayStudent, setDisplayStudent] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const session = getGameSession(gameSlug, cls.id);
  const absentSet = new Set(cls.absentStudents || []);
  const eligible = cls.students.filter((s) => includeAbsent || !absentSet.has(s));
  const pool = avoidRepeats
    ? eligible.filter((s) => !session.pickerHistory.includes(s))
    : eligible;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const handlePick = () => {
    if (picking || eligible.length === 0) return;
    const activePool = pool.length > 0 ? pool : eligible;
    if (pool.length === 0 && avoidRepeats) {
      resetPickerHistory(gameSlug, cls.id);
    }

    setPicking(true);
    let ticks = 0;
    timerRef.current = window.setInterval(() => {
      const rand = activePool[Math.floor(Math.random() * activePool.length)];
      setDisplayStudent(rand);
      ticks += 1;
      if (ticks >= 10) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        const winner = activePool[Math.floor(Math.random() * activePool.length)];
        setDisplayStudent(winner);
        recordPickedStudent(gameSlug, cls.id, winner);
        if (!muted) playChime();
        setPicking(false);
      }
    }, 65);
  };

  if (cls.students.length === 0) {
    return (
      <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-600">
        Add students to <strong>{cls.name}</strong> to use the Student Picker.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">
            Student Picker · {cls.name}
          </h3>
          <p className="text-[11px] text-slate-500">
            {pool.length} of {eligible.length} students remaining in this round
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute chime' : 'Mute chime'}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              resetPickerHistory(gameSlug, cls.id);
              setDisplayStudent(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Big Smartboard-friendly Reveal Stage */}
      <div className="rounded-2xl bg-gradient-to-br from-[#2E6B6B] to-[#1e4949] text-white p-6 sm:p-8 text-center space-y-4 shadow-sm">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#FDE68A] text-[11px] font-extrabold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{picking ? 'Picking...' : displayStudent ? 'Selected Student' : 'Ready'}</span>
        </span>

        <div className="min-h-[64px] flex items-center justify-center">
          <p className="text-3xl sm:text-5xl font-black tracking-tight font-heading">
            {displayStudent || 'Tap to Pick!'}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePick}
          disabled={picking || eligible.length === 0}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-950 text-sm sm:text-base font-extrabold shadow-md transition-transform active:scale-95 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          <span>{displayStudent ? 'Pick Another Student' : 'Pick a Student'}</span>
        </button>
      </div>

      {/* Options */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
        <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
          <input
            type="checkbox"
            checked={avoidRepeats}
            onChange={(e) => setAvoidRepeats(e.target.checked)}
            className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
          />
          <span>Don’t repeat until everyone has a turn</span>
        </label>
        {absentSet.size > 0 && (
          <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
            <input
              type="checkbox"
              checked={includeAbsent}
              onChange={(e) => setIncludeAbsent(e.target.checked)}
              className="rounded border-slate-300 text-[#2E6B6B] focus:ring-[#2E6B6B]"
            />
            <span>Include absent ({absentSet.size})</span>
          </label>
        )}
      </div>

      {/* Picked History */}
      {session.pickerHistory.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Already Picked ({session.pickerHistory.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {session.pickerHistory.map((name) => (
              <span
                key={name}
                className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
