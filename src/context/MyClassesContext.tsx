'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  buildClassesBackupJson,
  buildTeams,
  createClassRecord,
  decodeImportedBackup,
  encodeClassesTransferCode,
  loadClassesFromStorage,
  loadWorkspacePreferences,
  parseStudentNames,
  sanitizeTeamConfig,
  saveClassesToStorage,
  saveWorkspacePreferences,
  type ClassTeam,
  type ClassTeamConfig,
  type GameSessionState,
  type RecentGameEntry,
  type SavedClass,
  type TeamBuildMode,
  type WorkspacePreferences,
} from '@/lib/my-classes-storage';
import { trackInteraction } from '@/lib/analytics';

export type MyClassesDrawerTab =
  | 'overview'
  | 'students'
  | 'teams'
  | 'picker'
  | 'games'
  | 'settings'
  | 'backup';

interface SaveClassInput {
  id?: string;
  name: string;
  studentsRaw: string;
  ageGroup?: string;
  description?: string;
  isDefault?: boolean;
}

interface MyClassesContextValue {
  classes: SavedClass[];
  activeClassId: string | null;
  activeClass: SavedClass | null;
  isOpen: boolean;
  drawerTab: MyClassesDrawerTab;
  setDrawerTab: (tab: MyClassesDrawerTab) => void;
  openDrawer: (tab?: MyClassesDrawerTab | unknown) => void;
  closeDrawer: () => void;
  saveClass: (input: SaveClassInput) => SavedClass;
  deleteClass: (id: string) => void;
  duplicateClass: (id: string) => SavedClass | null;
  setDefaultClass: (id: string) => void;
  setActiveClass: (id: string) => void;
  updateClassStudents: (id: string, students: string[]) => void;
  toggleStudentAbsent: (classId: string, studentName: string) => void;
  saveClassTeams: (classId: string, teamConfig: ClassTeamConfig | null) => void;
  generateClassTeams: (classId: string, teamCount: number, mode: TeamBuildMode) => ClassTeamConfig | null;
  moveStudentToTeam: (classId: string, studentName: string, targetTeamId: string) => void;
  updateTeamMeta: (classId: string, teamId: string, updates: Partial<Pick<ClassTeam, 'name' | 'color' | 'emoji'>>) => void;
  globalFavorites: string[];
  recentlyPlayed: RecentGameEntry[];
  toggleFavoriteGame: (gameSlug: string, classId?: string | null) => void;
  isGameFavorite: (gameSlug: string, classId?: string | null) => boolean;
  recordGamePlayed: (gameSlug: string, classId?: string | null) => void;
  getGameSession: (gameSlug: string, classId?: string | null) => GameSessionState;
  updateTeamScore: (gameSlug: string, classId: string | null, teamId: string, delta: number) => void;
  resetSessionScores: (gameSlug: string, classId: string | null) => void;
  setSessionPersistScores: (gameSlug: string, classId: string | null, persistScores: boolean) => void;
  recordPickedStudent: (gameSlug: string, classId: string | null, studentName: string) => void;
  resetPickerHistory: (gameSlug: string, classId: string | null) => void;
  importClassesData: (rawInput: string, mode: 'merge' | 'replace') => number;
  getShareCode: () => string;
  downloadBackupFile: () => void;
}

const MyClassesContext = createContext<MyClassesContextValue | null>(null);

function makeSessionKey(gameSlug: string, classId: string | null): string {
  return `${gameSlug}::${classId || 'standalone'}`;
}

export function MyClassesProvider({ children }: { children: React.ReactNode }) {
  const [classes, setClasses] = useState<SavedClass[]>([]);
  const [activeClassId, setActiveClassId] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<WorkspacePreferences>({
    globalFavorites: [],
    recentlyPlayed: [],
    sessions: {},
  });
  const [isOpen, setIsOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<MyClassesDrawerTab>('overview');

  useEffect(() => {
    const loaded = loadClassesFromStorage();
    setClasses(loaded.classes);
    setActiveClassId(loaded.activeClassId);
    setWorkspace(loadWorkspacePreferences());

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'kinderesl_classes_v1' || e.key === 'kinderesl_active_class_id') {
        const refreshed = loadClassesFromStorage();
        setClasses(refreshed.classes);
        setActiveClassId(refreshed.activeClassId);
      } else if (e.key === 'kinderesl_workspace_v2') {
        setWorkspace(loadWorkspacePreferences());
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

  const persistWorkspace = useCallback((next: WorkspacePreferences) => {
    setWorkspace(next);
    saveWorkspacePreferences(next);
  }, []);

  const openDrawer = useCallback((tab?: MyClassesDrawerTab | unknown) => {
    if (typeof tab === 'string') {
      setDrawerTab(tab as MyClassesDrawerTab);
    }
    setIsOpen(true);
  }, []);

  const closeDrawer = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data && typeof e.data === 'object' && e.data.type === 'kinderesl-open-classes') {
        setDrawerTab('overview');
        setIsOpen(true);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const saveClass = useCallback(
    ({ id, name, studentsRaw, ageGroup, description, isDefault }: SaveClassInput): SavedClass => {
      const students = parseStudentNames(studentsRaw);
      const cleanName = name.trim() || 'My Class';
      let savedRecord: SavedClass;
      let nextClasses: SavedClass[];

      const existing = id ? classes.find((c) => c.id === id) : undefined;
      if (existing && id) {
        savedRecord = {
          ...existing,
          name: cleanName,
          ageGroup: ageGroup !== undefined ? ageGroup.trim() || undefined : existing.ageGroup,
          description:
            description !== undefined ? description.trim() || undefined : existing.description,
          isDefault: isDefault !== undefined ? isDefault : existing.isDefault,
          students,
          absentStudents: (existing.absentStudents || []).filter((s) => students.includes(s)),
          teamConfig: sanitizeTeamConfig(existing.teamConfig, students),
          updatedAt: new Date().toISOString(),
        };
        nextClasses = classes.map((c) => {
          if (c.id === id) return savedRecord;
          if (savedRecord.isDefault) return { ...c, isDefault: false };
          return c;
        });
      } else {
        const makeDefault = isDefault ?? classes.length === 0;
        savedRecord = createClassRecord(cleanName, students, {
          ageGroup,
          description,
          isDefault: makeDefault,
        });
        nextClasses = makeDefault
          ? [...classes.map((c) => ({ ...c, isDefault: false })), savedRecord]
          : [...classes, savedRecord];
      }

      persist(nextClasses, savedRecord.id);
      trackInteraction('classes', existing ? 'class_update' : 'class_create', 'drawer', {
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

  const duplicateClass = useCallback(
    (id: string): SavedClass | null => {
      const src = classes.find((c) => c.id === id);
      if (!src) return null;
      const copy = createClassRecord(`${src.name} (Copy)`, src.students, {
        ageGroup: src.ageGroup,
        description: src.description,
        isDefault: false,
        teamConfig: src.teamConfig,
        favoriteGames: src.favoriteGames,
      });
      const nextClasses = [...classes, copy];
      persist(nextClasses, copy.id);
      return copy;
    },
    [classes, persist]
  );

  const setDefaultClass = useCallback(
    (id: string) => {
      if (!classes.some((c) => c.id === id)) return;
      const nextClasses = classes.map((c) => ({ ...c, isDefault: c.id === id }));
      persist(nextClasses, id);
    },
    [classes, persist]
  );

  const setActiveClass = useCallback(
    (id: string) => {
      if (!classes.some((c) => c.id === id)) return;
      persist(classes, id);
    },
    [classes, persist]
  );

  const updateClassStudents = useCallback(
    (id: string, students: string[]) => {
      const clean = parseStudentNames(students.join('\n'));
      const nextClasses = classes.map((c) => {
        if (c.id !== id) return c;
        return {
          ...c,
          students: clean,
          absentStudents: (c.absentStudents || []).filter((s) => clean.includes(s)),
          teamConfig: sanitizeTeamConfig(c.teamConfig, clean),
          updatedAt: new Date().toISOString(),
        };
      });
      persist(nextClasses, activeClassId);
    },
    [classes, activeClassId, persist]
  );

  const toggleStudentAbsent = useCallback(
    (classId: string, studentName: string) => {
      const nextClasses = classes.map((c) => {
        if (c.id !== classId) return c;
        const curr = new Set(c.absentStudents || []);
        if (curr.has(studentName)) curr.delete(studentName);
        else curr.add(studentName);
        return { ...c, absentStudents: Array.from(curr), updatedAt: new Date().toISOString() };
      });
      persist(nextClasses, activeClassId);
    },
    [classes, activeClassId, persist]
  );

  const saveClassTeams = useCallback(
    (classId: string, teamConfig: ClassTeamConfig | null) => {
      const nextClasses = classes.map((c) =>
        c.id === classId
          ? {
              ...c,
              teamConfig: teamConfig ? sanitizeTeamConfig(teamConfig, c.students) : null,
              updatedAt: new Date().toISOString(),
            }
          : c
      );
      persist(nextClasses, activeClassId);
    },
    [classes, activeClassId, persist]
  );

  const generateClassTeams = useCallback(
    (classId: string, teamCount: number, mode: TeamBuildMode): ClassTeamConfig | null => {
      const target = classes.find((c) => c.id === classId);
      if (!target) return null;
      const cfg = buildTeams(target.students, teamCount, mode, target.teamConfig?.teams);
      saveClassTeams(classId, cfg);
      return cfg;
    },
    [classes, saveClassTeams]
  );

  const moveStudentToTeam = useCallback(
    (classId: string, studentName: string, targetTeamId: string) => {
      const target = classes.find((c) => c.id === classId);
      if (!target || !target.teamConfig) return;
      const nextTeams = target.teamConfig.teams.map((t) => {
        const without = t.students.filter((s) => s !== studentName);
        return t.id === targetTeamId ? { ...t, students: [...without, studentName] } : { ...t, students: without };
      });
      saveClassTeams(classId, {
        ...target.teamConfig,
        mode: 'manual',
        teams: nextTeams,
        updatedAt: new Date().toISOString(),
      });
    },
    [classes, saveClassTeams]
  );

  const updateTeamMeta = useCallback(
    (
      classId: string,
      teamId: string,
      updates: Partial<Pick<ClassTeam, 'name' | 'color' | 'emoji'>>
    ) => {
      const target = classes.find((c) => c.id === classId);
      if (!target || !target.teamConfig) return;
      const nextTeams = target.teamConfig.teams.map((t) =>
        t.id === teamId
          ? {
              ...t,
              ...(updates.name !== undefined ? { name: updates.name.trim() || t.name } : {}),
              ...(updates.color !== undefined ? { color: updates.color } : {}),
              ...(updates.emoji !== undefined ? { emoji: updates.emoji } : {}),
            }
          : t
      );
      saveClassTeams(classId, {
        ...target.teamConfig,
        teams: nextTeams,
        updatedAt: new Date().toISOString(),
      });
    },
    [classes, saveClassTeams]
  );

  const toggleFavoriteGame = useCallback(
    (gameSlug: string, classId?: string | null) => {
      if (classId) {
        const nextClasses = classes.map((c) => {
          if (c.id !== classId) return c;
          const curr = new Set(c.favoriteGames || []);
          if (curr.has(gameSlug)) curr.delete(gameSlug);
          else curr.add(gameSlug);
          return { ...c, favoriteGames: Array.from(curr), updatedAt: new Date().toISOString() };
        });
        persist(nextClasses, activeClassId);
        return;
      }
      const curr = new Set(workspace.globalFavorites);
      if (curr.has(gameSlug)) curr.delete(gameSlug);
      else curr.add(gameSlug);
      persistWorkspace({ ...workspace, globalFavorites: Array.from(curr) });
    },
    [classes, activeClassId, persist, workspace, persistWorkspace]
  );

  const isGameFavorite = useCallback(
    (gameSlug: string, classId?: string | null): boolean => {
      if (classId) {
        const cls = classes.find((c) => c.id === classId);
        if (cls?.favoriteGames?.includes(gameSlug)) return true;
      }
      return workspace.globalFavorites.includes(gameSlug);
    },
    [classes, workspace.globalFavorites]
  );

  const recordGamePlayed = useCallback(
    (gameSlug: string, classId?: string | null) => {
      const filtered = workspace.recentlyPlayed.filter(
        (r) => !(r.slug === gameSlug && r.classId === (classId ?? null))
      );
      const nextRecent: RecentGameEntry[] = [
        { slug: gameSlug, classId: classId ?? null, playedAt: new Date().toISOString() },
        ...filtered,
      ].slice(0, 15);
      persistWorkspace({ ...workspace, recentlyPlayed: nextRecent });
    },
    [workspace, persistWorkspace]
  );

  const getGameSession = useCallback(
    (gameSlug: string, classId?: string | null): GameSessionState => {
      const key = makeSessionKey(gameSlug, classId ?? null);
      return (
        workspace.sessions[key] || {
          gameSlug,
          classId: classId ?? null,
          scores: {},
          persistScores: true,
          pickerHistory: [],
          startedAt: '',
        }
      );
    },
    [workspace.sessions]
  );

  const updateTeamScore = useCallback(
    (gameSlug: string, classId: string | null, teamId: string, delta: number) => {
      const key = makeSessionKey(gameSlug, classId);
      const existing = workspace.sessions[key] || {
        gameSlug,
        classId,
        scores: {},
        persistScores: true,
        pickerHistory: [],
        startedAt: new Date().toISOString(),
      };
      const nextVal = Math.max(0, (existing.scores[teamId] ?? 0) + delta);
      persistWorkspace({
        ...workspace,
        sessions: {
          ...workspace.sessions,
          [key]: {
            ...existing,
            scores: { ...existing.scores, [teamId]: nextVal },
          },
        },
      });
    },
    [workspace, persistWorkspace]
  );

  const resetSessionScores = useCallback(
    (gameSlug: string, classId: string | null) => {
      const key = makeSessionKey(gameSlug, classId);
      const existing = workspace.sessions[key];
      if (!existing) return;
      persistWorkspace({
        ...workspace,
        sessions: {
          ...workspace.sessions,
          [key]: { ...existing, scores: {}, startedAt: new Date().toISOString() },
        },
      });
    },
    [workspace, persistWorkspace]
  );

  const setSessionPersistScores = useCallback(
    (gameSlug: string, classId: string | null, persistScores: boolean) => {
      const key = makeSessionKey(gameSlug, classId);
      const existing = workspace.sessions[key] || {
        gameSlug,
        classId,
        scores: {},
        persistScores: true,
        pickerHistory: [],
        startedAt: new Date().toISOString(),
      };
      persistWorkspace({
        ...workspace,
        sessions: {
          ...workspace.sessions,
          [key]: { ...existing, persistScores },
        },
      });
    },
    [workspace, persistWorkspace]
  );

  const recordPickedStudent = useCallback(
    (gameSlug: string, classId: string | null, studentName: string) => {
      const key = makeSessionKey(gameSlug, classId);
      const existing = workspace.sessions[key] || {
        gameSlug,
        classId,
        scores: {},
        persistScores: true,
        pickerHistory: [],
        startedAt: new Date().toISOString(),
      };
      if (existing.pickerHistory.includes(studentName)) return;
      persistWorkspace({
        ...workspace,
        sessions: {
          ...workspace.sessions,
          [key]: { ...existing, pickerHistory: [...existing.pickerHistory, studentName] },
        },
      });
    },
    [workspace, persistWorkspace]
  );

  const resetPickerHistory = useCallback(
    (gameSlug: string, classId: string | null) => {
      const key = makeSessionKey(gameSlug, classId);
      const existing = workspace.sessions[key];
      if (!existing) return;
      persistWorkspace({
        ...workspace,
        sessions: {
          ...workspace.sessions,
          [key]: { ...existing, pickerHistory: [] },
        },
      });
    },
    [workspace, persistWorkspace]
  );

  const importClassesData = useCallback(
    (rawInput: string, mode: 'merge' | 'replace'): number => {
      const decoded = decodeImportedBackup(rawInput);
      const imported = decoded.classes;
      if (imported.length === 0) {
        throw new Error('No classes found in the imported data.');
      }

      if (mode === 'replace') {
        persist(imported, imported.find((c) => c.isDefault)?.id || imported[0].id);
        if (decoded.globalFavorites.length > 0) {
          persistWorkspace({ ...workspace, globalFavorites: decoded.globalFavorites });
        }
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
            ageGroup: incoming.ageGroup ?? merged[existingIdx].ageGroup,
            description: incoming.description ?? merged[existingIdx].description,
            teamConfig: incoming.teamConfig ?? merged[existingIdx].teamConfig,
            favoriteGames: incoming.favoriteGames?.length
              ? incoming.favoriteGames
              : merged[existingIdx].favoriteGames,
            updatedAt: new Date().toISOString(),
          };
        } else {
          merged.push(incoming);
        }
      }

      const nextActive = activeClassId || merged[0]?.id || null;
      persist(merged, nextActive);
      if (decoded.globalFavorites.length > 0) {
        const combinedFavs = Array.from(
          new Set([...workspace.globalFavorites, ...decoded.globalFavorites])
        );
        persistWorkspace({ ...workspace, globalFavorites: combinedFavs });
      }
      trackInteraction('classes', 'class_import', 'drawer', {
        importedCount: imported.length,
        totalClasses: merged.length,
        mode,
      });
      return imported.length;
    },
    [classes, activeClassId, persist, workspace, persistWorkspace]
  );

  const getShareCode = useCallback(() => {
    trackInteraction('classes', 'class_export', 'code', {
      totalClasses: classes.length,
    });
    return encodeClassesTransferCode(classes, workspace.globalFavorites);
  }, [classes, workspace.globalFavorites]);

  const downloadBackupFile = useCallback(() => {
    trackInteraction('classes', 'class_export', 'file', {
      totalClasses: classes.length,
    });
    const json = buildClassesBackupJson(classes, workspace.globalFavorites);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinderesl-classes-${new Date().toISOString().slice(0, 10)}.kinderesl.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }, [classes, workspace.globalFavorites]);

  const activeClass = classes.find((c) => c.id === activeClassId) || classes[0] || null;

  return (
    <MyClassesContext.Provider
      value={{
        classes,
        activeClassId: activeClass?.id ?? null,
        activeClass,
        isOpen,
        drawerTab,
        setDrawerTab,
        openDrawer,
        closeDrawer,
        saveClass,
        deleteClass,
        duplicateClass,
        setDefaultClass,
        setActiveClass,
        updateClassStudents,
        toggleStudentAbsent,
        saveClassTeams,
        generateClassTeams,
        moveStudentToTeam,
        updateTeamMeta,
        globalFavorites: workspace.globalFavorites,
        recentlyPlayed: workspace.recentlyPlayed,
        toggleFavoriteGame,
        isGameFavorite,
        recordGamePlayed,
        getGameSession,
        updateTeamScore,
        resetSessionScores,
        setSessionPersistScores,
        recordPickedStudent,
        resetPickerHistory,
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
