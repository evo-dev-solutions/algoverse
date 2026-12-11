import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { launch, openPage, startServer } from './harness';

const { url, server } = await startServer();
const browser: Browser = await launch();
after(async () => {
  await browser.close();
  server.close();
});

/** Waits for the app to boot. The welcome dialog is closed with Escape, which also remembers the choice. */
async function ready(page: Page): Promise<void> {
  await page.waitForSelector('body[data-ready="true"]', { state: 'attached' });
  if (await page.$('#onboard[open]')) {
    await page.keyboard.press('Escape');
    await page.waitForSelector('#onboard[open]', { state: 'detached' });
  }
}

/** Picks a topic in the sidebar, the way a learner does. */
async function choose(page: Page, id: string): Promise<void> {
  await page.click(`#topic-list [data-topic="${id}"]`);
  await page.waitForFunction((want) => new URL(location.href).searchParams.get('alg') === want, id);
}

const stepText = async (page: Page): Promise<string> => (await page.textContent('#stepcount')) ?? '';
const counter = async (page: Page): Promise<[number, number]> => {
  const match = /(\d+)\D+(\d+)/.exec(await stepText(page));
  assert.ok(match, 'the step counter shows two numbers');
  return [Number(match[1]), Number(match[2])];
};

test('loads with a sorting view, no errors, and the welcome dialog on first visit', async () => {
  const { page, errors } = await openPage(browser, url);
  await page.waitForSelector('body[data-ready="true"]', { state: 'attached' });
  assert.equal((await page.$('#onboard[open]')) !== null, true, 'welcome dialog shows on first visit');
  await page.keyboard.press('Escape');
  assert.match(await stepText(page), /Step 1 of \d+/);
  assert.match((await page.textContent('#about-text')) ?? '', /Swap neighbours/);
  assert.match((await page.textContent('#topic-title')) ?? '', /Bubble sort/);
  assert.equal(await page.getAttribute('#topic-list [data-topic="bubble"]', 'aria-current'), 'page');
  assert.deepEqual(errors, []);
  await page.close();
});

test('play runs to the end and the explanation says the array is sorted', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.selectOption('#speed', 'fast');
  await page.click('#play');
  assert.equal(await page.getAttribute('#play', 'aria-pressed'), 'true');
  await page.waitForFunction(() => document.querySelector('#explain')?.textContent?.includes('in place'), null, {
    timeout: 20000,
  });
  const [n, total] = await counter(page);
  assert.equal(n, total, 'playback stops on the last step');
  assert.equal(await page.isDisabled('#forward'), true);
  assert.equal(await page.getAttribute('#play', 'aria-pressed'), 'false');
  assert.deepEqual(errors, []);
  await page.close();
});

test('back and forward move one recorded step at a time', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.click('#forward');
  assert.match(await stepText(page), /Step 2 of/);
  await page.click('#back');
  assert.match(await stepText(page), /Step 1 of/);
  assert.equal(await page.isDisabled('#back'), true);
  assert.deepEqual(errors, []);
  await page.close();
});

test('the timeline slider jumps straight to any step', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  const max = Number(await page.getAttribute('#scrub', 'max'));
  assert.ok(max > 4, 'the bubble sort trace has several steps');
  await page.$eval(
    '#scrub',
    (el, v) => {
      const input = el as HTMLInputElement;
      input.value = String(v);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    },
    3,
  );
  assert.match(await stepText(page), /Step 4 of/);
  assert.match((await page.getAttribute('#scrub', 'aria-valuetext')) ?? '', /Step 4 of/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('keyboard shortcuts step, jump and play', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  assert.match(await stepText(page), /Step 3 of/);
  await page.keyboard.press('ArrowLeft');
  assert.match(await stepText(page), /Step 2 of/);
  await page.keyboard.press('End');
  const [n, total] = await counter(page);
  assert.equal(n, total, 'End jumps to the last step');
  await page.keyboard.press('Home');
  assert.match(await stepText(page), /Step 1 of/);
  await page.keyboard.press('Space');
  assert.equal(await page.getAttribute('#play', 'aria-pressed'), 'true', 'Space starts playback');
  await page.keyboard.press('Space');
  assert.equal(await page.getAttribute('#play', 'aria-pressed'), 'false', 'Space pauses playback');
  await page.keyboard.press('/');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'search', '/ focuses the topic search');
  assert.deepEqual(errors, []);
  await page.close();
});

test('topic search filters the sidebar and Enter opens the first match', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.fill('#search', 'tree');
  const visible = await page.$$eval('#topic-list li:not([hidden]) .topic-btn', (els) =>
    els.map((el) => (el as HTMLElement).dataset['topic']),
  );
  assert.deepEqual(
    visible,
    ['bst', 'avl', 'uf', 'fenwick', 'segment', 'trie', 'kruskal', 'prim', 'huffman'],
    'the tree topics, spanning and code trees included',
  );
  await page.fill('#search', 'zzzz');
  assert.equal(await page.isVisible('#no-results'), true, 'an empty search says so');
  await page.fill('#search', 'dijkstra');
  await page.press('#search', 'Enter');
  await page.waitForFunction(() => new URL(location.href).searchParams.get('alg') === 'dijkstra');
  assert.match((await page.textContent('#topic-title')) ?? '', /Dijkstra/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('the compare card ranks every sort on the same values and races a rival step for step', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'bubble');
  assert.equal(await page.isVisible('#compare'), true);
  const rows = page.locator('#cmp-rows tr');
  assert.equal(await rows.count(), 12, 'nine comparison sorts and three linear ones');
  const steps = await page.$$eval('#cmp-rows td:nth-of-type(1)', (els) => els.map((el) => Number(el.textContent)));
  assert.deepEqual(
    steps,
    [...steps].sort((a, b) => a - b),
    'fewest steps first',
  );
  assert.match((await page.textContent('#cmp-rows tr[aria-current="true"] th')) ?? '', /Bubble sort \(this one\)/);
  // The rival follows the main step number.
  await page.selectOption('#rival', 'merge');
  assert.match((await page.textContent('#rival-status')) ?? '', /^Merge sort: step 0 of \d+/);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  assert.match((await page.textContent('#rival-status')) ?? '', /^Merge sort: step 2 of/);
  await page.keyboard.press('End');
  assert.match((await page.textContent('#rival-status')) ?? '', /^Merge sort finished in \d+ steps/);
  await choose(page, 'bfs');
  assert.equal(await page.isHidden('#compare'), true, 'only sorts have the card');
  assert.deepEqual(errors, []);
  await page.close();
});

test('the recursion quiz asks what a fresh call does, and memoisation changes the count of calls', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'recursion');
  await page.click('#quiz-start');
  const prompt = (await page.textContent('#quiz-prompt')) ?? '';
  const n = Number(prompt.match(/^fib\((\d)\) has just been called/)?.[1]);
  assert.ok(Number.isInteger(n), prompt);
  await page.click('.quiz-option >> nth=0');
  const right = (await page.textContent('.quiz-option[data-state="right"]')) ?? '';
  assert.match(right, n < 2 ? /base case/ : /Calls a smaller fib/);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^fib\(5\) = 5, after 15 call\(s\)/);
  await page.check('#memo');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^fib\(5\) = 5, after 9 call\(s\)/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('the Prim quiz asks what follows a node joining the tree, and Timsort gets the sort quiz', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'prim');
  await page.click('#quiz-start');
  const prompt = (await page.textContent('#quiz-prompt')) ?? '';
  assert.match(prompt, /^\w+ just joined the tree/, prompt);
  assert.equal(await page.locator('.quiz-option').count(), 2);
  await page.click('.quiz-option >> nth=0');
  assert.equal(await page.locator('.quiz-option[data-state="right"]').count(), 1);
  await choose(page, 'tim');
  await page.click('#quiz-start');
  assert.equal(await page.locator('.quiz-option').count(), 3, 'after a comparison: compare, swap or write');
  assert.deepEqual(errors, []);
  await page.close();
});

test('two pointers walk in from both ends to a pair adding up to the target, captioned with the sums', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.fill('#values-in', '1, 3, 4, 6, 8, 11');
  await page.locator('#values-in').press('Enter');
  await choose(page, 'pair');
  // The default target is the second smallest plus the second largest value: 3 + 8.
  assert.equal(await page.inputValue('#target'), '11');
  assert.equal(await page.locator('.sw-target').isVisible(), false, 'no target line, so no legend for one');
  await page.fill('#target', '10');
  await page.locator('#target').press('Enter');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ArrowRight');
  assert.match((await page.textContent('#explain')) ?? '', /^1 \+ 11 = 12, more than 10/);
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^4 \+ 6 = 10: this is the pair/);
  // The quiz asks which pointer moves, on the pair about to be looked at.
  await page.keyboard.press('Home');
  await page.click('#quiz-start');
  assert.match((await page.textContent('#quiz-prompt')) ?? '', /^Next pair: 1 and 11, looking for 10/);
  assert.equal(await page.locator('.quiz-option').count(), 3);
  await page.click('.quiz-option:has-text("Too big")');
  assert.match(
    (await page.locator('.quiz-option[data-state="right"]').textContent()) ?? '',
    /Too big: the right pointer moves left$/,
  );
  await choose(page, 'binary');
  assert.equal(await page.inputValue('#target'), '6', 'a value search goes back to the median');
  assert.equal(await page.locator('.sw-target').isVisible(), true);
  assert.deepEqual(errors, []);
  await page.close();
});

test('Kadane fills one cell per value, asks whether to extend or start again, and names the best run', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'kadane');
  await page.click('#quiz-start');
  const prompt = (await page.textContent('#quiz-prompt')) ?? '';
  const m = prompt.match(/^Next value: (-?\d+)\. The best run ending just before it sums to (-?\d+)\./);
  assert.ok(m, prompt);
  await page.click('.quiz-option >> nth=0');
  const right = (await page.textContent('.quiz-option[data-state="right"]')) ?? '';
  assert.match(right, Number(m[2]) > 0 ? /Extend that run/ : /Start again/);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^Largest sum: \d+, from -?\d/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('the Bloom filter sets three bits per value, and says a sure no or a maybe', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'bloom');
  assert.equal(await page.isHidden('#target-field'), true);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ArrowRight');
  assert.match((await page.textContent('#explain')) ?? '', /^Add \d+: hash 1 gives \(7·\d+ \+ 3\) mod 16 = \d+/);
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^5 values added, \d+ of 16 bits at 1/);
  assert.match((await page.textContent('#measures')) ?? '', /Values added\s*5/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('the sliding window keeps the values in order, takes its width from the field and asks about each slide', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.fill('#values-in', '4, 2, 7, 1, 8, 3');
  await page.locator('#values-in').press('Enter');
  await choose(page, 'window');
  assert.equal(await page.textContent('#target-label'), 'Window width');
  assert.equal(await page.inputValue('#target'), '3');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^The best 3 neighbours sum to 16: 7 \+ 1 \+ 8/);
  await page.fill('#target', '2');
  await page.locator('#target').press('Enter');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^The best 2 neighbours sum to 11: 8 \+ 3/);
  await page.click('#quiz-start');
  assert.match((await page.textContent('#quiz-prompt')) ?? '', /^The window slides: \d+ comes in, \d+ goes out/);
  await choose(page, 'pair');
  assert.equal(await page.textContent('#target-label'), 'Sum to find');
  await choose(page, 'linear');
  assert.equal(await page.textContent('#target-label'), 'Value to find');
  assert.deepEqual(errors, []);
  await page.close();
});

test('a wrong quiz answer puts the topic on the review list, which opens it on a fresh question', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  assert.equal(await page.isHidden('#review'), true, 'nothing to review on a first visit');
  await page.evaluate(() =>
    localStorage.setItem(
      'algoverse:quiz',
      JSON.stringify({
        bubble: { asked: 2, right: 1, recent: [true, false] },
        quick: { asked: 3, right: 3, recent: [true, true, true] },
      }),
    ),
  );
  await page.reload();
  await ready(page);
  assert.equal(await page.isVisible('#review'), true);
  const item = page.locator('#review-list button');
  assert.equal(await item.count(), 1, 'a mastered topic is not listed');
  assert.match((await item.textContent()) ?? '', /^Bubble sort, 1 wrong in 2 recent answer\(s\)$/);
  await choose(page, 'linear');
  await item.click();
  assert.match((await page.textContent('#topic-title')) ?? '', /Bubble sort/);
  assert.notEqual(((await page.textContent('#quiz-prompt')) ?? '').trim(), '', 'a question is asked at once');
  await page.click('.quiz-option >> nth=0');
  assert.match((await item.textContent()) ?? '', /in 3 recent answer\(s\)$/, 'the answer is counted');
  await choose(page, 'quick');
  assert.equal(await page.textContent('#quiz-score'), 'mastered');
  await page.reload();
  await ready(page);
  assert.match((await page.locator('#review-list button').textContent()) ?? '', /in 3 recent answer\(s\)$/, 'kept across visits');
  assert.deepEqual(errors, []);
  await page.close();
});

test('lower bound lands on the first of repeated values, and on the insertion point of a missing one', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.fill('#values-in', '1, 3, 3, 3, 8, 9');
  await page.locator('#values-in').press('Enter');
  await choose(page, 'lower');
  await page.fill('#target', '3');
  await page.locator('#target').press('Enter');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^The range is empty: position 1 holds the first 3/);
  await page.fill('#target', '5');
  await page.locator('#target').press('Enter');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /5 is not here/);
  assert.match((await page.textContent('#explain')) ?? '', /position 4, before 8/);
  await page.keyboard.press('Home');
  await page.click('#quiz-start');
  assert.match(
    (await page.textContent('#quiz-prompt')) ?? '',
    /^Next probe: position \d holds \d+\. Looking for the first value at least 5/,
  );
  assert.deepEqual(errors, []);
  await page.close();
});

test('typed values and preset shapes drive the sort, and bad input is refused with a message', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'insertion');
  await page.fill('#values-in', '9, 4 7  1');
  await page.press('#values-in', 'Enter');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  assert.equal(await page.inputValue('#values-in'), '9, 4, 7, 1', 'the field shows the values in use');
  assert.match((await page.textContent('#cmp-rows')) ?? '', /Insertion sort/);
  await page.fill('#values-in', '3, 200');
  await page.press('#values-in', 'Enter');
  assert.equal(await page.getAttribute('#values-in', 'aria-invalid'), 'true');
  assert.match((await page.textContent('#values-help')) ?? '', /^Not used/);
  // Sorted input: insertion sort only compares neighbours once each, so it ranks above quicksort.
  await page.click('[data-preset="sorted"]');
  const sorted = await page.inputValue('#values-in');
  const nums = sorted.split(', ').map(Number);
  assert.deepEqual(
    nums,
    [...nums].sort((a, b) => a - b),
  );
  const ranking = await page.$$eval('#cmp-rows th', (els) => els.map((el) => el.textContent ?? ''));
  assert.ok(
    ranking.findIndex((r) => r.startsWith('Insertion')) < ranking.findIndex((r) => r.startsWith('Quick')),
    ranking.join(' | '),
  );
  await choose(page, 'bfs');
  assert.equal(await page.isHidden('#values-block'), true, 'grids have no values to type');
  assert.deepEqual(errors, []);
  await page.close();
});

test('graph search shows the path cost once the goal is reached', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'dijkstra');
  await page.selectOption('#speed', 'fast');
  assert.match((await page.textContent('#about-text')) ?? '', /cheapest known cell/);
  assert.equal(await page.isHidden('#size-field'), true, 'graphs have no array size');
  await page.click('#play');
  await page.waitForFunction(
    () =>
      document.querySelector('#explain')?.textContent?.includes('goal is reached') ||
      document.querySelector('#explain')?.textContent?.includes('cannot be reached'),
    null,
    { timeout: 30000 },
  );
  assert.match((await page.textContent('#measures')) ?? '', /Path cost|Cells visited/);
  const measure = async (label: string): Promise<string> =>
    (await page.locator('#measures').textContent())?.match(new RegExp(`${label}\\s*(\\d+|none)`))?.[1] ?? '';
  const dijkstraCost = await measure('Path cost');
  const dijkstraVisits = await measure('Cells visited');
  // A* on the same grid: the same cost, and it says how many cells Dijkstra visited, which never beat it.
  await choose(page, 'astar');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.equal(await measure('Path cost'), dijkstraCost);
  assert.equal(await measure('Dijkstra visits'), dijkstraVisits);
  assert.ok(Number(await measure('Cells visited')) <= Number(dijkstraVisits));
  assert.deepEqual(errors, []);
  await page.close();
});

test('binary search reports the value it found or a miss', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'binary');
  await page.selectOption('#speed', 'fast');
  await page.click('#play');
  await page.waitForFunction(
    () => /found|not in the array|is here|n’est pas/.test(document.querySelector('#explain')?.textContent ?? ''),
    null,
    { timeout: 20000 },
  );
  assert.deepEqual(errors, []);
  await page.close();
});

test('the lesson panel shows costs and leads on to the next topic', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'merge');
  const cost = (await page.textContent('#cost')) ?? '';
  assert.match(cost, /O\(n log n\)/);
  assert.match(cost, /Stable/i);
  assert.match((await page.textContent('#next')) ?? '', /Quick sort/);
  await page.click('#next');
  await page.waitForFunction(() => new URL(location.href).searchParams.get('alg') === 'quick');
  assert.match((await page.textContent('#topic-title')) ?? '', /Quick sort/);
  assert.equal(await page.isVisible('#cost-note'), true, 'quick sort explains its pivot caveat');
  assert.deepEqual(errors, []);
  await page.close();
});

test('playing a topic to its end ticks it off and the progress is remembered', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  assert.match((await page.textContent('#progress-count')) ?? '', /^0 of 60/);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#progress-count')) ?? '', /^1 of 60/);
  assert.equal((await page.textContent('#topic-list [data-topic="bubble"] .tick'))?.trim(), '✓');
  assert.match((await page.getAttribute('#topic-list [data-topic="bubble"]', 'aria-label')) ?? '', /explored/);
  await page.reload();
  await ready(page);
  assert.match((await page.textContent('#progress-count')) ?? '', /^1 of 60/, 'progress survives a reload');
  assert.deepEqual(errors, []);
  await page.close();
});

test('the theme button cycles light, dark and automatic, and is remembered', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  const themeAttr = (): Promise<string | null> => page.getAttribute('html', 'data-theme');
  assert.equal(await themeAttr(), null);
  await page.click('#theme');
  assert.equal(await themeAttr(), 'light');
  await page.click('#theme');
  assert.equal(await themeAttr(), 'dark');
  assert.match((await page.getAttribute('#theme', 'aria-label')) ?? '', /dark/);
  await page.reload();
  await ready(page);
  assert.equal(await themeAttr(), 'dark', 'the theme survives a reload');
  await page.click('#theme');
  assert.equal(await themeAttr(), null);
  assert.deepEqual(errors, []);
  await page.close();
});

test('the quiz asks what follows a comparison, checks the answer against the trace and keeps score', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  assert.equal(await page.isVisible('#quiz'), true, 'sorting topics have a quiz');
  await page.click('#quiz-start');
  const options = await page.$$eval('.quiz-option', (els) => els.map((el) => el.textContent ?? ''));
  assert.ok(options.length >= 2, 'there is a real choice');
  const before = await counter(page);
  await page.keyboard.press('2');
  const after = await counter(page);
  assert.equal(after[0], before[0] + 1, 'answering plays the real next step');
  assert.match((await page.textContent('#quiz-feedback')) ?? '', /Right|Not this time/);
  assert.match((await page.textContent('#quiz-score')) ?? '', /of 1 right/);
  assert.equal(await page.isVisible('.quiz-option[data-state="right"]'), true, 'the right answer is shown');
  await page.click('#quiz-start');
  await page.click('.quiz-option >> nth=0');
  assert.match((await page.textContent('#quiz-score')) ?? '', /of 2 right/);
  await choose(page, 'stack');
  assert.equal(await page.isHidden('#quiz'), true, 'structures have no quiz yet');
  await choose(page, 'binary');
  assert.equal((await page.textContent('#quiz-score'))?.trim(), '', 'the score starts again for a new topic');
  assert.deepEqual(errors, []);
  await page.close();
});

test('graph and tree topics ask about the next decision, named in the question', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'bellman');
  assert.equal(await page.isVisible('#quiz'), true, 'Bellman-Ford has a quiz');
  assert.match((await page.textContent('#quiz-prompt')) ?? '', /next decision/);
  await page.click('#quiz-start');
  const prompt = (await page.textContent('#quiz-prompt')) ?? '';
  assert.match(prompt, /^Next edge: [A-G] → [A-G] \(-?\d\)/, 'the prompt names the edge');
  const options = await page.$$eval('.quiz-option', (els) => els.map((el) => el.textContent ?? ''));
  assert.equal(options.length, 3);
  for (const o of options) assert.doesNotMatch(o, /\{\w+\}/, 'choices have their values filled in');
  const before = await counter(page);
  await page.click('.quiz-option >> nth=0');
  const after = await counter(page);
  assert.equal(after[0], before[0] + 1, 'answering plays the real next step');
  assert.equal(await page.isVisible('.quiz-option[data-state="right"]'), true);
  // The caption now names the same edge as the question.
  const edge = prompt.match(/[A-G] → [A-G] \(-?\d\)/)?.[0] ?? '';
  assert.ok(((await page.textContent('#explain')) ?? '').startsWith(edge), 'the step shown is the edge asked about');
  // A hint can be asked before answering; it names the same edge, and it goes away with the next question.
  await page.click('#quiz-start');
  await page.click('#quiz-hint');
  assert.match((await page.textContent('#quiz-hint-text')) ?? '', /^Add -?\d+ to the cost by [A-G]/);
  assert.equal(await page.isHidden('#quiz-hint'), true, 'the hint button goes once used');
  await page.click('.quiz-option >> nth=0');
  await page.click('#quiz-start');
  assert.equal(await page.isHidden('#quiz-hint-text'), true);
  assert.equal(await page.isVisible('#quiz-hint'), true);
  await choose(page, 'kruskal');
  await page.click('#quiz-start');
  assert.match((await page.textContent('#quiz-prompt')) ?? '', /^Next edge: [A-G]–[A-G]/);
  await choose(page, 'avl');
  await page.click('#quiz-start');
  assert.match((await page.textContent('#quiz-prompt')) ?? '', /balance of -?\d/);
  assert.equal(await page.locator('.quiz-option').count(), 3);
  await choose(page, 'bst');
  await page.click('#quiz-start');
  assert.match((await page.textContent('#quiz-prompt')) ?? '', /^Compare \d+ with \d+/);
  assert.equal(await page.locator('.quiz-option').count(), 5);
  await choose(page, 'huffman');
  assert.equal(await page.isHidden('#quiz'), true, 'Huffman has no quiz yet');
  assert.deepEqual(errors, []);
  await page.close();
});

test('the growth chart counts real loops and has no data to renew', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'growth');
  assert.equal(await page.isHidden('#new'), true);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /nested loops ×1024/);
  await choose(page, 'bubble');
  assert.equal(await page.isVisible('#new'), true, 'other topics keep the button');
  assert.deepEqual(errors, []);
  await page.close();
});

test('a learning path lists its topics in order, counts its own progress and drives the next button', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.selectOption('#path', 'beginner');
  const ids = await page.$$eval('#topic-list .topic-btn', (els) => els.map((el) => (el as HTMLElement).dataset['topic'] ?? ''));
  assert.deepEqual(ids, [
    'growth',
    'linear',
    'binary',
    'bubble',
    'selection',
    'insertion',
    'stack',
    'queue',
    'list',
    'bfs',
    'dfs',
    'recursion',
    'fib',
  ]);
  assert.match((await page.textContent('#progress-count')) ?? '', /^0 of 13/);
  await choose(page, 'binary');
  assert.equal(await page.isVisible('#prereq'), true, 'binary search names what to study first');
  assert.match((await page.textContent('#prereq')) ?? '', /Linear search/);
  assert.match((await page.textContent('#next')) ?? '', /Bubble sort/, 'the next topic is the next in the path');
  await page.click('#prereq button');
  assert.equal((await page.textContent('#topic-title'))?.trim(), 'Linear search');
  assert.equal(await page.isHidden('#prereq'), true, 'linear search needs nothing first');
  await page.reload();
  await ready(page);
  assert.equal(await page.inputValue('#path'), 'beginner', 'the path is remembered');
  await page.selectOption('#path', '');
  assert.equal(await page.locator('#topic-list .topic-btn').count(), 60);
  assert.deepEqual(errors, []);
  await page.close();
});

test("a coding challenge runs the learner's code in a sandbox and checks it case by case", async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'binary');
  assert.equal(await page.isVisible('#challenge'), true, 'binary search has a challenge');
  await page.click('#ch-run');
  await page.waitForFunction(() => !document.getElementById('ch-status')?.textContent?.includes('…'));
  assert.match((await page.textContent('#ch-status')) ?? '', /^\d of 9 tests pass/, 'the starter does not pass');
  await page.click('#ch-show');
  const solution = (await page.textContent('#ch-solution code')) ?? '';
  await page.fill('#ch-code', solution);
  await page.click('#ch-run');
  await page.waitForFunction(() => !document.getElementById('ch-status')?.textContent?.includes('…'));
  assert.equal((await page.textContent('#ch-status'))?.trim(), 'All 9 tests pass. Well done!');
  // The sandbox has no storage, no page and no network, and stops code that never returns.
  await page.fill(
    '#ch-code',
    'function binarySearch() { let s = typeof localStorage; try { s += parent.document.title } catch (e) { s += " no-page" } try { const q = new XMLHttpRequest(); q.open("GET", "https://example.com", false); q.send(); s += " net" } catch (e) { s += " no-net" } return s; }',
  );
  await page.click('#ch-run');
  await page.waitForFunction(() => !document.getElementById('ch-status')?.textContent?.includes('…'));
  assert.match((await page.textContent('#ch-results li')) ?? '', /got "undefined no-page no-net"/);
  await page.fill('#ch-code', 'function binarySearch() { for (;;) {} }');
  await page.click('#ch-run');
  await page.waitForFunction(() => !document.getElementById('ch-status')?.textContent?.includes('…'), null, { timeout: 8000 });
  assert.match((await page.textContent('#ch-status')) ?? '', /Stopped after 2 seconds/);
  // The code is kept per topic, and Start again brings the starter back.
  await choose(page, 'stack');
  assert.match(await page.inputValue('#ch-code'), /function balanced\(s\)/);
  await choose(page, 'binary');
  assert.match(await page.inputValue('#ch-code'), /for \(;;\)/);
  await page.click('#ch-reset');
  assert.match(await page.inputValue('#ch-code'), /return -1;\n\}$/);
  await choose(page, 'quick');
  assert.equal(await page.isHidden('#challenge'), true, 'topics without a challenge hide the card');
  assert.deepEqual(errors, []);
  await page.close();
});

test('Huffman coding follows the typed text and ends on its bit count', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'huffman');
  assert.equal(await page.isVisible('#word-a'), true, 'one text field');
  assert.equal(await page.isHidden('#word-b'), true, 'no second field');
  await page.fill('#word-a', 'aaaa bbc!');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  assert.equal(await page.inputValue('#word-a'), 'AAAABBC');
  await page.keyboard.press('End');
  // C and B join first, then A: A = 1, B = 01, C = 00, so 4 + 4 + 2 bits, against 7 × 2 with equal-length codes.
  assert.equal(
    (await page.textContent('#explain'))?.trim(),
    'The text takes 10 bits instead of 14 with codes of equal length: frequent letters got short codes',
  );
  assert.deepEqual(errors, []);
  await page.close();
});

test('dynamic programming tables follow typed words and end on the rebuilt answer', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'lcs');
  assert.equal(await page.isVisible('#word-a'), true, 'the string tables take two words');
  assert.equal(await page.isHidden('#size-field'), true, 'no array size for a table');
  await page.fill('#word-a', 'abcbdab');
  await page.fill('#word-b', 'bd-caba');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  assert.equal(await page.inputValue('#word-b'), 'BDCABA', 'typed words keep letters only, in capitals');
  await page.keyboard.press('End');
  assert.equal((await page.textContent('#explain'))?.trim(), 'Longest common subsequence: BCBA, 4 letter(s)');
  assert.match((await page.textContent('#measures')) ?? '', /Answer\s*4/);
  // The table quiz names the next cell by its row and column letters, and the answer follows the rule.
  await page.click('#quiz-start');
  const prompt = (await page.textContent('#quiz-prompt')) ?? '';
  const [, r, k] = prompt.match(/^Next cell: row letter (\w), column letter (\w)\./) ?? [];
  assert.ok(r && k, `the prompt names both letters: ${prompt}`);
  await page.click('.quiz-option >> nth=0');
  const right = (await page.textContent('.quiz-option[data-state="right"]')) ?? '';
  assert.match(right, r === k ? /They match/ : /No match/, 'the right answer is the rule for these two letters');
  await choose(page, 'edit');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.equal((await page.textContent('#explain'))?.trim(), 'Edit distance 5: that many edits turn ABCBDAB into BDCABA');
  await choose(page, 'knapsack');
  assert.equal(await page.isHidden('#word-a'), true, 'the knapsack uses generated items');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^Best value \d+/);
  // Coin change: the end names the coins and compares with taking the largest coin first.
  await choose(page, 'coins');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match(
    (await page.textContent('#explain')) ?? '',
    /^Fewest coins for \d+: \d+ \((\d+ \+ )*\d+\)\. Largest coin first would use (\d+|–)|^No mix of these coins makes/,
  );
  // Fibonacci: one row, and the end compares the additions with the calls of plain recursion.
  await choose(page, 'fib');
  assert.equal(await page.isHidden('#word-a'), true, 'Fibonacci needs no words');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match((await page.textContent('#explain')) ?? '', /^F\(\d+\) = \d+ after \d+ additions\. Plain recursion.* \d+ calls/);
  // Floyd-Warshall: every pair at once, and an unreachable pair reads as ∞, never "Infinity".
  await choose(page, 'floyd');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.match(
    (await page.textContent('#explain')) ?? '',
    /^Every pair is final\. For example, the cheapest cost from A to \w is (-?\d+|∞)/,
  );
  assert.doesNotMatch((await page.textContent('#measures')) ?? '', /Infinity/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('N-Queens backs up on conflicts and the slider sets the board size', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'queens');
  assert.equal((await page.textContent('#size-label'))?.trim(), 'Board size');
  assert.equal((await page.textContent('#size-out'))?.trim(), '4 × 4');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.equal((await page.textContent('#explain'))?.trim(), 'All 4 queens are safe, found after 26 squares tried');
  assert.match((await page.textContent('#measures')) ?? '', /Steps back\s*[1-9]/, 'four queens needs to back up');
  await page.locator('#size').fill('8');
  assert.equal((await page.textContent('#size-out'))?.trim(), '8 × 8');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.equal((await page.textContent('#explain'))?.trim(), 'All 8 queens are safe, found after 876 squares tried');
  await choose(page, 'bubble');
  assert.equal((await page.textContent('#size-label'))?.trim(), 'Array size', 'the slider is the array size again');
  assert.deepEqual(errors, []);
  await page.close();
});

test('KMP takes a text and a pattern and reports its comparisons against the plain search', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await choose(page, 'kmp');
  assert.equal((await page.textContent('#word-a-label'))?.trim(), 'Text');
  assert.equal((await page.textContent('#word-b-label'))?.trim(), 'Pattern');
  await page.fill('#word-a', 'aaaaaaaaab');
  await page.fill('#word-b', 'aaab');
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('End');
  assert.equal(
    (await page.textContent('#explain'))?.trim(),
    '1 match(es) in 21 comparisons, table included. Restarting after every mismatch takes 28',
  );
  assert.match((await page.textContent('#measures')) ?? '', /Matches\s*1/);
  await choose(page, 'lcs');
  assert.equal((await page.textContent('#word-a-label'))?.trim(), 'First word', 'the fields are words again');
  assert.deepEqual(errors, []);
  await page.close();
});

test('graph topics on nodes and edges: Kruskal and Prim agree, and the topological order names every node', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  const end = async (id: string): Promise<string> => {
    await choose(page, id);
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('End');
    return (await page.textContent('#explain'))?.trim() ?? '';
  };
  const kruskal = await end('kruskal');
  assert.match(kruskal, /^Minimum spanning tree: 6 edges, total weight \d+$/);
  assert.equal(await page.isHidden('#size-field'), true);
  assert.equal(await end('prim'), kruskal, 'both find the same lightest total');
  assert.match(await end('topo'), /^Topological order: [A-G](, [A-G]){6}$/);
  await page.click('#new');
  assert.match(await end('kruskal'), /^Minimum spanning tree: 6 edges/, 'new data draws a new graph');
  // Cycle detection ends either on the loop it found, named node by node, or on every node finished.
  for (let i = 0; i < 4; i++) {
    const last = await end('cycle');
    assert.match(last, /Cycle: ([A-G] → )+[A-G]$|^All 7 nodes are finished/, last);
    await page.click('#new');
  }
  assert.deepEqual(errors, []);
  await page.close();
});

test('the code card lights the line doing each step, for functions and for classes', async () => {
  const { page, errors } = await openPage(browser, `${url}?alg=bubble`);
  await ready(page);
  assert.equal(await page.isVisible('#code-card'), true);
  assert.match((await page.textContent('#code-lines')) ?? '', /function bubbleSort\(a: number\[\]\): number\[\]/);
  assert.match((await page.textContent('#code-example')) ?? '', /bubbleSort\(\[5, 2, 9, 1\]\);\s*\/\/ → \[1, 2, 5, 9\]/);
  // The first step does nothing yet: no line is lit and the strip under the caption keeps its place, hidden.
  assert.equal(await page.$('#code-lines .ln.now'), null);
  assert.equal(await page.getAttribute('#code-now', 'class'), 'code-now idle');
  await page.click('#forward');
  assert.match((await page.textContent('#code-lines .ln.now')) ?? '', /if \(a\[j \+ 1\] < a\[j\]\)/);
  assert.match((await page.textContent('#code-now')) ?? '', /line 5[\s\S]*if \(a\[j \+ 1\] < a\[j\]\) \{/);
  // Step until a swap: the lit line follows.
  for (let i = 0; i < 40; i++) {
    if ((await page.textContent('#explain'))?.includes('swap')) break;
    await page.click('#forward');
  }
  assert.match((await page.textContent('#code-lines .ln.now')) ?? '', /\[a\[j\], a\[j \+ 1\]\] = \[a\[j \+ 1\], a\[j\]\];/);
  assert.equal(await page.$$eval('#code-lines .ln.now', (els) => els.length), 1, 'one line lit at a time');
  // KMP's search phase starts on its own line.
  await choose(page, 'kmp');
  assert.match((await page.textContent('#code-lines')) ?? '', /function kmp\(text: string, pattern: string\)/);
  await page.click('#forward');
  assert.match((await page.textContent('#code-lines .ln.now')) ?? '', /lps\[0\] is always 0/);
  // A structure shows a class, and its example is a series of calls on one object. Its first step already
  // hashes a key; the next one puts the key in its bucket.
  await choose(page, 'hash');
  assert.equal(await page.isVisible('#code-card'), true);
  assert.match((await page.textContent('#code-example')) ?? '', /const table = new ChainedHashTable\(4\);/);
  assert.match((await page.textContent('#code-lines .ln.now')) ?? '', /const chain = this\.buckets\[this\.index\(key\)\];/);
  await page.click('#forward');
  assert.match((await page.textContent('#code-lines .ln.now')) ?? '', /chain\.unshift\(key\);/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('switches to French and translates the controls and explanation', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.click('#lang');
  assert.equal(await page.getAttribute('html', 'lang'), 'fr');
  assert.match((await page.textContent('#s-controls')) ?? '', /Commandes/);
  assert.match(await stepText(page), /Étape 1 sur/);
  assert.match((await page.textContent('#topic-title')) ?? '', /Tri à bulles/);
  assert.match((await page.textContent('#progress-count')) ?? '', /explorés/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('on a phone the topics open in a drawer that closes after a choice', async () => {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await ready(page);
  assert.equal(await page.isVisible('#menu'), true, 'the Topics button shows on a narrow screen');
  assert.equal(await page.isVisible('#topic-list [data-topic="stack"]'), false, 'the drawer starts closed');
  await page.click('#menu');
  assert.equal(await page.getAttribute('#menu', 'aria-expanded'), 'true');
  await page.click('#topic-list [data-topic="stack"]');
  await page.waitForFunction(() => !document.body.classList.contains('nav-open'));
  assert.equal(await page.getAttribute('#menu', 'aria-expanded'), 'false');
  assert.match((await page.textContent('#topic-title')) ?? '', /Stack/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 0, `no horizontal scroll (overflow ${overflow}px)`);
  // The longest code listings wrap inside their box rather than widening the page.
  for (const id of ['edit', 'dijkstra', 'open']) {
    await page.goto(`${url}?alg=${id}`);
    await ready(page);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(wide <= 0, `no horizontal scroll on ${id} (overflow ${wide}px)`);
  }
  // The smallest common phone, with a wide fallback font as some systems have: still no sideways scroll.
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: '* { font-family: "DejaVu Serif", Georgia, serif !important; }' });
  await page.click('#lang');
  const narrowest = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(narrowest <= 0, `no horizontal scroll at 320px with wide fonts (overflow ${narrowest}px)`);
  assert.deepEqual(errors, []);
  await page.close();
});

test('never requests anything from the network', async () => {
  const { page } = await openPage(browser, url);
  await ready(page);
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(url)) external.push(r.url());
  });
  await choose(page, 'quick');
  await page.click('#play');
  await page.waitForTimeout(400);
  assert.deepEqual(external, []);
  await page.close();
});

test('every topic plays to its final step without errors', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.selectOption('#speed', 'fast');
  const ids = await page.$$eval('#topic-list .topic-btn', (els) => els.map((el) => (el as HTMLElement).dataset['topic'] ?? ''));
  assert.equal(ids.length, 60);
  for (const id of ids) {
    await choose(page, id);
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await page.keyboard.press('End');
    const [n, total] = await counter(page);
    assert.equal(n, total, `${id} reaches its last step`);
    assert.ok((await page.textContent('#explain'))?.trim().length, `${id} explains its last step`);
  }
  assert.match((await page.textContent('#progress-count')) ?? '', /^60 of 60/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('sorts, searches and structures also finish when played', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.selectOption('#speed', 'fast');
  for (const id of ['counting', 'radix', 'bucket', 'jump', 'ternary', 'stack', 'hash', 'open', 'bst']) {
    await choose(page, id);
    await page.click('#play');
    await page.waitForFunction(() => document.querySelector('#forward')?.hasAttribute('disabled') === true, null, {
      timeout: 20000,
    });
    const [n, total] = await counter(page);
    assert.equal(n, total, `${id} stops on its last step`);
  }
  assert.deepEqual(errors, []);
  await page.close();
});
