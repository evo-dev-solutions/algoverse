import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRIE_SETS, Trie } from '../../src/trie';
import { mulberry32 } from '../../src/rng';

test('the trie agrees with a set of words on has, startsWith and the word list', () => {
  const rnd = mulberry32(3);
  const word = (): string => Array.from({ length: Math.floor(rnd() * 5) }, () => 'ABC'[Math.floor(rnd() * 3)]).join('');
  for (let run = 0; run < 60; run++) {
    const trie = new Trie();
    const model = new Set<string>();
    for (let k = 0; k < 20; k++) {
      const w = word();
      assert.equal(trie.insert(w), !model.has(w));
      model.add(w);
    }
    for (let k = 0; k < 30; k++) {
      const q = word();
      assert.equal(trie.has(q), model.has(q), `has ${q}`);
      assert.equal(
        trie.startsWith(q),
        [...model].some((w) => w.startsWith(q)),
        `startsWith ${q}`,
      );
    }
    assert.deepEqual(trie.words(), [...model].sort());
  }
});

test('shared prefixes share nodes: one node per distinct prefix', () => {
  const trie = new Trie();
  for (const w of TRIE_SETS[0] ?? []) trie.insert(w);
  const prefixes = new Set((TRIE_SETS[0] ?? []).flatMap((w) => [...w].map((_, i) => w.slice(0, i + 1))));
  assert.equal(trie.size, prefixes.size + 1, 'nodes = distinct prefixes + the root');
});

test('a prefix of a word is not a word until it is inserted', () => {
  const trie = new Trie();
  trie.insert('CART');
  assert.equal(trie.has('CAR'), false);
  assert.equal(trie.startsWith('CAR'), true);
  trie.insert('CAR');
  assert.equal(trie.has('CAR'), true);
  const steps = trie.trace();
  assert.ok(steps.some((s) => s.say.key === 'tr_t_only_prefix'));
  // Inserting CAR after CART walks existing nodes and only marks the last one.
  const car = steps.slice(steps.findLastIndex((s) => s.say.key === 'tr_t_only_prefix'));
  assert.equal(car.filter((s) => s.action === 'add').length, 0);
  assert.ok(car.some((s) => s.action === 'mark'));
});

test('every step has a caption and a path that exists in its snapshot', () => {
  const trie = new Trie();
  for (const w of TRIE_SETS[2] ?? []) trie.insert(w);
  trie.has('SEA');
  trie.has('SU');
  trie.startsWith('SE');
  trie.has('MOON');
  for (const st of trie.trace()) {
    assert.ok(st.message.length > 0);
    if (st.path === null) continue;
    let n = st.root;
    for (const c of st.path) {
      const next = n.kids.find((k) => k.ch === c);
      assert.ok(next, `${st.path} is in the snapshot of "${st.message}"`);
      n = next;
    }
  }
});
