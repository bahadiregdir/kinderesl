'use client';

import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, Upload, UserCheck, UserX } from 'lucide-react';
import { useMyClasses } from '@/context/MyClassesContext';
import { MAX_STUDENTS_PER_CLASS, parseStudentNames, type SavedClass } from '@/lib/my-classes-storage';

export function StudentManagerPanel({ cls }: { cls: SavedClass }) {
  const { updateClassStudents, toggleStudentAbsent } = useMyClasses();
  const [singleName, setSingleName] = useState('');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const absentSet = new Set(cls.absentStudents || []);

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = singleName.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (cls.students.length >= MAX_STUDENTS_PER_CLASS) {
      setFeedback(`Maximum ${MAX_STUDENTS_PER_CLASS} students per class reached.`);
      return;
    }
    if (cls.students.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setFeedback(`"${clean}" is already in this class.`);
      return;
    }
    updateClassStudents(cls.id, [...cls.students, clean]);
    setSingleName('');
    setFeedback(null);
  };

  const handleBulkImport = (replace: boolean) => {
    const parsed = parseStudentNames(bulkText);
    if (parsed.length === 0) {
      setFeedback('Paste at least one student name.');
      return;
    }
    const next = replace
      ? parsed
      : parseStudentNames([...cls.students, ...parsed].join('\n'));
    updateClassStudents(cls.id, next);
    setBulkText('');
    setBulkOpen(false);
    setFeedback(`Updated roster (${next.length} students).`);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= cls.students.length) return;
    const copy = [...cls.students];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    updateClassStudents(cls.id, copy);
  };

  const handleSaveRename = (idx: number) => {
    const clean = editingValue.replace(/\s+/g, ' ').trim();
    if (!clean) {
      setEditingIdx(null);
      return;
    }
    const copy = [...cls.students];
    copy[idx] = clean;
    updateClassStudents(cls.id, copy);
    setEditingIdx(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">
            Manage Students · {cls.name}
          </h3>
          <p className="text-[11px] text-slate-500">
            {cls.students.length} / {MAX_STUDENTS_PER_CLASS} students · First names only
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBulkOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
        >
          <Upload className="w-3.5 h-3.5 text-[#2E6B6B]" />
          <span>{bulkOpen ? 'Close Bulk Import' : 'Bulk Paste / CSV'}</span>
        </button>
      </div>

      {/* Add single student */}
      <form onSubmit={handleAddSingle} className="flex gap-2">
        <input
          type="text"
          value={singleName}
          onChange={(e) => setSingleName(e.target.value)}
          placeholder="Add a student first name (e.g. Emma)..."
          className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </form>

      {feedback && (
        <p className="text-xs font-semibold text-[#2E6B6B] bg-[#F0F7F7] border border-[#d0e3e3] rounded-lg px-3 py-2">
          {feedback}
        </p>
      )}

      {/* Bulk Paste Panel */}
      {bulkOpen && (
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <p className="text-[11px] text-slate-600">
            Paste one name per line, comma-separated, or directly from Excel / Google Sheets:
          </p>
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Emma\nNoah\nSofia\nLiam'}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleBulkImport(false)}
              className="px-3 py-1.5 rounded-lg bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#225151]"
            >
              Add to Class ({parseStudentNames(bulkText).length})
            </button>
            <button
              type="button"
              onClick={() => handleBulkImport(true)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100"
            >
              Replace List
            </button>
          </div>
        </div>
      )}

      {/* Student List */}
      {cls.students.length === 0 ? (
        <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-xs text-slate-500">
          No students yet. Add a student above or paste a list from your spreadsheet.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {cls.students.map((student, idx) => {
            const isAbsent = absentSet.has(student);
            const isEditing = editingIdx === idx;
            return (
              <div
                key={`${student}-${idx}`}
                className={`px-3 py-2 flex items-center justify-between gap-2 ${
                  isAbsent ? 'bg-slate-50/80 opacity-70' : ''
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="text-[11px] font-mono text-slate-400 w-5 shrink-0">
                    {idx + 1}.
                  </span>
                  {isEditing ? (
                    <div className="flex items-center gap-1.5 flex-1">
                      <input
                        type="text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveRename(idx);
                          if (e.key === 'Escape') setEditingIdx(null);
                        }}
                        autoFocus
                        className="flex-1 px-2 py-1 rounded border border-[#2E6B6B] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveRename(idx)}
                        className="p-1 rounded bg-[#2E6B6B] text-white"
                        aria-label="Save name"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span className={`text-sm font-semibold truncate ${isAbsent ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                      {student}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleStudentAbsent(cls.id, student)}
                    title={isAbsent ? 'Mark present' : 'Mark absent today'}
                    className={`p-1.5 rounded-lg text-xs transition-colors ${
                      isAbsent
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'text-slate-400 hover:text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {isAbsent ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === cls.students.length - 1}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIdx(idx);
                      setEditingValue(student);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#2E6B6B] hover:bg-slate-100"
                    aria-label={`Rename ${student}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateClassStudents(
                        cls.id,
                        cls.students.filter((_, i) => i !== idx)
                      )
                    }
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    aria-label={`Remove ${student}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
