import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRACE_STRINGS, caption, format } from '../../src/trace-text';
import { runDemo, type DemoKind } from '../../src/structure-demo';

const KINDS: DemoKind[] = ['stack', 'queue', 'list', 'hash', 'open', 'pq', 'bst'];
const VALUES = [42, 7, 93, 18, 64, 3, 77, 51, 29, 86];

test('English and French captions have the same keys and the same placeholders', () => {
  const placeholders = (s: string): string[] => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? '').sort();
  assert.deepEqual(Object.keys(TRACE_STRINGS.fr).sort(), Object.keys(TRACE_STRINGS.en).sort());
  for (const [key, en] of Object.entries(TRACE_STRINGS.en)) {
    const fr = TRACE_STRINGS.fr[key as keyof typeof TRACE_STRINGS.fr];
    assert.deepEqual(placeholders(fr), placeholders(en), `${key} uses the same values in both languages`);
  }
});

test('format fills every occurrence of a placeholder', () => {
  assert.equal(format('h({key}) = {key} mod {m}', { key: 20, m: 7 }), 'h(20) = 20 mod 7');
});

test('caption keeps the English message next to its key and values', () => {
  const c = caption('tr_st_push', { v: 5, i: 2 });
  assert.equal(c.message, 'Push 5: TOP moves to index 2');
  assert.deepEqual(c.say, { key: 'tr_st_push', vars: { v: 5, i: 2 } });
});

test('every structure demo step translates fully, with no placeholder left, in both languages', () => {
  for (const kind of KINDS) {
    const steps = runDemo(kind, VALUES, 64);
    assert.ok(steps.length > 3, `${kind} has a real script`);
    for (const s of steps) {
      assert.equal(format(TRACE_STRINGS.en[s.say.key], s.say.vars), s.message, `${kind}: English matches the message`);
      const fr = format(TRACE_STRINGS.fr[s.say.key], s.say.vars);
      assert.doesNotMatch(fr, /\{\w+\}/, `${kind}: "${fr}" has every value filled`);
      assert.doesNotMatch(s.message, /undefined|null/, `${kind}: "${s.message}" names real values`);
    }
  }
});
