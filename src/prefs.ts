// Small preferences kept in localStorage: which topics the learner has explored, their quiz answers, the colour
// theme, the learning path and their challenge code.

import { parseHistory, type History } from './review';
// Every access tolerates blocked storage (private mode, strict settings): the page then works without memory.

export type Theme = 'auto' | 'light' | 'dark';

type Store = Pick<Storage, 'getItem' | 'setItem'> & Partial<Pick<Storage, 'removeItem'>>;

const EXPLORED = 'algoverse:explored';
const THEME = 'algoverse:theme';
const PATH = 'algoverse:path';
const QUIZ = 'algoverse:quiz';

function defaultStore(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function read(store: Store | null, key: string): string | null {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(store: Store | null, key: string, value: string): void {
  try {
    store?.setItem(key, value);
  } catch {
    // storage may be blocked or full; the choice then lasts for this page only
  }
}

/** Topic ids the learner has played to their last step. Unknown or malformed data gives an empty set. */
export function loadExplored(store: Store | null = defaultStore()): Set<string> {
  const raw = read(store, EXPLORED);
  if (!raw) return new Set();
  try {
    const list: unknown = JSON.parse(raw);
    return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveExplored(ids: ReadonlySet<string>, store: Store | null = defaultStore()): void {
  write(store, EXPLORED, JSON.stringify([...ids].sort()));
}

export function loadTheme(store: Store | null = defaultStore()): Theme {
  const v = read(store, THEME);
  return v === 'light' || v === 'dark' ? v : 'auto';
}

export function saveTheme(theme: Theme, store: Store | null = defaultStore()): void {
  write(store, THEME, theme);
}

/** The theme after this one when the theme button is pressed: automatic, then light, then dark. */
export function nextTheme(theme: Theme): Theme {
  return theme === 'auto' ? 'light' : theme === 'light' ? 'dark' : 'auto';
}

/** The chosen learning path, or '' for every topic. Anything else stored is ignored. */
export function loadPath(store: Store | null = defaultStore()): string {
  const v = read(store, PATH);
  return v === 'beginner' || v === 'intermediate' || v === 'advanced' ? v : '';
}

export function savePath(path: string, store: Store | null = defaultStore()): void {
  write(store, PATH, path);
}

/** The learner's own code for a challenge, or null when they have not written any. */
export function loadCode(id: string, store: Store | null = defaultStore()): string | null {
  return read(store, `algoverse:code:${id}`);
}

export function saveCode(id: string, code: string, store: Store | null = defaultStore()): void {
  write(store, `algoverse:code:${id}`, code);
}

export function forgetCode(id: string, store: Store | null = defaultStore()): void {
  try {
    store?.removeItem?.(`algoverse:code:${id}`);
  } catch {
    // nothing stored, or storage blocked
  }
}

/** The quiz answers per topic, for the review list. Malformed data is dropped. */
export function loadHistory(store: Store | null = defaultStore()): History {
  return parseHistory(read(store, QUIZ));
}

export function saveHistory(history: History, store: Store | null = defaultStore()): void {
  write(store, QUIZ, JSON.stringify(history));
}
