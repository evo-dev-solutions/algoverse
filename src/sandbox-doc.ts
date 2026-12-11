// The document of the sandbox that runs a learner's own code for the coding challenges. The page loads it with
// srcdoc into an iframe with sandbox="allow-scripts" only, so it has an opaque origin: no access to the main page,
// its storage or its cookies. Its policy blocks every network request. The code runs in a worker, which is stopped if
// it does not answer within two seconds.
//
// Both functions below are turned into source text with toString(), so they must not use anything from outside
// their own body.

/** Runs inside the worker: define the learner's code, find the function by name, call it on a copy of each case. */
function workerMain(): void {
  onmessage = (e: MessageEvent): void => {
    const { code, fn, cases } = e.data as { code: string; fn: string; cases: unknown[][] };
    let f: unknown;
    try {
      f = new Function(`${code}\n;return typeof ${fn} === 'function' ? ${fn} : undefined;`)();
    } catch (err) {
      postMessage({ error: String(err) });
      return;
    }
    if (typeof f !== 'function') {
      postMessage({ missing: true });
      return;
    }
    const results: { ok: boolean; value?: unknown; error?: string }[] = [];
    for (const args of cases) {
      try {
        const value: unknown = (f as (...a: unknown[]) => unknown)(...structuredClone(args));
        results.push({ ok: true, value: JSON.parse(JSON.stringify(value === undefined ? null : value)) });
      } catch (err) {
        results.push({ ok: false, error: String(err) });
      }
    }
    postMessage({ results });
  };
}

/** Runs in the sandbox page: one fresh worker per run, stopped after two seconds. */
function sandboxMain(workerSource: string): void {
  const url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));
  addEventListener('message', (e: MessageEvent) => {
    const data = e.data as { id?: number; code?: unknown; fn?: unknown; cases?: unknown };
    const reply = (msg: object): void => parent.postMessage({ id: data.id, ...msg }, '*');
    let worker: Worker;
    try {
      worker = new Worker(url);
    } catch (err) {
      reply({ error: String(err) });
      return;
    }
    const timer = setTimeout(() => {
      worker.terminate();
      reply({ timeout: true });
    }, 2000);
    worker.onmessage = (m: MessageEvent): void => {
      clearTimeout(timer);
      worker.terminate();
      reply(m.data as object);
    };
    worker.onerror = (err: ErrorEvent): void => {
      clearTimeout(timer);
      worker.terminate();
      reply({ error: err.message || 'error' });
    };
    worker.postMessage({ code: String(data.code), fn: String(data.fn), cases: data.cases });
  });
  parent.postMessage({ ready: true }, '*');
}

const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:";
const WORKER_SOURCE = `(${workerMain.toString()})();`;

export const SANDBOX_DOC =
  `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}">` +
  `<script>(${sandboxMain.toString()})(${JSON.stringify(WORKER_SOURCE).replace(/</g, '\\u003c')});</` +
  'script>';
