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

const stepText = async (page: Page): Promise<string> => (await page.textContent('#measures')) ?? '';

test('loads with a sorting view, no errors, and the welcome dialog on first visit', async () => {
  const { page, errors } = await openPage(browser, url);
  await page.waitForSelector('body[data-ready="true"]', { state: 'attached' });
  assert.equal((await page.$('#onboard[open]')) !== null, true, 'welcome dialog shows on first visit');
  await page.keyboard.press('Escape');
  assert.match(await stepText(page), /Step 1 of \d+/);
  assert.match((await page.textContent('#about-text')) ?? '', /Swap neighbours/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('play runs to the end and the explanation says the array is sorted', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.selectOption('#speed', 'fast');
  await page.click('#play');
  await page.waitForFunction(() => document.querySelector('#explain')?.textContent?.includes('in place'), null, {
    timeout: 20000,
  });
  const text = await stepText(page);
  const match = /Step (\d+) of (\d+)/.exec(text);
  assert.ok(match);
  assert.equal(match[1], match[2], 'playback stops on the last step');
  assert.equal(await page.isDisabled('#forward'), true);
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

test('graph search shows the path cost once the goal is reached', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.selectOption('#algo', 'dijkstra');
  await page.selectOption('#speed', 'fast');
  assert.match((await page.textContent('#about-text')) ?? '', /cheapest known cell/);
  await page.click('#reset');
  await page.click('#play');
  await page.waitForFunction(
    () =>
      document.querySelector('#explain')?.textContent?.includes('goal is reached') ||
      document.querySelector('#explain')?.textContent?.includes('cannot be reached'),
    null,
    {
      timeout: 30000,
    },
  );
  const measures = await stepText(page);
  assert.match(measures, /Path cost|Coût|Cells visited/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('binary search reports the value it found or a miss', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.selectOption('#algo', 'binary');
  await page.selectOption('#speed', 'fast');
  await page.click('#play');
  await page.waitForFunction(
    () => /found|not in the array|is here|n’est pas/.test(document.querySelector('#explain')?.textContent ?? ''),
    null,
    {
      timeout: 20000,
    },
  );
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
  await page.selectOption('#algo', 'quick');
  await page.click('#play');
  await page.waitForTimeout(400);
  assert.deepEqual(external, []);
  await page.close();
});

test('new sorts, searches and data structures play to their final step without errors', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.selectOption('#speed', 'fast');
  const cases: Array<[string, RegExp]> = [
    ['counting', /in place/],
    ['radix', /in place/],
    ['bucket', /in place/],
    ['jump', /is here|not in the array/],
    ['interpolation', /is here|not in the array/],
    ['exponential', /is here|not in the array/],
    ['ternary', /is here|not in the array/],
  ];
  const structures: Array<[string, RegExp]> = [
    ['stack', /Pop|Push|Peek/],
    ['queue', /Enqueue|Dequeue|Overflow/],
    ['list', /Insert|Unlink|Found|not in the list/],
    ['hash', /bucket|rehashed|Done/],
    ['pq', /Insert|Extract|Peek/],
    ['open', /slot|tombstone/],
    ['bst', /Visit|root|Compare/],
  ];
  for (const [algo, done] of cases) {
    await page.selectOption('#algo', algo);
    await page.click('#play');
    await page.waitForFunction((re) => new RegExp(re).test(document.querySelector('#explain')?.textContent ?? ''), done.source, {
      timeout: 20000,
    });
    const match = /Step (\d+) of (\d+)/.exec(await stepText(page));
    assert.ok(match, `${algo} shows its step counter`);
    assert.equal(match[1], match[2], `${algo} stops on its last step`);
  }
  for (const [algo] of structures) {
    await page.selectOption('#algo', algo);
    await page.click('#play');
    await page.waitForFunction(() => document.querySelector('#forward')?.hasAttribute('disabled') === true, null, {
      timeout: 20000,
    });
    const match = /Step (\d+) of (\d+)/.exec(await stepText(page));
    assert.ok(match, `${algo} shows its step counter`);
    assert.equal(match[1], match[2], `${algo} stops on its last step`);
    assert.ok((await page.textContent('#explain'))?.length, `${algo} explains its last step`);
  }
  assert.deepEqual(errors, []);
  await page.close();
});
