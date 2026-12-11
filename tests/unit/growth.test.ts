import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GROWTH_SIZES, countLoops, growth } from '../../src/growth';
import { TRACE_STRINGS, format } from '../../src/trace-text';

test('the loop counts are n, n² and the number of halvings', () => {
  for (let n = 1; n <= 200; n++) {
    const c = countLoops(n);
    assert.equal(c.linear, n);
    assert.equal(c.quadratic, n * n);
    assert.equal(c.logarithmic, Math.floor(Math.log2(n)));
  }
});

test('doubling n doubles one loop, quadruples nested loops and adds one halving', () => {
  const { steps } = growth();
  const points = steps.at(-1)?.points ?? [];
  assert.deepEqual(
    points.map((p) => p.n),
    [...GROWTH_SIZES],
  );
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    assert.ok(a && b);
    assert.equal(b.linear, (a.linear ?? 0) * 2);
    assert.equal(b.quadratic, (a.quadratic ?? 0) * 4);
    assert.equal(b.logarithmic, (a.logarithmic ?? 0) + 1);
  }
  assert.equal(
    steps.at(-1)?.message,
    'n grew ×32, from 2 to 64: one loop did ×32 the work, the nested loops ×1024, the halving loop only +5 steps',
  );
});

test('each measure step adds exactly one count, and captions read in both languages', () => {
  const { steps } = growth();
  let filled = 0;
  for (const s of steps) {
    const now = s.points.flatMap((p) => [p.linear, p.quadratic, p.logarithmic]).filter((v) => v !== null).length;
    if (s.action === 'measure') assert.equal(now, filled + 1, s.message);
    filled = now;
    assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message);
    assert.doesNotMatch(format(TRACE_STRINGS.fr[s.say.key], s.say.vars), /\{\w+\}/);
  }
});
