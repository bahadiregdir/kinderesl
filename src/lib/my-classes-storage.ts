export type TeamBuildMode = 'equal' | 'random' | 'manual';

export interface ClassTeam {
  id: string;
  name: string;
  color: string;
  emoji: string;
  students: string[];
}

export interface ClassTeamConfig {
  mode: TeamBuildMode;
  teamCount: number;
  teams: ClassTeam[];
  updatedAt: string;
}

export interface SavedClass {
  id: string;
  name: string;
  ageGroup?: string;
  description?: string;
  isDefault?: boolean;
  students: string[];
  absentStudents?: string[];
  teamConfig?: ClassTeamConfig | null;
  favoriteGames?: string[];
  updatedAt: string;
}

export interface RecentGameEntry {
  slug: string;
  classId: string | null;
  playedAt: string;
}

export interface GameSessionState {
  gameSlug: string;
  classId: string | null;
  scores: Record<string, number>;
  persistScores: boolean;
  pickerHistory: string[];
  startedAt: string;
}

export interface WorkspacePreferences {
  globalFavorites: string[];
  recentlyPlayed: RecentGameEntry[];
  sessions: Record<string, GameSessionState>;
}

export const CLASSES_STORAGE_KEY = 'kinderesl_classes_v1';
export const ACTIVE_CLASS_STORAGE_KEY = 'kinderesl_active_class_id';
export const LEGACY_ROSTER_KEY = 'kinderesl_class_roster';
export const WORKSPACE_STORAGE_KEY = 'kinderesl_workspace_v2';
const LEGACY_MIGRATED_KEY = 'kinderesl_legacy_migrated_v1';
export const MAX_STUDENTS_PER_CLASS = 30;
const TRANSFER_PREFIX = 'KESL1:';

export const TEAM_COLOR_PALETTE = [
  { id: 'teal', label: 'Teal', hex: '#2E6B6B', bg: 'bg-teal-600', light: 'bg-teal-50 text-teal-800 border-teal-200' },
  { id: 'amber', label: 'Amber', hex: '#D97706', bg: 'bg-amber-500', light: 'bg-amber-50 text-amber-800 border-amber-200' },
  { id: 'indigo', label: 'Indigo', hex: '#4F46E5', bg: 'bg-indigo-600', light: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { id: 'rose', label: 'Rose', hex: '#E11D48', bg: 'bg-rose-600', light: 'bg-rose-50 text-rose-800 border-rose-200' },
  { id: 'emerald', label: 'Emerald', hex: '#059669', bg: 'bg-emerald-600', light: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { id: 'purple', label: 'Purple', hex: '#7C3AED', bg: 'bg-purple-600', light: 'bg-purple-50 text-purple-800 border-purple-200' },
] as const;

export const TEAM_EMOJI_OPTIONS = ['🦁', '🐼', '🦊', '🐸', '🦋', '🐝', '🚀', '⭐'];

/**
 * Parses student names from newlines, commas, semicolons, or spreadsheet tab-separated text.
 * Trims whitespace, removes empty lines, and prevents accidental exact duplicates (case-insensitive).
 */
export function parseStudentNames(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[\n,;\t]+/)) {
    const clean = part.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= MAX_STUDENTS_PER_CLASS) break;
  }
  return result;
}

function generateId(prefix = 'cls'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function buildTeams(
  students: string[],
  teamCount: number,
  mode: TeamBuildMode,
  existingTeams?: ClassTeam[]
): ClassTeamConfig {
  const safeCount = Math.min(Math.max(2, Math.floor(teamCount) || 2), Math.max(2, Math.min(6, students.length || 6)));
  const pool = [...students];

  if (mode === 'random') {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
  }

  const teams: ClassTeam[] = Array.from({ length: safeCount }, (_, idx) => {
    const prev = existingTeams?.[idx];
    return {
      id: prev?.id || `team-${idx + 1}`,
      name: prev?.name || `Team ${idx + 1}`,
      color: prev?.color || TEAM_COLOR_PALETTE[idx % TEAM_COLOR_PALETTE.length].id,
      emoji: prev?.emoji || TEAM_EMOJI_OPTIONS[idx % TEAM_EMOJI_OPTIONS.length],
      students: [],
    };
  });

  if (mode === 'manual' && existingTeams && existingTeams.length > 0) {
    const assigned = new Set<string>();
    for (let i = 0; i < safeCount; i++) {
      const prevStudents = existingTeams[i]?.students || [];
      for (const s of prevStudents) {
        if (pool.includes(s) && !assigned.has(s)) {
          teams[i].students.push(s);
          assigned.add(s);
        }
      }
    }
    let rr = 0;
    for (const s of pool) {
      if (!assigned.has(s)) {
        teams[rr % safeCount].students.push(s);
        rr += 1;
      }
    }
  } else {
    pool.forEach((student, idx) => {
      teams[idx % safeCount].students.push(student);
    });
  }

  return {
    mode,
    teamCount: safeCount,
    teams,
    updatedAt: new Date().toISOString(),
  };
}

export function sanitizeTeamConfig(
  raw: unknown,
  validStudents: string[]
): ClassTeamConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.teams) || obj.teams.length === 0) return null;
  const validSet = new Set(validStudents);
  const assigned = new Set<string>();

  const teams: ClassTeam[] = obj.teams
    .slice(0, 6)
    .map((t, idx): ClassTeam => {
      const rec = (t && typeof t === 'object' ? t : {}) as Record<string, unknown>;
      const rawStudents = Array.isArray(rec.students) ? rec.students.map(String) : [];
      const filtered: string[] = [];
      for (const s of rawStudents) {
        if (validSet.has(s) && !assigned.has(s)) {
          assigned.add(s);
          filtered.push(s);
        }
      }
      return {
        id: typeof rec.id === 'string' && rec.id ? rec.id : `team-${idx + 1}`,
        name: typeof rec.name === 'string' && rec.name.trim() ? rec.name.trim() : `Team ${idx + 1}`,
        color:
          typeof rec.color === 'string' && TEAM_COLOR_PALETTE.some((p) => p.id === rec.color)
            ? rec.color
            : TEAM_COLOR_PALETTE[idx % TEAM_COLOR_PALETTE.length].id,
        emoji: typeof rec.emoji === 'string' && rec.emoji ? rec.emoji : TEAM_EMOJI_OPTIONS[idx % TEAM_EMOJI_OPTIONS.length],
        students: filtered,
      };
    });

  // Any newly added students not yet in a team get distributed evenly
  let rr = 0;
  for (const s of validStudents) {
    if (!assigned.has(s)) {
      teams[rr % teams.length].students.push(s);
      rr += 1;
    }
  }

  const mode: TeamBuildMode =
    obj.mode === 'random' || obj.mode === 'manual' ? obj.mode : 'equal';

  return {
    mode,
    teamCount: teams.length,
    teams,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

export function createClassRecord(
  name: string,
  studentsInput: string | string[],
  meta?: {
    ageGroup?: string;
    description?: string;
    isDefault?: boolean;
    teamConfig?: ClassTeamConfig | null;
    favoriteGames?: string[];
  }
): SavedClass {
  const students = Array.isArray(studentsInput)
    ? parseStudentNames(studentsInput.join('\n'))
    : parseStudentNames(studentsInput);
  return {
    id: generateId(),
    name: name.trim() || 'My Class',
    ageGroup: meta?.ageGroup?.trim() || undefined,
    description: meta?.description?.trim() || undefined,
    isDefault: meta?.isDefault || false,
    students,
    absentStudents: [],
    teamConfig: meta?.teamConfig ? sanitizeTeamConfig(meta.teamConfig, students) : null,
    favoriteGames: Array.isArray(meta?.favoriteGames)
      ? Array.from(new Set(meta.favoriteGames.map(String)))
      : [],
    updatedAt: new Date().toISOString(),
  };
}

export function loadClassesFromStorage(): {
  classes: SavedClass[];
  activeClassId: string | null;
} {
  if (typeof window === 'undefined') {
    return { classes: [], activeClassId: null };
  }

  let classes: SavedClass[] = [];
  let activeClassId: string | null = null;
  let hasSavedClassesKey = false;

  try {
    const raw = window.localStorage.getItem(CLASSES_STORAGE_KEY);
    hasSavedClassesKey = raw !== null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        classes = parsed
          .filter(
            (item): item is SavedClass =>
              Boolean(item) &&
              typeof item.id === 'string' &&
              typeof item.name === 'string' &&
              Array.isArray(item.students)
          )
          .map((item) => {
            const students = parseStudentNames(item.students.join('\n'));
            return {
              id: item.id,
              name: item.name.trim() || 'My Class',
              ageGroup: typeof item.ageGroup === 'string' ? item.ageGroup : undefined,
              description: typeof item.description === 'string' ? item.description : undefined,
              isDefault: Boolean(item.isDefault),
              students,
              absentStudents: Array.isArray(item.absentStudents)
                ? item.absentStudents.map(String).filter((s) => students.includes(s))
                : [],
              teamConfig: sanitizeTeamConfig(item.teamConfig, students),
              favoriteGames: Array.isArray(item.favoriteGames)
                ? Array.from(new Set(item.favoriteGames.map(String)))
                : [],
              updatedAt:
                typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
            };
          });
      }
    }
    activeClassId = window.localStorage.getItem(ACTIVE_CLASS_STORAGE_KEY);
  } catch {
    classes = [];
  }

  // Migrate legacy single roster from games only once when classes storage has never been initialized
  if (!hasSavedClassesKey && classes.length === 0) {
    try {
      const alreadyMigrated = window.localStorage.getItem(LEGACY_MIGRATED_KEY) === '1';
      if (!alreadyMigrated) {
        const legacy = window.localStorage.getItem(LEGACY_ROSTER_KEY) || '';
        const students = parseStudentNames(legacy);
        window.localStorage.setItem(LEGACY_MIGRATED_KEY, '1');
        if (students.length > 0) {
          const migrated = createClassRecord('My Class', students, { isDefault: true });
          classes = [migrated];
          activeClassId = migrated.id;
          saveClassesToStorage(classes, activeClassId);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  if (!activeClassId || !classes.some((c) => c.id === activeClassId)) {
    const def = classes.find((c) => c.isDefault);
    activeClassId = def?.id ?? classes[0]?.id ?? null;
  }

  return { classes, activeClassId };
}

export function saveClassesToStorage(classes: SavedClass[], activeClassId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLASSES_STORAGE_KEY, JSON.stringify(classes));
    window.localStorage.setItem(LEGACY_MIGRATED_KEY, '1');
    if (activeClassId) {
      window.localStorage.setItem(ACTIVE_CLASS_STORAGE_KEY, activeClassId);
    } else {
      window.localStorage.removeItem(ACTIVE_CLASS_STORAGE_KEY);
    }
    const active = classes.find((c) => c.id === activeClassId) || classes[0];
    if (active) {
      window.localStorage.setItem(LEGACY_ROSTER_KEY, active.students.join(', '));
    } else {
      window.localStorage.removeItem(LEGACY_ROSTER_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadWorkspacePreferences(): WorkspacePreferences {
  const empty: WorkspacePreferences = {
    globalFavorites: [],
    recentlyPlayed: [],
    sessions: {},
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<WorkspacePreferences>;
    return {
      globalFavorites: Array.isArray(parsed.globalFavorites)
        ? Array.from(new Set(parsed.globalFavorites.map(String)))
        : [],
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed)
        ? parsed.recentlyPlayed
            .filter((r): r is RecentGameEntry => Boolean(r && typeof r.slug === 'string'))
            .slice(0, 15)
        : [],
      sessions:
        parsed.sessions && typeof parsed.sessions === 'object' && !Array.isArray(parsed.sessions)
          ? (parsed.sessions as Record<string, GameSessionState>)
          : {},
    };
  } catch {
    return empty;
  }
}

export function saveWorkspacePreferences(prefs: WorkspacePreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64Utf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeClassesTransferCode(
  classes: SavedClass[],
  globalFavorites: string[] = []
): string {
  const compact = classes.map((c) => ({
    n: c.name,
    s: c.students,
    ...(c.ageGroup ? { ag: c.ageGroup } : {}),
    ...(c.description ? { d: c.description } : {}),
    ...(c.isDefault ? { def: 1 } : {}),
    ...(c.teamConfig ? { tc: c.teamConfig } : {}),
    ...(c.favoriteGames && c.favoriteGames.length > 0 ? { fg: c.favoriteGames } : {}),
  }));
  return `${TRANSFER_PREFIX}${toBase64Utf8(
    JSON.stringify({ v: 2, c: compact, f: globalFavorites })
  )}`;
}

export function buildClassesBackupJson(
  classes: SavedClass[],
  globalFavorites: string[] = []
): string {
  return JSON.stringify(
    {
      app: 'kinderesl',
      version: 2,
      exportedAt: new Date().toISOString(),
      globalFavorites,
      classes: classes.map((c) => ({
        name: c.name,
        ageGroup: c.ageGroup,
        description: c.description,
        isDefault: Boolean(c.isDefault),
        students: c.students,
        teamConfig: c.teamConfig || null,
        favoriteGames: c.favoriteGames || [],
      })),
    },
    null,
    2
  );
}

export function decodeImportedBackup(input: string): {
  classes: SavedClass[];
  globalFavorites: string[];
} {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Please paste a KinderESL class code or select a backup file.');
  }

  let parsed: unknown;
  if (trimmed.startsWith(TRANSFER_PREFIX)) {
    const b64 = trimmed.slice(TRANSFER_PREFIX.length).trim();
    const jsonStr = fromBase64Utf8(b64);
    parsed = JSON.parse(jsonStr);
  } else {
    parsed = JSON.parse(trimmed);
  }

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>;
    const globalFavorites = Array.isArray(obj.f)
      ? Array.from(new Set(obj.f.map(String)))
      : Array.isArray(obj.globalFavorites)
        ? Array.from(new Set(obj.globalFavorites.map(String)))
        : [];

    if (Array.isArray(obj.c)) {
      const classes = obj.c
        .map((item) => {
          const rec = item as Record<string, unknown>;
          const name = typeof rec.n === 'string' ? rec.n : 'Imported Class';
          const students = Array.isArray(rec.s) ? rec.s.map(String) : [];
          return createClassRecord(name, students, {
            ageGroup: typeof rec.ag === 'string' ? rec.ag : undefined,
            description: typeof rec.d === 'string' ? rec.d : undefined,
            isDefault: Boolean(rec.def),
            teamConfig: rec.tc as ClassTeamConfig | undefined,
            favoriteGames: Array.isArray(rec.fg) ? rec.fg.map(String) : undefined,
          });
        })
        .filter((c) => c.students.length > 0 || c.name.length > 0);
      return { classes, globalFavorites };
    }
    if (Array.isArray(obj.classes)) {
      const classes = obj.classes
        .map((item) => {
          const rec = item as Record<string, unknown>;
          const name = typeof rec.name === 'string' ? rec.name : 'Imported Class';
          const students = Array.isArray(rec.students) ? rec.students.map(String) : [];
          return createClassRecord(name, students, {
            ageGroup: typeof rec.ageGroup === 'string' ? rec.ageGroup : undefined,
            description: typeof rec.description === 'string' ? rec.description : undefined,
            isDefault: Boolean(rec.isDefault),
            teamConfig: rec.teamConfig as ClassTeamConfig | undefined,
            favoriteGames: Array.isArray(rec.favoriteGames)
              ? rec.favoriteGames.map(String)
              : undefined,
          });
        })
        .filter((c) => c.students.length > 0 || c.name.length > 0);
      return { classes, globalFavorites };
    }
  }

  if (Array.isArray(parsed)) {
    const classes = parsed
      .map((item) => {
        const rec = item as Record<string, unknown>;
        const name = typeof rec.name === 'string' ? rec.name : 'Imported Class';
        const students = Array.isArray(rec.students) ? rec.students.map(String) : [];
        return createClassRecord(name, students);
      })
      .filter((c) => c.students.length > 0 || c.name.length > 0);
    return { classes, globalFavorites: [] };
  }

  throw new Error('Unrecognized KinderESL class backup format.');
}

export function decodeImportedClasses(input: string): SavedClass[] {
  return decodeImportedBackup(input).classes;
}
