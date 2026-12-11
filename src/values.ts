// The values learners type or pick for the array topics: parsing a typed list, and preset shapes that show an
// algorithm's best and worst cases.
import { mulberry32, randomArray } from './rng';

export const MIN_VALUES = 2;
export const MAX_VALUES = 40;
export const MAX_VALUE = 99;

/** Whole numbers from 0 to 99 separated by commas or spaces, 2 to 40 of them; null when the text is not that. */
export function parseValues(text: string): number[] | null {
  const parts = text
    .split(/[\s,;]+/)
    .map((p) => p.trim())
    .filter((p) => p !== '');
  if (parts.length < MIN_VALUES || parts.length > MAX_VALUES) return null;
  const out: number[] = [];
  for (const p of parts) {
    if (!/^\d{1,2}$/.test(p)) return null;
    out.push(Number(p));
  }
  return out;
}

export const PRESETS = ['random', 'sorted', 'reversed', 'nearly', 'few'] as const;
export type Preset = (typeof PRESETS)[number];

/** n values in a given shape, reproducible from the seed. */
export function presetValues(shape: Preset, n: number, seed: number): number[] {
  const base = randomArray(n, seed);
  const up = [...base].sort((a, b) => a - b);
  if (shape === 'sorted') return up;
  if (shape === 'reversed') return up.reverse();
  if (shape === 'nearly') {
    // Sorted, then two neighbouring pairs swapped: what insertion sort handles in almost one pass.
    const rnd = mulberry32(seed * 31 + 7);
    const out = [...up];
    for (let k = 0; k < 2 && n > 1; k++) {
      const i = Math.floor(rnd() * (n - 1));
      [out[i], out[i + 1]] = [out[i + 1] ?? 0, out[i] ?? 0];
    }
    return out;
  }
  if (shape === 'few') {
    const rnd = mulberry32(seed * 53 + 11);
    return Array.from({ length: n }, () => [15, 40, 65, 90][Math.floor(rnd() * 4)] ?? 15);
  }
  return base;
}
