import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadExplored, loadHistory, loadTheme, nextTheme, saveExplored, saveHistory, saveTheme } from '../../src/prefs';

function memory(): Pick<Storage, 'getItem' | 'setItem'> & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const blocked: Pick<Storage, 'getItem' | 'setItem'> = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

test('explored topics survive a save and load', () => {
  const store = memory();
  saveExplored(new Set(['bst', 'binary']), store);
  assert.deepEqual([...loadExplored(store)].sort(), ['binary', 'bst']);
});

test('malformed or foreign data loads as an empty or filtered set', () => {
  const store = memory();
  store.data.set('algoverse:explored', 'not json');
  assert.equal(loadExplored(store).size, 0);
  store.data.set('algoverse:explored', '{"a":1}');
  assert.equal(loadExplored(store).size, 0);
  store.data.set('algoverse:explored', '["bst", 3, null]');
  assert.deepEqual([...loadExplored(store)], ['bst']);
});

test('blocked storage never throws', () => {
  assert.equal(loadExplored(blocked).size, 0);
  assert.doesNotThrow(() => saveExplored(new Set(['x']), blocked));
  assert.equal(loadTheme(blocked), 'auto');
  assert.doesNotThrow(() => saveTheme('dark', blocked));
  assert.equal(loadExplored(null).size, 0);
});

test('theme cycles automatic, light, dark and back, and unknown values mean automatic', () => {
  assert.equal(nextTheme('auto'), 'light');
  assert.equal(nextTheme('light'), 'dark');
  assert.equal(nextTheme('dark'), 'auto');
  const store = memory();
  saveTheme('dark', store);
  assert.equal(loadTheme(store), 'dark');
  store.data.set('algoverse:theme', 'purple');
  assert.equal(loadTheme(store), 'auto');
});

test('quiz answers survive a save and load, and blocked storage gives an empty history', () => {
  const store = memory();
  const history = { bubble: { asked: 3, right: 2, recent: [true, false, true] } };
  saveHistory(history, store);
  assert.deepEqual(loadHistory(store), history);
  assert.deepEqual(loadHistory(blocked), {});
  saveHistory(history, blocked);
});
