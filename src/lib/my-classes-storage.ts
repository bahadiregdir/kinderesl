export interface SavedClass {
  id: string;
  name: string;
  students: string[];
  updatedAt: string;
}

export const CLASSES_STORAGE_KEY = 'kinderesl_classes_v1';
export const ACTIVE_CLASS_STORAGE_KEY = 'kinderesl_active_class_id';
export const LEGACY_ROSTER_KEY = 'kinderesl_class_roster';
const LEGACY_MIGRATED_KEY = 'kinderesl_legacy_migrated_v1';
export const MAX_STUDENTS_PER_CLASS = 30;
const TRANSFER_PREFIX = 'KESL1:';

export function parseStudentNames(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[\n,;]+/)) {
    const clean = part.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= MAX_STUDENTS_PER_CLASS) break;
  }
  return result;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cls_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createClassRecord(name: string, studentsInput: string | string[]): SavedClass {
  const students = Array.isArray(studentsInput)
    ? parseStudentNames(studentsInput.join('\n'))
    : parseStudentNames(studentsInput);
  return {
    id: generateId(),
    name: name.trim() || 'My Class',
    students,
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
          .map((item) => ({
            id: item.id,
            name: item.name.trim() || 'My Class',
            students: parseStudentNames(item.students.join('\n')),
            updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
          }));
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
          const migrated = createClassRecord('My Class', students);
          classes = [migrated];
          activeClassId = migrated.id;
          saveClassesToStorage(classes, activeClassId);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  if (activeClassId && !classes.some((c) => c.id === activeClassId)) {
    activeClassId = classes[0]?.id ?? null;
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

export function encodeClassesTransferCode(classes: SavedClass[]): string {
  const compact = classes.map((c) => ({
    n: c.name,
    s: c.students,
  }));
  return `${TRANSFER_PREFIX}${toBase64Utf8(JSON.stringify({ v: 1, c: compact }))}`;
}

export function buildClassesBackupJson(classes: SavedClass[]): string {
  return JSON.stringify(
    {
      app: 'kinderesl',
      version: 1,
      exportedAt: new Date().toISOString(),
      classes: classes.map((c) => ({
        name: c.name,
        students: c.students,
      })),
    },
    null,
    2
  );
}

export function decodeImportedClasses(input: string): SavedClass[] {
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
    if (Array.isArray(obj.c)) {
      return obj.c
        .map((item) => {
          const rec = item as Record<string, unknown>;
          const name = typeof rec.n === 'string' ? rec.n : 'Imported Class';
          const students = Array.isArray(rec.s) ? rec.s.map(String) : [];
          return createClassRecord(name, students);
        })
        .filter((c) => c.students.length > 0 || c.name.length > 0);
    }
    if (Array.isArray(obj.classes)) {
      return obj.classes
        .map((item) => {
          const rec = item as Record<string, unknown>;
          const name = typeof rec.name === 'string' ? rec.name : 'Imported Class';
          const students = Array.isArray(rec.students) ? rec.students.map(String) : [];
          return createClassRecord(name, students);
        })
        .filter((c) => c.students.length > 0 || c.name.length > 0);
    }
  }

  if (Array.isArray(parsed)) {
    return parsed
      .map((item) => {
        const rec = item as Record<string, unknown>;
        const name = typeof rec.name === 'string' ? rec.name : 'Imported Class';
        const students = Array.isArray(rec.students) ? rec.students.map(String) : [];
        return createClassRecord(name, students);
      })
      .filter((c) => c.students.length > 0 || c.name.length > 0);
  }

  throw new Error('Unrecognized KinderESL class backup format.');
}
