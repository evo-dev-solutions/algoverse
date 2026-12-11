import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BloomFilter, bloomDemo, HASHES } from '../../src/bloom';
import { mulberry32 } from '../../src/rng';

test('a Bloom filter never says no to a value it holds, and its yes is right whenever no other value shares the bits', () => {
  const rnd = mulberry32(5);
  for (let run = 0; run < 100; run++) {
    const f = new BloomFilter(8 + Math.floor(rnd() * 24));
    const added = new Set<number>();
    for (let k = 0; k < 8; k++) {
      const x = Math.floor(rnd() * 200);
      f.add(x);
      added.add(x);
    }
    for (const x of added) assert.equal(f.has(x), true, `${x} was added`);
    for (let x = 0; x < 200; x++) {
      if (added.has(x)) continue;
      // A no is always right; a yes for an absent value means its bits were all set by the values added.
      const expected = f.positions(x).every((p) => [...added].some((y) => f.positions(y).includes(p)));
      assert.equal(f.has(x), expected, `${x}`);
    }
  }
});

test('adding sets exactly the k hashed bits, and a no stops at the first bit still 0', () => {
  const f = new BloomFilter(16);
  f.add(12);
  assert.deepEqual(
    f.bits.flatMap((b, i) => (b ? [i] : [])),
    [...new Set(HASHES.map(([a, b]) => (a * 12 + b) % 16))].sort((x, y) => x - y),
  );
  const before = f.steps.length;
  assert.equal(f.has(5), false);
  const asked = f.steps.slice(before);
  assert.equal(asked.at(-1)?.say.key, 'tr_bl_no');
  assert.equal(asked.filter((s) => s.say.key === 'tr_bl_off').length, 1, 'stops at the first 0');
});

test('the demo shows a member, a sure no, and a false positive named with the values that caused it', () => {
  let ghosts = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const steps = bloomDemo(seed);
    const keys = steps.map((s) => s.say.key);
    assert.ok(keys.includes('tr_bl_member'), `seed ${seed}`);
    assert.ok(keys.includes('tr_bl_no'), `seed ${seed}`);
    const ghost = steps.find((s) => s.say.key === 'tr_bl_false');
    if (ghost) {
      ghosts++;
      assert.ok(!ghost.added.includes(ghost.value ?? -1), 'the false positive was never added');
      assert.match(String(ghost.say.vars['list']), /^\d+(, \d+)*$/);
    }
    assert.equal(steps.at(-1)?.added.length, 5);
  }
  assert.ok(ghosts >= 20, `a false positive in ${ghosts} of 30 demos`);
});
