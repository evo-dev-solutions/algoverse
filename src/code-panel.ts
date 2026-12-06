// The code card under the stage: the topic's listing with simple syntax colours, the line doing the current step
// lit, and a worked example. Topics without a listing yet hide the card.

import { t } from './i18n';
import { LISTINGS, lineFor, parseListing, show, stepKeys, tokenize, type Parsed } from './listings';

export type Lightable = { action: string; tag?: string; say?: { key: string } };

let current: { id: string; parsed: Parsed; rows: HTMLElement[] } | null = null;
let lit = -1;
let copyTimer: ReturnType<typeof setTimeout> | undefined;

const el = (id: string): HTMLElement => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`#${id} is missing`);
  return found;
};

/** One line of code as spans: keywords, numbers, strings, comments and calls each get a class. */
function lineNode(line: string, className: string): HTMLElement {
  const row = document.createElement('span');
  row.className = className;
  for (const tok of tokenize(line)) {
    if (tok.kind === 'plain') {
      row.append(tok.text);
    } else {
      const span = document.createElement('span');
      span.className = `t-${tok.kind}`;
      span.textContent = tok.text;
      row.append(span);
    }
  }
  return row;
}

/** Shows the listing of a topic, or hides the card when there is none. */
export function showListing(id: string): void {
  const card = el('code-card');
  const listing = LISTINGS[id];
  card.hidden = !listing;
  el('code-now').hidden = !listing;
  if (!listing) {
    current = null;
    return;
  }
  if (current?.id === id) {
    showNow(lit); // the same topic again (after a language change): refresh the strip's words
    return;
  }
  const parsed = parseListing(listing.source);
  const rows = parsed.lines.map((line) => lineNode(line, 'ln'));
  el('code-lines').replaceChildren(...rows);
  const call = `${listing.fn}(${listing.args.map(show).join(', ')});`;
  el('code-example').replaceChildren(lineNode(call, 'ex'), lineNode(`// → ${show(listing.expected)}`, 'ex'));
  el('code').scrollTop = 0;
  current = { id, parsed, rows };
  lit = -1;
  showNow(-1);
}

/** The strip under the caption: the lit line's number and its code without the comment; kept in place but hidden
 * when no line is lit, so the stage does not jump from step to step. */
function showNow(line: number): void {
  const strip = el('code-now');
  const code = current?.parsed.lines[line];
  strip.classList.toggle('idle', code === undefined);
  if (code === undefined) return;
  el('code-now-n').textContent = t('codeLine', { n: line + 1 });
  const at = code.indexOf(' // ');
  el('code-now-text').replaceChildren(lineNode((at < 0 ? code : code.slice(0, at)).trim(), 'now-line'));
}

/** Lights the line that does this step, and scrolls the code box (never the page) to keep it in view. */
export function lightStep(step: Lightable | undefined): void {
  if (!current) return;
  // Start steps light nothing, unless their caption names a line (the start of KMP's search phase, say).
  const shown = (step ? lineFor(current.parsed, stepKeys(step)) : null) ?? -1;
  if (shown === lit) return;
  current.rows[lit]?.classList.remove('now');
  lit = shown;
  const row = current.rows[lit];
  showNow(lit);
  if (!row) return;
  row.classList.add('now');
  const box = el('code');
  const top = row.offsetTop;
  const bottom = top + row.offsetHeight;
  if (top < box.scrollTop + 8 || bottom > box.scrollTop + box.clientHeight - 8) {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ top: top - box.clientHeight / 2 + row.offsetHeight / 2, behavior: smooth ? 'smooth' : 'auto' });
  }
}

/** Copies the listing as shown (markers removed); where the clipboard is refused, selects it for Ctrl+C. */
export async function copyListing(): Promise<void> {
  if (!current) return;
  const button = el('code-copy');
  const text = current.parsed.lines.join('\n') + '\n';
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = t('copied');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(el('code-lines'));
    const selection = getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    button.textContent = t('copySelect');
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => (button.textContent = t('copyCode')), 1800);
}
