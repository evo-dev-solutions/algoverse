// Accessibility audit with axe-core on one topic of each view, in light and dark, and with the quiz, the challenge,
// a learning path and the review list open. Any serious or critical violation fails the test, with the rule and the elements named.

import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import type { Browser, Page } from 'playwright';
import { launch, startServer } from './harness';

const require = createRequire(import.meta.url);
const AXE = require.resolve('axe-core/axe.min.js');

const { url, server } = await startServer();
const browser: Browser = await launch();
after(async () => {
  await browser.close();
  server.close();
});

interface Violation {
  id: string;
  impact: string | null;
  help: string;
  nodes: { target: string[] }[];
}

async function audit(page: Page, where: string): Promise<void> {
  await page.addScriptTag({ path: AXE });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: Document, opts: object) => Promise<{ violations: Violation[] }> } })
      .axe;
    const result = await axe.run(document, { resultTypes: ['violations'] });
    return result.violations;
  });
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  assert.deepEqual(
    bad.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`),
    [],
    where,
  );
}

const TOPICS = [
  'growth',
  'bubble',
  'binary',
  'stack',
  'trie',
  'dijkstra',
  'bellman',
  'activity',
  'huffman',
  'lcs',
  'queens',
  'kmp',
  'bloom',
  'pair',
];

for (const scheme of ['light', 'dark'] as const) {
  test(`no serious accessibility violations, ${scheme} theme`, async () => {
    const page = await browser.newPage({ colorScheme: scheme, viewport: { width: 1280, height: 900 } });
    await page.goto(url);
    await page.waitForSelector('body[data-ready="true"]', { state: 'attached' });
    if (await page.$('#onboard[open]')) {
      await audit(page, `${scheme}: welcome dialog`);
      await page.keyboard.press('Escape');
    }
    for (const id of TOPICS) {
      await page.click(`#topic-list [data-topic="${id}"]`);
      await page.locator('body').click({ position: { x: 5, y: 5 } });
      await page.keyboard.press('ArrowRight');
      await audit(page, `${scheme}: ${id}`);
    }
    await page.click('#topic-list [data-topic="binary"]');
    await page.click('#quiz-start');
    await page.click('#quiz-hint');
    await page.click('#ch-run');
    await page.waitForFunction(() => !document.getElementById('ch-status')?.textContent?.includes('…'));
    await page.click('#ch-show');
    await audit(page, `${scheme}: quiz, hint and challenge open`);
    await page.selectOption('#path', 'advanced');
    await audit(page, `${scheme}: advanced path`);
    await page.evaluate(() =>
      localStorage.setItem('algoverse:quiz', JSON.stringify({ heap: { asked: 2, right: 1, recent: [true, false] } })),
    );
    await page.reload();
    await page.waitForSelector('body[data-ready="true"]', { state: 'attached' });
    assert.equal(await page.isVisible('#review'), true);
    await audit(page, `${scheme}: review list`);
    await page.close();
  });
}
