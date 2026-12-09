import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, TOPICS, nextTopic, searchTopics, topic } from '../../src/catalog';
import { DICTS } from '../../src/strings';
import { SEARCHES, SORTS } from '../../src/sorting';
import { LINEAR_SORTS } from '../../src/sorting-linear';
import { ADVANCED_SEARCHES } from '../../src/search-advanced';
import { GRAPHS } from '../../src/graphs';
import { DP_IDS } from '../../src/dp';
import { NETWORK_ALGOS } from '../../src/network';
import { GREEDY_ALGOS } from '../../src/greedy';

const STRUCTURES = ['stack', 'queue', 'list', 'hash', 'pq', 'open', 'bst', 'avl', 'trie'];

test('the catalog lists exactly the implemented algorithms and structures, each once', () => {
  const implemented = new Map<string, string>();
  for (const id of Object.keys({ ...SORTS, ...LINEAR_SORTS })) implemented.set(id, 'sort');
  for (const id of Object.keys({ ...SEARCHES, ...ADVANCED_SEARCHES })) implemented.set(id, 'search');
  for (const id of Object.keys(GRAPHS)) implemented.set(id, 'graph');
  for (const id of STRUCTURES) implemented.set(id, 'structure');
  for (const id of DP_IDS) implemented.set(id, 'dp');
  implemented.set('queens', 'backtrack');
  implemented.set('kmp', 'string');
  for (const id of Object.keys(GREEDY_ALGOS)) implemented.set(id, 'greedy');
  implemented.set('huffman', 'greedy');
  implemented.set('growth', 'basics');
  for (const id of Object.keys(NETWORK_ALGOS)) implemented.set(id, 'graph');
  const ids = TOPICS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'no duplicate ids');
  assert.deepEqual([...ids].sort(), [...implemented.keys()].sort());
  for (const t of TOPICS) assert.equal(t.category, implemented.get(t.id), `${t.id} category`);
});

test('every topic has a name, description and advice in both languages', () => {
  for (const t of TOPICS) {
    for (const lang of ['en', 'fr'] as const) {
      for (const key of [`alg_${t.id}`, `d_${t.id}`, `use_${t.id}`, `avoid_${t.id}`]) {
        assert.ok(DICTS[lang][key], `${lang} ${key}`);
      }
      if (t.note) assert.ok(DICTS[lang][t.note], `${lang} ${t.note}`);
      for (const [label] of t.cost) {
        if (label.startsWith('cx_')) assert.ok(DICTS[lang][label], `${lang} ${label}`);
      }
    }
  }
});

test('categories and levels have translations', () => {
  for (const lang of ['en', 'fr'] as const) {
    for (const c of CATEGORIES) assert.ok(DICTS[lang][`g_${c}`], `${lang} g_${c}`);
    for (const l of [1, 2, 3]) assert.ok(DICTS[lang][`lvl${l}`], `${lang} lvl${l}`);
  }
});

test('topics are grouped by category in learning order, with sorts declaring stability', () => {
  const order = TOPICS.map((t) => CATEGORIES.indexOf(t.category));
  assert.deepEqual(
    order,
    [...order].sort((a, b) => a - b),
    'categories appear in CATEGORIES order',
  );
  for (const t of TOPICS) {
    if (t.category === 'sort') assert.equal(typeof t.stable, 'boolean', `${t.id} stable`);
    assert.ok(t.cost.length > 0, `${t.id} has costs`);
  }
});

test('nextTopic walks the learning order and ends after the last topic', () => {
  assert.equal(nextTopic('linear')?.id, 'binary');
  assert.equal(nextTopic(TOPICS.at(-1)?.id ?? ''), undefined);
  assert.equal(nextTopic('nope'), undefined);
  assert.equal(topic('bst')?.category, 'structure');
});

test('topic search matches every word, ignoring case and accents', () => {
  const text = (t: { id: string }): string => `${DICTS.fr[`alg_${t.id}`]} ${DICTS.fr[`d_${t.id}`]}`;
  const hits = searchTopics('RECHERCHE dichotomique', text).map((t) => t.id);
  assert.ok(hits.includes('binary'));
  assert.ok(searchTopics('arbre', text).some((t) => t.id === 'bst'));
  assert.ok(searchTopics('donnees', (t) => DICTS.fr[`d_${t.id}`] ?? '').length > 0, 'accents are folded');
  assert.equal(searchTopics('', text).length, TOPICS.length);
  assert.equal(searchTopics('zzzz', text).length, 0);
});
