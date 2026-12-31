export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ProgressState {
  completedModules: string[];
  solvedQuestions: string[];
  activeModuleId: string;
  activeView: 'learn' | 'bank' | 'exam' | 'cheatsheet';
  darkMode: boolean;
  examDrafts: Record<string, string>;
  examScores: Record<string, number>;
}

const STORAGE_KEY = 'aka-lab-progress-v1';

export const DEFAULT_PROGRESS: ProgressState = {
  completedModules: [],
  solvedQuestions: [],
  activeModuleId: 'dasar',
  activeView: 'learn',
  darkMode: false,
  examDrafts: {},
  examScores: {},
};

export function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const probeKey = '__aka_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadProgress(customStorage?: StorageLike | null): {
  state: ProgressState;
  storageAvailable: boolean;
} {
  const store = customStorage === undefined ? getBrowserStorage() : customStorage;
  if (!store) {
    return { state: { ...DEFAULT_PROGRESS }, storageAvailable: false };
  }
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: { ...DEFAULT_PROGRESS }, storageAvailable: true };
    }
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      state: {
        completedModules: Array.isArray(parsed.completedModules)
          ? parsed.completedModules.filter((x): x is string => typeof x === 'string')
          : [],
        solvedQuestions: Array.isArray(parsed.solvedQuestions)
          ? parsed.solvedQuestions.filter((x): x is string => typeof x === 'string')
          : [],
        activeModuleId:
          typeof parsed.activeModuleId === 'string'
            ? parsed.activeModuleId
            : DEFAULT_PROGRESS.activeModuleId,
        activeView:
          parsed.activeView === 'learn' ||
          parsed.activeView === 'bank' ||
          parsed.activeView === 'exam' ||
          parsed.activeView === 'cheatsheet'
            ? parsed.activeView
            : DEFAULT_PROGRESS.activeView,
        darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : false,
        examDrafts:
          parsed.examDrafts && typeof parsed.examDrafts === 'object'
            ? parsed.examDrafts
            : {},
        examScores:
          parsed.examScores && typeof parsed.examScores === 'object'
            ? parsed.examScores
            : {},
      },
      storageAvailable: true,
    };
  } catch {
    return { state: { ...DEFAULT_PROGRESS }, storageAvailable: false };
  }
}

export function saveProgress(
  state: ProgressState,
  customStorage?: StorageLike | null
): boolean {
  const store = customStorage === undefined ? getBrowserStorage() : customStorage;
  if (!store) {
    return false;
  }
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
