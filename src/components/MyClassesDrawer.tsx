'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Clock,
  Copy,
  Download,
  Gamepad2,
  Plus,
  Settings,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useMyClasses, type MyClassesDrawerTab } from '@/context/MyClassesContext';
import {
  MAX_STUDENTS_PER_CLASS,
  parseStudentNames,
  TEAM_COLOR_PALETTE,
  type SavedClass,
} from '@/lib/my-classes-storage';
import { PORTAL_GAMES } from '@/data/games';
import { StudentManagerPanel } from '@/components/my-classes/StudentManagerPanel';
import { TeamBuilderPanel } from '@/components/my-classes/TeamBuilderPanel';
import { StudentPickerPanel } from '@/components/my-classes/StudentPickerPanel';

const AGE_GROUP_OPTIONS = [
  'Ages 3–4 (Preschool)',
  'Ages 4–5 (Pre-K)',
  'Ages 5–6 (Kindergarten)',
  'Mixed Ages (ESL)',
];

export function MyClassesDrawer() {
  const {
    classes,
    activeClass,
    activeClassId,
    isOpen,
    drawerTab,
    setDrawerTab,
    closeDrawer,
    saveClass,
    deleteClass,
    duplicateClass,
    setDefaultClass,
    setActiveClass,
    globalFavorites,
    recentlyPlayed,
    toggleFavoriteGame,
    isGameFavorite,
    importClassesData,
    getShareCode,
    downloadBackupFile,
  } = useMyClasses();

  const [newFormOpen, setNewFormOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAgeGroup, setNewAgeGroup] = useState(AGE_GROUP_OPTIONS[2]);
  const [newDesc, setNewDesc] = useState('');
  const [newStudentsText, setNewStudentsText] = useState('');

  // Settings form state synced with activeClass
  const [editName, setEditName] = useState('');
  const [editAgeGroup, setEditAgeGroup] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Backup state
  const [importText, setImportText] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeClass) {
      setEditName(activeClass.name);
      setEditAgeGroup(activeClass.ageGroup || '');
      setEditDesc(activeClass.description || '');
      setConfirmDeleteId(null);
    }
  }, [activeClass]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeDrawer]);

  if (!isOpen) return null;

  const currentClass = activeClass;

  const getStudentTeam = (cls: SavedClass, student: string) => {
    if (!cls.teamConfig) return null;
    return cls.teamConfig.teams.find((t) => t.students.includes(student)) || null;
  };

  const handleCreateDemoClass = () => {
    const saved = saveClass({
      name: 'Sunflower Class',
      ageGroup: 'Kindergarten · Ages 5–6',
      studentsRaw: 'Emma\nOliver\nSophia\nNoah\nMia\nLeo\nAva\nLucas',
    });
    setNewFormOpen(false);
    setDrawerTab('overview');
    setStatusMsg({
      type: 'ok',
      text: `Created "${saved.name}" (${saved.students.length} students).`,
    });
  };

  const handleCreateNewClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() && parseStudentNames(newStudentsText).length === 0) return;
    const saved = saveClass({
      name: newName.trim() || 'My Class',
      ageGroup: newAgeGroup,
      description: newDesc.trim() || undefined,
      studentsRaw: newStudentsText,
    });
    setNewName('');
    setNewDesc('');
    setNewStudentsText('');
    setNewFormOpen(false);
    setDrawerTab('overview');
    setStatusMsg({
      type: 'ok',
      text: `Saved "${saved.name}" (${saved.students.length} students).`,
    });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClass) return;
    saveClass({
      id: currentClass.id,
      name: editName.trim() || currentClass.name,
      ageGroup: editAgeGroup.trim() || undefined,
      description: editDesc.trim() || undefined,
      studentsRaw: currentClass.students.join('\n'),
    });
    setStatusMsg({ type: 'ok', text: 'Class settings saved.' });
  };

  const handleCopyCode = async () => {
    if (classes.length === 0) return;
    try {
      const code = getShareCode();
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setStatusMsg({
        type: 'ok',
        text: 'Backup code copied! Paste it on another device to import.',
      });
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      setStatusMsg({
        type: 'err',
        text: 'Could not copy automatically. Use Download Backup File instead.',
      });
    }
  };

  const handleImportSubmit = (mode: 'merge' | 'replace') => {
    if (mode === 'replace' && classes.length > 0) {
      const ok = window.confirm(
        `Replace all ${classes.length} existing classes with this backup? This cannot be undone.`
      );
      if (!ok) return;
    }
    try {
      const count = importClassesData(importText, mode);
      setImportText('');
      setDrawerTab('overview');
      setStatusMsg({
        type: 'ok',
        text: `Imported ${count} ${count === 1 ? 'class' : 'classes'}!`,
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Invalid backup code or file.',
      });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setImportText(text);
      setStatusMsg({
        type: 'ok',
        text: `Loaded "${file.name}". Click Merge or Replace below to import.`,
      });
    } catch {
      setStatusMsg({ type: 'err', text: 'Could not read the selected file.' });
    } finally {
      e.target.value = '';
    }
  };

  const navTabs: Array<{ id: MyClassesDrawerTab; label: string }> = [
    { id: 'overview', label: 'My Classes' },
    { id: 'teams', label: 'Team Builder' },
    { id: 'picker', label: 'Student Picker' },
    { id: 'games', label: 'Games' },
    { id: 'backup', label: 'Backup' },
  ];

  const favCount = currentClass
    ? new Set([...(currentClass.favoriteGames || []), ...globalFavorites]).size
    : globalFavorites.length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="My Classes Classroom Workspace"
    >
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#F0F7F7]/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2E6B6B] text-white flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 font-heading leading-tight">
                My Classes 2.0
              </h2>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>Private · Saved only in your browser</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
            aria-label="Close My Classes"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 pt-2.5 border-b border-slate-200 flex items-center gap-1 overflow-x-auto bg-white">
          {navTabs.map((tab) => {
            const isActive =
              drawerTab === tab.id ||
              ((drawerTab === 'students' || drawerTab === 'settings') && tab.id === 'overview');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setNewFormOpen(false);
                  setDrawerTab(tab.id);
                }}
                className={`px-3 py-2 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-[#2E6B6B] text-[#2E6B6B]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Class Switcher Bar */}
        {classes.length > 0 && !newFormOpen && drawerTab !== 'backup' && (
          <div className="px-5 py-2.5 bg-slate-50/80 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
            {classes.map((cls) => {
              const active = cls.id === (activeClassId || classes[0]?.id);
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setActiveClass(cls.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors ${
                    active
                      ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{cls.name}</span>
                  <span className={`text-[10px] ${active ? 'text-teal-100' : 'text-slate-400'}`}>
                    ({cls.students.length})
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setNewFormOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border border-dashed border-[#2E6B6B] text-[#2E6B6B] hover:bg-[#F0F7F7]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Class</span>
            </button>
          </div>
        )}

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold border flex items-center justify-between gap-2 ${
                statusMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <span>{statusMsg.text}</span>
              <button
                type="button"
                onClick={() => setStatusMsg(null)}
                className="text-current opacity-60 hover:opacity-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* New Class Form */}
          {newFormOpen ? (
            <form
              onSubmit={handleCreateNewClass}
              className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">Create New Class</h3>
                <button
                  type="button"
                  onClick={() => setNewFormOpen(false)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Class Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Sunflower Class"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Age Group</label>
                  <select
                    value={newAgeGroup}
                    onChange={(e) => setNewAgeGroup(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    {AGE_GROUP_OPTIONS.map((ag) => (
                      <option key={ag} value={ag}>
                        {ag}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Short Description (Optional)
                </label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="e.g. Morning ESL group"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    Student First Names (lines, commas, or spreadsheet paste)
                  </label>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {parseStudentNames(newStudentsText).length} / {MAX_STUDENTS_PER_CLASS}
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={newStudentsText}
                  onChange={(e) => setNewStudentsText(e.target.value)}
                  placeholder={'Emma\nOliver\nSophia\nNoah'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold"
              >
                Save Class
              </button>
            </form>
          ) : classes.length === 0 && drawerTab !== 'backup' ? (
            /* Empty State */
            <div className="p-6 sm:p-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F0F7F7] border border-[#cde0e0] text-[#2E6B6B] flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-900">
                  Save your class roster once, use it everywhere
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Create a class for your Smartboard Games, Team Builder, Student Picker, and Name Tracing PDFs. No account needed.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setNewFormOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Your First Class</span>
                </button>
                <button
                  type="button"
                  onClick={handleCreateDemoClass}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  <Sparkles className="w-4 h-4 text-[#F2B544]" />
                  <span>Load Sample Class</span>
                </button>
              </div>
            </div>
          ) : drawerTab === 'overview' && currentClass ? (
            /* 1. Overview (Matches User Mockup) */
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-2xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-extrabold text-slate-900 font-heading">
                        {currentClass.name}
                      </h3>
                      {currentClass.isDefault && (
                        <span className="px-2 py-0.5 rounded-full bg-teal-50 text-[#2E6B6B] border border-[#cde0e0] text-[10px] font-bold">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {currentClass.ageGroup || 'Preschool & ESL'}
                      {currentClass.description ? ` · ${currentClass.description}` : ''}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold shrink-0">
                    {currentClass.students.length} Students
                  </span>
                </div>

                {/* 3 Metric Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#F0F7F7] border border-[#d0e3e3] p-3">
                    <p className="text-2xl font-black text-[#2E6B6B] tabular-nums">
                      {currentClass.students.length}
                    </p>
                    <p className="text-[11px] font-bold text-slate-600">Students</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <p className="text-2xl font-black text-slate-900 tabular-nums">
                      {currentClass.teamConfig?.teams.length ?? 0}
                    </p>
                    <p className="text-[11px] font-bold text-slate-600">Teams</p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3">
                    <p className="text-2xl font-black text-amber-700 tabular-nums">
                      {favCount}
                    </p>
                    <p className="text-[11px] font-bold text-slate-600">Favorites</p>
                  </div>
                </div>

                {/* Students Preview List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Students
                    </h4>
                    {currentClass.students.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDrawerTab('students')}
                        className="text-[11px] font-bold text-[#2E6B6B] hover:underline"
                      >
                        Edit Roster →
                      </button>
                    )}
                  </div>
                  {currentClass.students.length === 0 ? (
                    <p className="text-xs text-slate-500 py-2">
                      No students added yet. Click Manage Students below.
                    </p>
                  ) : (
                    <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-xl bg-slate-50/50">
                      {currentClass.students.map((student) => {
                        const team = getStudentTeam(currentClass, student);
                        const colorObj = team
                          ? TEAM_COLOR_PALETTE.find((p) => p.id === team.color) || TEAM_COLOR_PALETTE[0]
                          : null;
                        return (
                          <div
                            key={student}
                            className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-semibold text-slate-800">{student}</span>
                            {team && colorObj ? (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${colorObj.light}`}
                              >
                                <span>{team.emoji}</span>
                                <span>{team.name}</span>
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400">No team</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* 2x2 Action Grid (Matches Mockup) */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDrawerTab('students')}
                  className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#2E6B6B] hover:bg-[#F0F7F7]/40 transition-all flex flex-col items-center justify-center gap-2 text-center shadow-2xs"
                >
                  <Users className="w-5 h-5 text-[#2E6B6B]" />
                  <span className="text-xs font-extrabold text-slate-900">Manage Students</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('teams')}
                  className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#2E6B6B] hover:bg-[#F0F7F7]/40 transition-all flex flex-col items-center justify-center gap-2 text-center shadow-2xs"
                >
                  <Shuffle className="w-5 h-5 text-[#2E6B6B]" />
                  <span className="text-xs font-extrabold text-slate-900">Create Teams</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('games')}
                  className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#2E6B6B] hover:bg-[#F0F7F7]/40 transition-all flex flex-col items-center justify-center gap-2 text-center shadow-2xs"
                >
                  <Gamepad2 className="w-5 h-5 text-[#2E6B6B]" />
                  <span className="text-xs font-extrabold text-slate-900">Play with Class</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('settings')}
                  className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#2E6B6B] hover:bg-[#F0F7F7]/40 transition-all flex flex-col items-center justify-center gap-2 text-center shadow-2xs"
                >
                  <Settings className="w-5 h-5 text-[#2E6B6B]" />
                  <span className="text-xs font-extrabold text-slate-900">Class Settings</span>
                </button>
              </div>
            </div>
          ) : drawerTab === 'students' && currentClass ? (
            <StudentManagerPanel cls={currentClass} />
          ) : drawerTab === 'teams' && currentClass ? (
            <TeamBuilderPanel cls={currentClass} />
          ) : drawerTab === 'picker' && currentClass ? (
            <StudentPickerPanel cls={currentClass} />
          ) : drawerTab === 'settings' && currentClass ? (
            /* Class Settings */
            <div className="space-y-5">
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5"
              >
                <h3 className="text-sm font-extrabold text-slate-900">
                  Class Settings · {currentClass.name}
                </h3>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Class Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Age Group</label>
                  <select
                    value={editAgeGroup}
                    onChange={(e) => setEditAgeGroup(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="">Select age group</option>
                    {AGE_GROUP_OPTIONS.map((ag) => (
                      <option key={ag} value={ag}>
                        {ag}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Optional notes (e.g. Room 4, Tuesday ESL)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold"
                >
                  Save Changes
                </button>
              </form>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5">
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                  Class Actions
                </h4>
                <div className="flex flex-wrap gap-2">
                  {!currentClass.isDefault && (
                    <button
                      type="button"
                      onClick={() => {
                        setDefaultClass(currentClass.id);
                        setStatusMsg({ type: 'ok', text: `"${currentClass.name}" is now your default class.` });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
                    >
                      <Check className="w-3.5 h-3.5 text-[#2E6B6B]" />
                      <span>Set as Default Class</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const copy = duplicateClass(currentClass.id);
                      if (copy) {
                        setStatusMsg({ type: 'ok', text: `Duplicated as "${copy.name}".` });
                        setDrawerTab('overview');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#2E6B6B]" />
                    <span>Duplicate Class</span>
                  </button>

                  {confirmDeleteId === currentClass.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        deleteClass(currentClass.id);
                        setConfirmDeleteId(null);
                        setDrawerTab('overview');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Confirm Delete "{currentClass.name}"</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(currentClass.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Class</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : drawerTab === 'games' ? (
            /* Favorites, Recently Played & Play with Class */
            <div className="space-y-5">
              {recentlyPlayed.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#2E6B6B]" />
                    <span>Recently Played</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {recentlyPlayed.slice(0, 4).map((entry) => {
                      const game = PORTAL_GAMES.find((g) => g.slug === entry.slug);
                      if (!game) return null;
                      return (
                        <Link
                          key={`${entry.slug}-${entry.playedAt}`}
                          href={game.href}
                          onClick={closeDrawer}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0F7F7] hover:bg-[#dfeeee] text-[#2E6B6B] border border-[#cde0e0] text-xs font-bold"
                        >
                          <Gamepad2 className="w-3.5 h-3.5" />
                          <span>{game.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  All Smartboard Games {currentClass ? `· ${currentClass.name}` : ''}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PORTAL_GAMES.map((game) => {
                    const fav = isGameFavorite(game.slug, currentClass?.id);
                    return (
                      <div
                        key={game.slug}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between gap-2.5 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-extrabold text-slate-900">{game.title}</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                              {game.subtitle}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFavoriteGame(game.slug, currentClass?.id)}
                            aria-label={fav ? `Remove ${game.title} from favorites` : `Favorite ${game.title}`}
                            className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                              fav
                                ? 'bg-amber-50 border-amber-200 text-amber-500'
                                : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${fav ? 'fill-amber-400' : ''}`} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap gap-1">
                            {game.supportsTeams && (
                              <span className="px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 text-[10px] font-bold">
                                Teams
                              </span>
                            )}
                            {game.supportsScoreboard && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 text-[10px] font-bold">
                                Score
                              </span>
                            )}
                          </div>
                          <Link
                            href={game.href}
                            onClick={closeDrawer}
                            className="px-3 py-1.5 rounded-lg bg-[#2E6B6B] hover:bg-[#225151] text-white text-[11px] font-extrabold"
                          >
                            Launch
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Backup & Restore */
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Export Classes, Teams &amp; Favorites
                </h3>
                <p className="text-xs text-slate-600">
                  Move your classes to another classroom computer or smartboard. Backward compatible with all <code className="text-[11px]">KESL1:</code> codes and JSON backups.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={classes.length === 0}
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-800 disabled:opacity-50"
                  >
                    {copiedCode ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#2E6B6B]" />
                    )}
                    <span>{copiedCode ? 'Copied Backup Code!' : 'Copy Backup Code'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={classes.length === 0}
                    onClick={downloadBackupFile}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Backup (.json)</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900">Import Backup</h3>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose .json File</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Paste KESL1:... backup code or JSON contents here..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!importText.trim()}
                    onClick={() => handleImportSubmit('merge')}
                    className="px-4 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold disabled:opacity-50"
                  >
                    Merge with Existing
                  </button>
                  <button
                    type="button"
                    disabled={!importText.trim()}
                    onClick={() => handleImportSubmit('replace')}
                    className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold disabled:opacity-50"
                  >
                    Replace Existing
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
