'use client';

import React, { useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useMyClasses } from '@/context/MyClassesContext';
import { PORTAL_GAMES } from '@/data/games';
import { TEAM_COLOR_PALETTE } from '@/lib/my-classes-storage';
import { StudentPickerPanel } from '@/components/my-classes/StudentPickerPanel';

interface ClassroomSessionBarProps {
  gameSlug: string;
  smartboardMode: boolean;
  onToggleSmartboard: () => void;
}

export function ClassroomSessionBar({
  gameSlug,
  smartboardMode,
  onToggleSmartboard,
}: ClassroomSessionBarProps) {
  const {
    classes,
    activeClass,
    activeClassId,
    setActiveClass,
    openDrawer,
    generateClassTeams,
    updateTeamMeta,
    getGameSession,
    updateTeamScore,
    resetSessionScores,
    setSessionPersistScores,
    isGameFavorite,
    toggleFavoriteGame,
  } = useMyClasses();

  const [panel, setPanel] = useState<'none' | 'scoreboard' | 'picker'>('none');

  const gameMeta = PORTAL_GAMES.find((g) => g.slug === gameSlug);
  const supportsStudents = gameMeta?.supportsStudents ?? true;
  const supportsTeams = gameMeta?.supportsTeams ?? false;
  const supportsScoreboard = gameMeta?.supportsScoreboard ?? false;

  const isFav = isGameFavorite(gameSlug, activeClassId);
  const session = getGameSession(gameSlug, activeClassId);

  const fallbackTeams = [
    { id: 'team-1', name: 'Team 1', color: 'teal', emoji: '🦁', students: [] as string[] },
    { id: 'team-2', name: 'Team 2', color: 'amber', emoji: '🐼', students: [] as string[] },
  ];
  const teams =
    activeClass?.teamConfig?.teams && activeClass.teamConfig.teams.length > 0
      ? activeClass.teamConfig.teams
      : fallbackTeams;

  const rankedTeams = [...teams].sort(
    (a, b) => (session.scores[b.id] ?? 0) - (session.scores[a.id] ?? 0)
  );

  return (
    <div className="space-y-3">
      {/* Compact Touch-Friendly Classroom Bar */}
      <div
        className={`rounded-2xl border p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
          smartboardMode
            ? 'bg-slate-800 border-slate-700 text-white'
            : 'bg-white border-slate-200 text-slate-900 shadow-2xs'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5">
            <Users className={`w-4 h-4 ${smartboardMode ? 'text-teal-300' : 'text-[#2E6B6B]'}`} />
            {classes.length > 0 ? (
              <select
                aria-label="Select active class"
                value={activeClassId || ''}
                onChange={(e) => setActiveClass(e.target.value)}
                className={`px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold border min-h-[38px] ${
                  smartboardMode
                    ? 'bg-slate-900 border-slate-600 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.students.length})
                  </option>
                ))}
              </select>
            ) : (
              <button
                type="button"
                onClick={() => openDrawer('overview')}
                className="px-3 py-1.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold min-h-[38px]"
              >
                + Select / Create Class
              </button>
            )}
          </div>

          {classes.length > 0 && (
            <button
              type="button"
              onClick={() => openDrawer('overview')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border min-h-[38px] ${
                smartboardMode
                  ? 'border-slate-600 bg-slate-900 text-slate-200 hover:bg-slate-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Manage
            </button>
          )}
        </div>

        {/* Game-Specific Classroom Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {supportsStudents && activeClass && activeClass.students.length > 0 && (
            <button
              type="button"
              onClick={() => setPanel((p) => (p === 'picker' ? 'none' : 'picker'))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border min-h-[38px] transition-colors ${
                panel === 'picker'
                  ? 'bg-[#F2B544] border-[#e5a635] text-slate-950'
                  : smartboardMode
                    ? 'bg-slate-900 border-slate-600 text-white hover:bg-slate-700'
                    : 'bg-[#F0F7F7] border-[#cde0e0] text-[#2E6B6B] hover:bg-[#e1efef]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Pick Student</span>
            </button>
          )}

          {supportsScoreboard && (
            <button
              type="button"
              onClick={() => setPanel((p) => (p === 'scoreboard' ? 'none' : 'scoreboard'))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border min-h-[38px] transition-colors ${
                panel === 'scoreboard'
                  ? 'bg-[#2E6B6B] border-[#2E6B6B] text-white'
                  : smartboardMode
                    ? 'bg-slate-900 border-slate-600 text-white hover:bg-slate-700'
                    : 'bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>Scoreboard</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleFavoriteGame(gameSlug, activeClassId)}
            aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border min-h-[38px] transition-colors ${
              isFav
                ? 'bg-amber-50 border-amber-300 text-amber-700'
                : smartboardMode
                  ? 'bg-slate-900 border-slate-600 text-slate-300 hover:text-amber-300'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-amber-600'
            }`}
          >
            <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onToggleSmartboard}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold min-h-[38px] transition-colors ${
              smartboardMode
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {smartboardMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{smartboardMode ? 'Exit Smartboard' : 'Smartboard Mode'}</span>
          </button>
        </div>
      </div>

      {/* Expandable Student Picker Panel */}
      {panel === 'picker' && activeClass && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-lg relative">
          <button
            type="button"
            onClick={() => setPanel('none')}
            aria-label="Close picker"
            className="absolute top-3 right-3 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
          <StudentPickerPanel cls={activeClass} gameSlug={gameSlug} />
        </div>
      )}

      {/* Expandable Reusable Team Scoreboard */}
      {panel === 'scoreboard' && supportsScoreboard && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#F2B544]" />
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                Team Scoreboard
              </h3>
              {activeClass && !activeClass.teamConfig && supportsTeams && activeClass.students.length >= 2 && (
                <button
                  type="button"
                  onClick={() => generateClassTeams(activeClass.id, 2, 'random')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F0F7F7] text-[#2E6B6B] border border-[#cde0e0] text-[11px] font-bold"
                >
                  <Shuffle className="w-3 h-3" />
                  <span>Quick Split 2 Teams</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={session.persistScores}
                  onChange={(e) =>
                    setSessionPersistScores(gameSlug, activeClassId, e.target.checked)
                  }
                  className="rounded border-slate-300 text-[#2E6B6B]"
                />
                <span>Keep scores across rounds</span>
              </label>
              <button
                type="button"
                onClick={() => resetSessionScores(gameSlug, activeClassId)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Session / Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setPanel('none')}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close scoreboard"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {rankedTeams.map((team, rankIdx) => {
              const score = session.scores[team.id] ?? 0;
              const colorObj =
                TEAM_COLOR_PALETTE.find((p) => p.id === team.color) || TEAM_COLOR_PALETTE[0];
              return (
                <div
                  key={team.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className="text-lg">{team.emoji}</span>
                      {activeClass?.teamConfig ? (
                        <input
                          type="text"
                          value={team.name}
                          onChange={(e) =>
                            updateTeamMeta(activeClass.id, team.id, { name: e.target.value })
                          }
                          aria-label={`Rename ${team.name}`}
                          className="w-full min-w-0 bg-transparent font-extrabold text-sm text-slate-900 border-b border-transparent focus:border-[#2E6B6B] focus:outline-hidden"
                        />
                      ) : (
                        <span className="font-extrabold text-sm text-slate-900 truncate">
                          {team.name}
                        </span>
                      )}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${colorObj.light}`}>
                      #{rankIdx + 1}
                    </span>
                  </div>

                  <div className="text-center py-1">
                    <span className="text-4xl font-black text-slate-900 tabular-nums">
                      {score}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateTeamScore(gameSlug, activeClassId, team.id, -1)}
                      aria-label={`Subtract 1 point from ${team.name}`}
                      className="flex-1 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center font-extrabold"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateTeamScore(gameSlug, activeClassId, team.id, 1)}
                      aria-label={`Add 1 point to ${team.name}`}
                      className="flex-[2] min-h-[44px] rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white flex items-center justify-center gap-1 font-extrabold text-sm"
                    >
                      <Plus className="w-5 h-5" />
                      <span>1</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
