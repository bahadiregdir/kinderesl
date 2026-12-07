'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useMyClasses } from '@/context/MyClassesContext';
import { MAX_STUDENTS_PER_CLASS, parseStudentNames, type SavedClass } from '@/lib/my-classes-storage';
import {
  X,
  Users,
  Plus,
  Pencil,
  Trash2,
  Check,
  ShieldCheck,
  Download,
  Upload,
  Copy,
  ArrowRightLeft,
} from 'lucide-react';

export function MyClassesDrawer() {
  const {
    classes,
    activeClassId,
    isOpen,
    closeDrawer,
    saveClass,
    deleteClass,
    setActiveClass,
    importClassesData,
    getShareCode,
    downloadBackupFile,
  } = useMyClasses();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [className, setClassName] = useState('');
  const [studentsText, setStudentsText] = useState('');
  const [transferOpen, setTransferOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeDrawer]);

  if (!isOpen) return null;

  const parsedCount = parseStudentNames(studentsText).length;

  const handleCreateDemoClass = () => {
    const saved = saveClass({
      name: 'Pre-K Demo',
      studentsRaw: 'Emma\nNoah\nSofia\nLiam\nMia\nLeo\nAva\nLucas',
    });
    setFormOpen(false);
    setEditingId(null);
    setStatusMsg({
      type: 'ok',
      text: `Added sample "${saved.name}" (${saved.students.length} students). Edit or delete anytime!`,
    });
  };

  const startNewClass = () => {
    setEditingId(null);
    setClassName('');
    setStudentsText('');
    setFormOpen(true);
    setStatusMsg(null);
  };

  const startEditClass = (cls: SavedClass) => {
    setEditingId(cls.id);
    setClassName(cls.name);
    setStudentsText(cls.students.join('\n'));
    setFormOpen(true);
    setStatusMsg(null);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim() && parsedCount === 0) return;
    const saved = saveClass({
      id: editingId || undefined,
      name: className.trim() || 'My Class',
      studentsRaw: studentsText,
    });
    setFormOpen(false);
    setEditingId(null);
    setStatusMsg({
      type: 'ok',
      text: `Saved "${saved.name}" (${saved.students.length} students).`,
    });
  };

  const handleCopyCode = async () => {
    if (classes.length === 0) return;
    try {
      const code = getShareCode();
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setStatusMsg({
        type: 'ok',
        text: 'Transfer code copied! Paste it on another device to import.',
      });
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      setStatusMsg({
        type: 'err',
        text: 'Could not copy automatically. Try Download Backup File instead.',
      });
    }
  };

  const handleImportSubmit = (mode: 'merge' | 'replace') => {
    try {
      const count = importClassesData(importText, mode);
      setImportText('');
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
      const count = importClassesData(text, 'merge');
      setStatusMsg({
        type: 'ok',
        text: `Imported ${count} ${count === 1 ? 'class' : 'classes'} from file!`,
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not read backup file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="My Classes"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F0F7F7]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2E6B6B] text-white flex items-center justify-center shadow-xs">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 font-heading leading-tight">
                My Classes
              </h2>
              <p className="text-xs text-slate-600">
                {classes.length} saved {classes.length === 1 ? 'class' : 'classes'} · 1-click load in games &amp; tools
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/80 transition-colors"
            aria-label="Close My Classes"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Privacy Notice */}
        <div className="px-5 py-2.5 bg-emerald-50/80 border-b border-emerald-200/70 flex items-start gap-2 text-xs text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Browser-only &amp; COPPA safe:</strong> Class lists are saved only in this browser and never sent to our servers. Use <strong>Transfer &amp; Backup</strong> below to move classes to your classroom smartboard.
          </span>
        </div>

        {/* Status Message */}
        {statusMsg && (
          <div
            className={`mx-5 mt-3 px-3 py-2 rounded-xl text-xs font-medium border ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Add / Edit Class Form */}
          {formOpen ? (
            <form
              onSubmit={handleSaveForm}
              className="p-4 rounded-2xl border border-[#2E6B6B]/30 bg-[#F8FBFB] space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  {editingId ? 'Edit Class' : 'Add a New Class'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Class Name
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="e.g., Pre-K A, Kindergarten Blue, ESL Group 2"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    Student Names (1 per line or comma-separated)
                  </label>
                  <span className="text-[11px] font-bold text-[#2E6B6B]">
                    {parsedCount} / {MAX_STUDENTS_PER_CLASS}
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={studentsText}
                  onChange={(e) => setStudentsText(e.target.value)}
                  placeholder={'Emma\nNoah\nSofia\nLiam'}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#2E6B6B] hover:bg-[#245656] text-white text-sm font-bold transition-colors"
              >
                {editingId ? 'Save Changes' : 'Save Class'}
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={startNewClass}
              className="w-full py-2.5 px-4 rounded-xl border-2 border-dashed border-[#2E6B6B]/40 hover:border-[#2E6B6B] hover:bg-[#F0F7F7]/60 text-[#2E6B6B] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add a New Class</span>
            </button>
          )}

          {/* Saved Classes List */}
          {classes.length === 0 && !formOpen ? (
            <div className="text-center py-8 px-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <Users className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800">No saved classes yet</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Save your class roster once, then load it with one click in{' '}
                  <strong>Name Tracing</strong> and all <strong>Classroom Games</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateDemoClass}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F0F7F7] border border-[#2E6B6B]/40 text-xs font-bold text-[#2E6B6B] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Try 1-Click Demo Class (8 students)</span>
              </button>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {classes.map((cls) => {
                const isActive = cls.id === activeClassId;
                return (
                  <li
                    key={cls.id}
                    className={`p-3.5 rounded-2xl border transition-colors ${
                      isActive
                        ? 'border-[#2E6B6B] bg-[#F0F7F7]/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveClass(cls.id);
                          setStatusMsg({
                            type: 'ok',
                            text: `Active class set to "${cls.name}".`,
                          });
                        }}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 truncate">
                            {cls.name}
                          </span>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2E6B6B] text-white">
                              <Check className="w-3 h-3" />
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 truncate">
                          {cls.students.length} students
                          {cls.students.length > 0
                            ? `: ${cls.students.slice(0, 5).join(', ')}${cls.students.length > 5 ? '…' : ''}`
                            : ''}
                        </p>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditClass(cls)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#2E6B6B] hover:bg-white transition-colors"
                          aria-label={`Edit ${cls.name}`}
                          title="Edit class"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteClass(cls.id);
                            if (editingId === cls.id) {
                              setFormOpen(false);
                              setEditingId(null);
                            }
                            setStatusMsg({
                              type: 'ok',
                              text: `Deleted "${cls.name}".`,
                            });
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          aria-label={`Delete ${cls.name}`}
                          title="Delete class"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Transfer & Backup Section */}
          <div className="pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setTransferOpen((v) => !v)}
              className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-bold text-slate-700 flex items-center justify-between transition-colors"
            >
              <span className="flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-[#2E6B6B]" />
                <span>Transfer &amp; Backup (Move to Another Device)</span>
              </span>
              <span>{transferOpen ? '−' : '+'}</span>
            </button>

            {transferOpen && (
              <div className="mt-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-800">
                    Export Classes
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Copy a 1-line KinderESL code (send via WhatsApp/Notes) or download a tiny backup file.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={classes.length === 0}
                      onClick={handleCopyCode}
                      className="py-2 px-2.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-50 border border-slate-300 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      {copiedCode ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#2E6B6B]" />
                      )}
                      <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={classes.length === 0}
                      onClick={downloadBackupFile}
                      className="py-2 px-2.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-50 border border-slate-300 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#2E6B6B]" />
                      <span>Download File</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-800">
                      Import Classes
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[11px] font-bold text-[#2E6B6B] hover:underline flex items-center gap-1"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Choose .json File</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,.kinderesl.json,application/json"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder="Paste KESL1:... transfer code or backup JSON here..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!importText.trim()}
                      onClick={() => handleImportSubmit('merge')}
                      className="py-2 px-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#245656] disabled:opacity-50 text-white text-xs font-bold transition-colors"
                    >
                      Merge Classes
                    </button>
                    <button
                      type="button"
                      disabled={!importText.trim()}
                      onClick={() => handleImportSubmit('replace')}
                      className="py-2 px-2.5 rounded-xl bg-white hover:bg-rose-50 disabled:opacity-50 border border-slate-300 text-xs font-bold text-slate-700 transition-colors"
                    >
                      Replace All
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
