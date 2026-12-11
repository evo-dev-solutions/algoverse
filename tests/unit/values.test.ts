import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRESETS, parseValues, presetValues } from '../../src/values';

test('parseValues takes 2 to 40 whole numbers from 0 to 99, separated by commas or spaces', () => {
  assert.deepEqual(parseValues('5, 3 ,8'), [5, 3, 8]);
  assert.deepEqual(parseValues('  12 7\n0;99 '), [12, 7, 0, 99]);
  assert.equal(parseValues('5'), null, 'one value is not enough');
  assert.equal(parseValues(Array.from({ length: 41 }, () => '1').join(',')), null, 'too many');
  assert.equal(parseValues('3, 100'), null, 'too large');
  assert.equal(parseValues('3, -1'), null, 'negative');
  assert.equal(parseValues('3, 2.5'), null, 'not whole');
  assert.equal(parseValues('3, x'), null);
});

test('presets have the shape their name says', () => {
  for (const shape of PRESETS) {
    const v = presetValues(shape, 20, 4);
    assert.equal(v.length, 20, shape);
    assert.ok(
      v.every((x) => Number.isInteger(x) && x >= 0 && x <= 99),
      shape,
    );
  }
  const up = presetValues('sorted', 20, 4);
  assert.deepEqual(
    up,
    [...up].sort((a, b) => a - b),
  );
  const down = presetValues('reversed', 20, 4);
  assert.deepEqual(down, [...up].reverse());
  const nearly = presetValues('nearly', 20, 4);
  assert.ok(nearly.filter((x, i) => x !== up[i]).length <= 4, 'two swaps away from sorted');
  assert.ok(new Set(presetValues('few', 20, 4)).size <= 4);
});
