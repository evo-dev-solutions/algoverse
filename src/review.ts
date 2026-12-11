// The practice loop: each topic keeps its last few quiz answers. A topic whose recent answers include a wrong
// one is listed for review; three right answers in a row clear it and mark it mastered. Pure functions, so the
// rules are tested without a page; the page stores the history in localStorage.

/** How many recent answers a topic keeps. */
export const KEEP = 5;
/** Right answers in a row that clear a topic. */
export const STREAK = 3;

/** One topic's history: every answer counted, and the latest ones, oldest first (true for right). */
export interface TopicHistory {
  asked: number;
  right: number;
  recent: boolean[];
}

export type History = Record<string, TopicHistory>;

export function recordAnswer(history: History, id: string, correct: boolean): History {
  const was = history[id] ?? { asked: 0, right: 0, recent: [] };
  return {
    ...history,
    [id]: {
      asked: was.asked + 1,
      right: was.right + (correct ? 1 : 0),
      recent: [...was.recent, correct].slice(-KEEP),
    },
  };
}

/** The right answers at the end of the recent list, in a row. */
export function streak(h: TopicHistory | undefined): number {
  if (!h) return 0;
  let n = 0;
  for (let i = h.recent.length - 1; i >= 0 && h.recent[i]; i--) n++;
  return n;
}

export const mastered = (h: TopicHistory | undefined): boolean => streak(h) >= STREAK;

/** A wrong answer among the recent ones, not yet followed by enough right ones. */
export const needsReview = (h: TopicHistory | undefined): boolean => h !== undefined && h.recent.includes(false) && !mastered(h);

/** The topics to review, most wrong answers among the recent ones first, then in the order given. */
export function toReview(history: History, order: readonly string[]): string[] {
  const wrong = (id: string): number => history[id]?.recent.filter((x) => !x).length ?? 0;
  return order.filter((id) => needsReview(history[id])).sort((a, b) => wrong(b) - wrong(a));
}

const isHistory = (x: unknown): x is TopicHistory => {
  if (typeof x !== 'object' || x === null) return false;
  const h = x as Record<string, unknown>;
  return (
    Number.isInteger(h['asked']) &&
    Number.isInteger(h['right']) &&
    Array.isArray(h['recent']) &&
    (h['recent'] as unknown[]).every((r) => typeof r === 'boolean')
  );
};

/** Reads a stored history, keeping only well-formed topics; anything else gives an empty history. */
export function parseHistory(raw: string | null): History {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return {};
    const out: History = {};
    for (const [id, h] of Object.entries(data)) {
      if (isHistory(h)) out[id] = { asked: h.asked, right: h.right, recent: h.recent.slice(-KEEP) };
    }
    return out;
  } catch {
    return {};
  }
}
