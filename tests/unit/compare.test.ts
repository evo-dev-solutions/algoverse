import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareSorts } from '../../src/compare';
import { SORTS } from '../../src/sorting';
import { LINEAR_SORTS } from '../../src/sorting-linear';

test('compareSorts ranks every sort by its real step count on the same values', () => {
  const values = [9, 3, 7, 1, 8, 2, 6, 4, 5, 10, 12, 11];
  const all = { ...SORTS, ...LINEAR_SORTS };
  const rows = compareSorts(values, all);
  assert.deepEqual(rows.map((r) => r.id).sort(), Object.keys(all).sort());
  for (let i = 1; i < rows.length; i++) assert.ok((rows[i - 1]?.steps ?? 0) <= (rows[i]?.steps ?? 0));
  for (const r of rows) {
    const steps = all[r.id as keyof typeof all](values).steps;
    assert.equal(r.steps, steps.length - 1, r.id);
    assert.equal(r.comparisons, steps.at(-1)?.comparisons, r.id);
    const writes = steps.filter((st) => st.action === 'write').length;
    assert.equal(r.moves, (steps.at(-1)?.swaps ?? 0) + writes, r.id);
    if (r.id === 'merge' || r.id === 'counting') assert.ok(r.moves > 0, `${r.id} writes values`);
  }
  assert.deepEqual(values, [9, 3, 7, 1, 8, 2, 6, 4, 5, 10, 12, 11], 'the values are left as they were');
});

test('on sorted input, insertion sort beats quicksort, and the reverse on shuffled input', () => {
  const sorted = Array.from({ length: 20 }, (_, i) => i + 1);
  const rank = (vals: number[], id: string): number => compareSorts(vals, SORTS).findIndex((r) => r.id === id);
  assert.ok(rank(sorted, 'insertion') < rank(sorted, 'quick'));
  const shuffled = [14, 3, 19, 8, 1, 17, 11, 5, 20, 2, 9, 15, 6, 12, 18, 4, 10, 16, 7, 13];
  assert.ok(rank(shuffled, 'quick') < rank(shuffled, 'insertion'));
});
