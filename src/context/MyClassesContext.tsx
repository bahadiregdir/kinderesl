'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  buildClassesBackupJson,
  createClassRecord,
  decodeImportedClasses,
  encodeClassesTransferCode,
  loadClassesFromStorage,
  parseStudentNames,
  saveClassesToStorage,
  type SavedClass,
} from '@/lib/my-classes-storage';
import { trackInteraction } from '@/lib/analytics';

interface MyClassesContextValue {
  classes: SavedClass[];
  activeClassId: string | null;
  activeClass: SavedClass | null;
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  saveClass: (input: { id?: string; name: string; studentsRaw: string }) => SavedClass;
  deleteClass: (id: string) => void;
  setActiveClass: (id: string) => void;
  importClassesData: (rawInput: string, mode: 'merge' | 'replace') => number;
  getShareCode: () => string;
  downloadBackupFile: () => void;
}

const MyClassesContext = createContext<MyClassesContextValue | null>(null);

export function MyClassesProvider({ children }: { children: React.ReactNode }) {
  const [classes, setClasses] = useState<SavedClass[]>([]);
  const [activeClassId, setActiveClassId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const loaded = loadClassesFromStorage();
    setClasses(loaded.classes);
    setActiveClassId(loaded.activeClassId);

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'kinderesl_classes_v1' || e.key === 'kinderesl_active_class_id') {
        const refreshed = loadClassesFromStorage();
        setClasses(refreshed.classes);
        setActiveClassId(refreshed.activeClassId);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persist = useCallback((nextClasses: SavedClass[], nextActiveId: string | null) => {
    setClasses(nextClasses);
    setActiveClassId(nextActiveId);
    saveClassesToStorage(nextClasses, nextActiveId);
  }, []);

  const openDrawer = useCallback(() => setIsOpen(true), []);
  const closeDrawer = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data && typeof e.data === 'object' && e.data.type === 'kinderesl-open-classes') {
        setIsOpen(true);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const saveClass = useCallback(
    ({ id, name, studentsRaw }: { id?: string; name: string; studentsRaw: string }): SavedClass => {
      const students = parseStudentNames(studentsRaw);
      const cleanName = name.trim() || 'My Class';
      let savedRecord: SavedClass;
      let nextClasses: SavedClass[];

      const isUpdate = Boolean(id && classes.some((c) => c.id === id));
      if (isUpdate && id) {
        savedRecord = {
          id,
          name: cleanName,
          students,
          updatedAt: new Date().toISOString(),
        };
        nextClasses = classes.map((c) => (c.id === id ? savedRecord : c));
      } else {
        savedRecord = createClassRecord(cleanName, students);
        nextClasses = [...classes, savedRecord];
      }

      const nextActive = savedRecord.id;
      persist(nextClasses, nextActive);
      trackInteraction('classes', isUpdate ? 'class_update' : 'class_create', 'drawer', {
        studentCount: savedRecord.students.length,
        totalClasses: nextClasses.length,
      });
      return savedRecord;
    },
    [classes, persist]
  );

  const deleteClass = useCallback(
    (id: string) => {
      const nextClasses = classes.filter((c) => c.id !== id);
      const nextActive =
        activeClassId === id ? (nextClasses[0]?.id ?? null) : activeClassId;
      persist(nextClasses, nextActive);
      trackInteraction('classes', 'class_delete', 'drawer', {
        totalClasses: nextClasses.length,
      });
    },
    [classes, activeClassId, persist]
  );

  const setActiveClass = useCallback(
    (id: string) => {
      if (!classes.some((c) => c.id === id)) return;
      persist(classes, id);
    },
    [classes, persist]
  );

  const importClassesData = useCallback(
    (rawInput: string, mode: 'merge' | 'replace'): number => {
      const imported = decodeImportedClasses(rawInput);
      if (imported.length === 0) {
        throw new Error('No classes found in the imported data.');
      }

      if (mode === 'replace') {
        persist(imported, imported[0].id);
        trackInteraction('classes', 'class_import', 'drawer', {
          importedCount: imported.length,
          totalClasses: imported.length,
          mode,
        });
        return imported.length;
      }

      const merged = [...classes];
      for (const incoming of imported) {
        const existingIdx = merged.findIndex(
          (c) => c.name.toLowerCase() === incoming.name.toLowerCase()
        );
        if (existingIdx >= 0) {
          merged[existingIdx] = {
            ...merged[existingIdx],
            students: incoming.students,
            updatedAt: new Date().toISOString(),
          };
        } else {
          merged.push(incoming);
        }
      }

      const nextActive = activeClassId || merged[0]?.id || null;
      persist(merged, nextActive);
      trackInteraction('classes', 'class_import', 'drawer', {
        importedCount: imported.length,
        totalClasses: merged.length,
        mode,
      });
      return imported.length;
    },
    [classes, activeClassId, persist]
  );

  const getShareCode = useCallback(() => {
    trackInteraction('classes', 'class_export', 'code', {
      totalClasses: classes.length,
    });
    return encodeClassesTransferCode(classes);
  }, [classes]);

  const downloadBackupFile = useCallback(() => {
    trackInteraction('classes', 'class_export', 'file', {
      totalClasses: classes.length,
    });
    const json = buildClassesBackupJson(classes);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinderesl-classes-${new Date().toISOString().slice(0, 10)}.kinderesl.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }, [classes]);

  const activeClass = classes.find((c) => c.id === activeClassId) || classes[0] || null;

  return (
    <MyClassesContext.Provider
      value={{
        classes,
        activeClassId: activeClass?.id ?? null,
        activeClass,
        isOpen,
        openDrawer,
        closeDrawer,
        saveClass,
        deleteClass,
        setActiveClass,
        importClassesData,
        getShareCode,
        downloadBackupFile,
      }}
    >
      {children}
    </MyClassesContext.Provider>
  );
}

export function useMyClasses() {
  const ctx = useContext(MyClassesContext);
  if (!ctx) {
    throw new Error('useMyClasses must be used within a MyClassesProvider');
  }
  return ctx;
}
