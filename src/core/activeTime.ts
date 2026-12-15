/**
 * «Наше сообщество» — hours learned together. A minute is counted by `installActiveTime` (src/core/analytics.ts): the page is
 * visible and the learner did something in the last 90 seconds. GoatCounter can't sum them (it counts an event once per visitor
 * and session), so the minutes are also sent to our server — only their number, in batches: every `BATCH` minutes and when the
 * page is hidden. The server (assistant/src/community.ts) adds them to one counter per day — no device, no account, no page.
 * Not sent: what isn't sent yet waits on the device (`niflaot:active-min`), a batch at most `MAX` minutes.
 */
// `import.meta.env` is undefined under tsx (the checks import this through analytics.ts)
const ASSISTANT_URL: string = import.meta.env?.VITE_ASSISTANT_URL ?? '';

const KEY = 'niflaot:active-min';
const BATCH = 5;
/** the server takes at most 30 in one batch (MAX_BATCH in assistant/src/community.ts) */
const MAX = 30;
let sending = false;

const pending = () => {
  try {
    return Math.max(0, Math.min(MAX, Number(localStorage.getItem(KEY)) || 0));
  } catch {
    return 0;
  }
};
const store = (n: number) => {
  try {
    if (n > 0) localStorage.setItem(KEY, String(Math.min(MAX, n)));
    else localStorage.removeItem(KEY);
  } catch {}
};

/** send what is waiting; `leaving` — the page is being hidden: a request that outlives it */
export function sendMinutes(leaving = false) {
  const m = pending();
  if (!m || !ASSISTANT_URL || sending) return;
  sending = true;
  store(0);
  fetch(`${ASSISTANT_URL.replace(/\/$/, '')}/community/minutes`, {
    method: 'POST',
    // text/plain: a «simple» request, so it isn't held up by a preflight while the page closes
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ m }),
    keepalive: leaving,
  })
    .then((r) => {
      // a refused batch (limit, bad answer) is not retried; a server error — back to the queue
      if (r.status >= 500) store(pending() + m);
    })
    .catch(() => store(pending() + m))
    .finally(() => {
      sending = false;
    });
}

/** one more engaged minute */
export function addActiveMinute() {
  const n = pending() + 1;
  store(n);
  if (n >= BATCH) sendMinutes();
}

export function installMinuteSender() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sendMinutes(true);
  });
  addEventListener('pagehide', () => sendMinutes(true));
}
