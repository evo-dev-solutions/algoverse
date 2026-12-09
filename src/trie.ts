// Trie (prefix tree): each node is one letter, a word is a path from the root, and a mark on a node says a word
// ends there. Inserting, searching and prefix queries walk one letter at a time; every step records a copy of the
// tree and the path in focus.

import { caption, type Say, type TraceKey, type Vars } from './trace-text';

/** A node as the drawing takes it: children in alphabetical order. */
export interface TrieView {
  ch: string;
  end: boolean;
  kids: TrieView[];
}

export type TrieAction = 'start' | 'walk' | 'add' | 'mark' | 'found' | 'miss' | 'prefix' | 'done';

export interface TrieStep {
  action: TrieAction;
  root: TrieView;
  /** The letters from the root to the node in focus ('' for the root), or null for none. */
  path: string | null;
  message: string;
  say: Say;
  tag?: string;
}

interface Node {
  kids: Map<string, Node>;
  end: boolean;
}

const fresh = (): Node => ({ kids: new Map(), end: false });

function view(n: Node, ch = ''): TrieView {
  const kids = [...n.kids.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([c, k]) => view(k, c));
  return { ch, end: n.end, kids };
}

export class Trie {
  private root: Node = fresh();
  readonly steps: TrieStep[] = [];

  constructor() {
    this.record('start', null, 'tr_t_start');
  }

  private record(action: TrieAction, path: string | null, key: TraceKey, vars: Vars = {}, tag?: string): void {
    this.steps.push({ action, root: view(this.root), path, ...caption(key, vars), ...(tag ? { tag } : {}) });
  }

  /** Adds a word; returns false when it was already there. */
  insert(word: string): boolean {
    let n = this.root;
    let path = '';
    for (const c of word) {
      path += c;
      const next = n.kids.get(c);
      if (next) {
        n = next;
        this.record('walk', path, 'tr_t_walk', { c, p: path });
      } else {
        const made = fresh();
        n.kids.set(c, made);
        n = made;
        this.record('add', path, 'tr_t_add', { c, p: path });
      }
    }
    if (n.end) {
      this.record('found', path, 'tr_t_dup', { w: word });
      return false;
    }
    n.end = true;
    this.record('mark', path, 'tr_t_mark', { w: word });
    return true;
  }

  /** Follows the letters of s; returns the node reached, or null when a letter is missing. */
  private follow(s: string): Node | null {
    let n = this.root;
    let path = '';
    for (const c of s) {
      const next = n.kids.get(c);
      if (!next) {
        this.record('miss', path, 'tr_t_miss', { c, p: path || '∅' });
        return null;
      }
      n = next;
      path += c;
      this.record('walk', path, 'tr_t_follow', { c });
    }
    return n;
  }

  has(word: string): boolean {
    const n = this.follow(word);
    if (!n) return false;
    if (n.end) this.record('found', word, 'tr_t_found', { w: word });
    else this.record('miss', word, 'tr_t_only_prefix', { w: word });
    return n.end;
  }

  /** Whether some word starts with p. */
  startsWith(p: string): boolean {
    const n = this.follow(p);
    if (!n) return false;
    this.record('prefix', p, 'tr_t_prefix', { p });
    return true;
  }

  /** Every word, in alphabetical order. */
  words(): string[] {
    const out: string[] = [];
    const walk = (n: Node, s: string): void => {
      if (n.end) out.push(s);
      for (const [c, k] of [...n.kids.entries()].sort(([a], [b]) => a.localeCompare(b))) walk(k, s + c);
    };
    walk(this.root, '');
    return out;
  }

  /** Number of nodes, root included. */
  get size(): number {
    const count = (n: Node): number => 1 + [...n.kids.values()].reduce((s, k) => s + count(k), 0);
    return count(this.root);
  }

  trace(): TrieStep[] {
    this.record('done', null, 'tr_t_done', { n: this.words().length, k: this.size - 1 });
    return this.steps;
  }
}

/** Word sets for the demo: each shares prefixes, so paths are reused. */
export const TRIE_SETS: readonly (readonly string[])[] = [
  ['CAR', 'CART', 'CAT', 'DO', 'DOG'],
  ['TEA', 'TEN', 'TO', 'INN', 'IN'],
  ['SUN', 'SUNDAY', 'SET', 'SEA', 'SEAT'],
];
