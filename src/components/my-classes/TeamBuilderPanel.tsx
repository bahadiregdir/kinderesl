'use client';

import React, { useState } from 'react';
import { RotateCcw, Shuffle, Users } from 'lucide-react';
import { useMyClasses } from '@/context/MyClassesContext';
import {
  TEAM_COLOR_PALETTE,
  TEAM_EMOJI_OPTIONS,
  type SavedClass,
  type TeamBuildMode,
} from '@/lib/my-classes-storage';

export function TeamBuilderPanel({ cls }: { cls: SavedClass }) {
  const {
    generateClassTeams,
    moveStudentToTeam,
    updateTeamMeta,
    saveClassTeams,
  } = useMyClasses();

  const existing = cls.teamConfig;
  const [teamCount, setTeamCount] = useState<number>(existing?.teamCount || 2);
  const [mode, setMode] = useState<TeamBuildMode>(existing?.mode || 'equal');

  if (cls.students.length < 2) {
    return (
      <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-600">
        Add at least 2 students to <strong>{cls.name}</strong> to build teams.
      </div>
    );
  }

  const maxTeams = Math.min(6, cls.students.length);

  const handleGenerate = (nextMode: TeamBuildMode, nextCount = teamCount) => {
    setMode(nextMode);
    setTeamCount(nextCount);
    generateClassTeams(cls.id, nextCount, nextMode);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">
            Team Builder · {cls.name}
          </h3>
          <p className="text-[11px] text-slate-500">
            Teams stay saved until you explicitly reshuffle or reset.
          </p>
        </div>
        {existing && (
          <button
            type="button"
            onClick={() => saveClassTeams(cls.id, null)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Teams</span>
          </button>
        )}
      </div>

      {/* Team Count & Mode Controls */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700">Number of Teams:</span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: maxTeams - 1 }, (_, i) => i + 2).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleGenerate(mode, num)}
                className={`w-9 h-9 rounded-lg text-xs font-extrabold border transition-colors ${
                  (existing?.teamCount ?? teamCount) === num
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleGenerate('equal')}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              (existing?.mode ?? mode) === 'equal'
                ? 'bg-[#F0F7F7] border-[#2E6B6B] text-[#2E6B6B]'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Equal Split
          </button>
          <button
            type="button"
            onClick={() => handleGenerate('random')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              (existing?.mode ?? mode) === 'random'
                ? 'bg-[#F2B544] border-[#e5a635] text-slate-950'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle Random</span>
          </button>
          <button
            type="button"
            onClick={() => handleGenerate('manual')}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              (existing?.mode ?? mode) === 'manual'
                ? 'bg-indigo-50 border-indigo-500 text-indigo-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Manual
          </button>
        </div>
      </div>

      {/* Team Cards */}
      {!existing ? (
        <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-white space-y-2">
          <Users className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs text-slate-600">
            Choose Equal Split or Shuffle Random above to divide {cls.students.length} students into teams.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {existing.teams.map((team) => {
            const colorObj =
              TEAM_COLOR_PALETTE.find((p) => p.id === team.color) || TEAM_COLOR_PALETTE[0];
            return (
              <div
                key={team.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`${team.name} emoji`}
                    value={team.emoji}
                    onChange={(e) => updateTeamMeta(cls.id, team.id, { emoji: e.target.value })}
                    className="w-10 h-8 rounded-lg border border-slate-200 bg-slate-50 text-center text-sm"
                  >
                    {TEAM_EMOJI_OPTIONS.map((em) => (
                      <option key={em} value={em}>
                        {em}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={team.name}
                    onChange={(e) => updateTeamMeta(cls.id, team.id, { name: e.target.value })}
                    className="flex-1 min-w-0 px-2 py-1 rounded-lg border border-slate-200 text-xs font-extrabold text-slate-900"
                  />
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${colorObj.light}`}>
                    {team.students.length}
                  </span>
                </div>

                {/* Color Dots */}
                <div className="flex items-center gap-1.5">
                  {TEAM_COLOR_PALETTE.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => updateTeamMeta(cls.id, team.id, { color: c.id })}
                      aria-label={`Set ${team.name} color ${c.label}`}
                      className={`w-4 h-4 rounded-full ${c.bg} ${
                        team.color === c.id ? 'ring-2 ring-offset-1 ring-slate-900' : 'opacity-60 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>

                {/* Students in team + touch-friendly move select */}
                <div className="space-y-1.5 pt-1">
                  {team.students.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic">No students assigned</p>
                  ) : (
                    team.students.map((student) => (
                      <div
                        key={student}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                      >
                        <span className="font-semibold text-slate-800 truncate">{student}</span>
                        <select
                          aria-label={`Move ${student} to team`}
                          value={team.id}
                          onChange={(e) => moveStudentToTeam(cls.id, student, e.target.value)}
                          className="text-[10px] font-bold text-slate-600 bg-white border border-slate-200 rounded px-1.5 py-0.5"
                        >
                          {existing.teams.map((t) => (
                            <option key={t.id} value={t.id}>
                              → {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
