import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SegmentTree, segmentDemo } from '../../src/segment-tree';
import { mulberry32 } from '../../src/rng';

test('range minimum matches a direct scan while values change, visiting O(log n) nodes', () => {
  const rnd = mulberry32(8);
  for (let run = 0; run < 40; run++) {
    const n = 1 + Math.floor(rnd() * 32);
    const values = Array.from({ length: n }, () => Math.floor(rnd() * 100));
    const st = new SegmentTree(values);
    for (let k = 0; k < 30; k++) {
      const l = 1 + Math.floor(rnd() * n);
      const r = l + Math.floor(rnd() * (n - l + 1));
      if (rnd() < 0.4) {
        const v = Math.floor(rnd() * 100);
        st.set(l, v);
        values[l - 1] = v;
      } else {
        const before = st.steps.length;
        assert.equal(st.min(l, r), Math.min(...values.slice(l - 1, r)), `min ${l}..${r}, n = ${n}`);
        const visited = st.steps.length - before - 1;
        assert.ok(visited <= 4 * Math.ceil(Math.log2(n) + 1), `${visited} nodes visited for n = ${n}`);
      }
    }
  }
});

test('the demo change lowers the minimum of the range it asks about twice', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const answers = segmentDemo(seed).steps.filter((s) => s.action === 'answer');
    assert.equal(answers.length, 3);
    assert.equal(answers[1]?.say.vars['v'], 0, 'position 5 is set to 0, inside 2..7');
  }
});
