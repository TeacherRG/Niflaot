/**
 * «Слушать» end to end, without the internet (02.12.2026): the real worker (`wrangler dev`, assistant/) against a
 * stand-in for Gemini and the site. Checks what broke before: the daily limit per model (the next model records, a
 * spent model is not asked again), the per-minute limit (wait, not «tomorrow»), WAV and raw PCM answers, a broken take
 * recorded again, a stored part served without Gemini, no recording without the site's Origin, «quota» with Retry-After
 * readable by the page.
 *
 *   npx tsx scripts/check-tts.ts
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { partHash } from '../src/core/speech';

const MOCK = 8791, WORKER = 8788, ORIGIN = 'http://test.local';
type Reply = 'wav' | 'pcm' | 'holes' | 'day' | 'minute' | '404';
/** what each model answers next (a queue per model); an empty queue — a clean WAV */
const plan: Record<string, Reply[]> = {};
const calls: string[] = [];

function samples(n: number, holes = false): Int16Array {
  const a = new Int16Array(n);
  let x = 7;
  for (let i = 0; i < n; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    a[i] = (x & 1 ? 1 : -1) * (500 + (x % 3000));
  }
  // 30 holes of exact silence (100 ms) in the middle of the speech — like Gemini's broken takes
  if (holes) for (let k = 1; k <= 30; k++) a.fill(0, k * 2400 * 2, k * 2400 * 2 + 2400);
  return a;
}
function wavFile(pcm: Int16Array, rate = 24000): Buffer {
  const b = Buffer.alloc(44 + pcm.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + pcm.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36);
  b.writeUInt32LE(pcm.length * 2, 40); Buffer.from(pcm.buffer).copy(b, 44);
  return b;
}
const limit = (id: string, retry: string) =>
  JSON.stringify({ error: { code: 429, status: 'RESOURCE_EXHAUSTED', details: [{ violations: [{ quotaId: id, quotaValue: '100' }] }, { retryDelay: retry }] } });

const TEXTS: Record<string, string> = {};
const parts = ['Шалом. Первая часть.', 'Вторая часть.', 'Третья часть.', 'Четвёртая часть.', 'Пятая часть.', 'Шестая часть.', 'Седьмая часть.', 'Восьмая часть.'];
const site = { parts: [] as { h: string; text: string; label: string }[] };
/** texts sent to the model that are not the text of a part (an instruction, a prefix) */
const spoken: string[] = [];

const mock = createServer((req, res) => {
  const url = req.url ?? '';
  if (url === '/tts/ru/test-lesson.json') return res.end(JSON.stringify(site));
  const m = url.match(/^\/v1beta\/models\/([^:]+):generateContent$/);
  if (!m) return (res.statusCode = 404), res.end();
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const model = decodeURIComponent(m[1]);
    calls.push(model);
    // only the part's text goes to the model — an instruction before it was read aloud (02.12.2026); not thrown here:
    // an exception in the fake server would stop it, and the worker would wait for an answer for ever
    const sent: string = JSON.parse(body).contents[0].parts[0].text;
    if (!site.parts.some((x) => x.text.includes(sent))) spoken.push(sent);
    const r = plan[model]?.shift() ?? 'wav';
    if (r === 'day') return (res.statusCode = 429), res.end(limit('GenerateRequestsPerDayPerProjectPerModel', '3600s'));
    if (r === 'minute') return (res.statusCode = 429), res.end(limit('GenerateRequestsPerMinutePerProjectPerModel', '1s'));
    if (r === '404') return (res.statusCode = 404), res.end('{}');
    const pcm = samples(24000 * 3, r === 'holes');
    const data = r === 'pcm' ? Buffer.from(pcm.buffer).toString('base64') : wavFile(pcm).toString('base64');
    const mimeType = r === 'pcm' ? 'audio/L16;codec=pcm;rate=24000' : 'audio/wav';
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ inlineData: { mimeType, data } }] } }] }));
  });
});

let failed = 0;
const ok = (cond: boolean, what: string) => {
  console.log(`${cond ? '✓' : '✗'} ${what}`);
  if (!cond) failed++;
};

async function get(i: number, origin = true) {
  const h = site.parts[i].h;
  calls.length = 0;
  const r = await fetch(`http://127.0.0.1:${WORKER}/tts/ru/test-lesson/${h}.wav`, { headers: origin ? { Origin: ORIGIN } : {} });
  const body = Buffer.from(await r.arrayBuffer());
  return { r, body, calls: [...calls] };
}

async function main() {
  for (const t of parts) site.parts.push({ h: await partHash('ru', t), text: t, label: t });
  await new Promise<void>((res) => mock.listen(MOCK, '127.0.0.1', res));
  const state = mkdtempSync(join(tmpdir(), 'tts-'));
  const w = spawn(
    'npx',
    ['wrangler', 'dev', '--port', String(WORKER), '--ip', '127.0.0.1', '--persist-to', state, '--var', `SITE_URL:http://127.0.0.1:${MOCK}`,
      '--var', `GEMINI_BASE:http://127.0.0.1:${MOCK}`, '--var', `ALLOWED_ORIGINS:${ORIGIN}`, '--var', 'GEMINI_API_KEY:test', '--var', 'TTS_MODEL:gemini-3.8-flash-tts'],
    { cwd: 'assistant', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let log = '';
  w.stdout.on('data', (d) => (log += d));
  w.stderr.on('data', (d) => (log += d));
  try {
    for (let i = 0; i < 120; i++) {
      if (await fetch(`http://127.0.0.1:${WORKER}/tts/ru/x/0000000000000000.wav`).then(() => true, () => false)) break;
      await new Promise((r) => setTimeout(r, 1000));
    }

    let x = await get(0, false);
    ok(x.r.status === 429 && x.calls.length === 0, 'no recording without the site’s Origin');

    x = await get(0);
    ok(x.r.status === 200 && x.body.subarray(0, 4).toString() === 'RIFF' && x.calls.join() === 'gemini-3.8-flash-tts', 'WAV answer of 3.8: one request, a WAV file');
    ok(x.body.readUInt32LE(24) === 24000 && x.body.length === 44 + 24000 * 3 * 2, 'the WAV header of Gemini is not read as sound');

    x = await get(0);
    ok(x.r.status === 200 && x.calls.length === 0, 'a stored part — without Gemini');

    plan['gemini-3.8-flash-tts'] = ['minute'];
    x = await get(1);
    ok(x.r.status === 200 && x.calls.join() === 'gemini-3.8-flash-tts,gemini-3.8-flash-tts', 'per-minute limit: waits and records (not «tomorrow»)');

    plan['gemini-3.8-flash-tts'] = ['holes'];
    x = await get(2);
    ok(x.r.status === 200 && x.calls.length === 2, 'a broken take (dropouts) is recorded once more');

    plan['gemini-3.8-flash-tts'] = ['day'];
    plan['gemini-3.1-flash-tts-preview'] = ['pcm'];
    x = await get(3);
    ok(x.r.status === 200 && x.calls.join() === 'gemini-3.8-flash-tts,gemini-3.1-flash-tts-preview', 'daily limit of one model: the next model records (raw PCM read)');

    x = await get(4);
    ok(x.r.status === 200 && x.calls.join() === 'gemini-3.1-flash-tts-preview', 'a spent model is not asked again');

    plan['gemini-3.1-flash-tts-preview'] = ['day'];
    plan['gemini-3.8-flash-lite-tts'] = ['404'];
    x = await get(5);
    ok(x.r.status === 503 && x.body.toString() === 'quota', 'all models spent: 503 «quota»');
    ok(Number(x.r.headers.get('Retry-After')) > 0 && /Retry-After/.test(x.r.headers.get('Access-Control-Expose-Headers') ?? ''), 'Retry-After — readable by the page');

    x = await get(6);
    ok(x.r.status === 503 && x.calls.length === 0, 'when all are spent — no request to Gemini at all');

    ok(spoken.length === 0, `only the part's text goes to Gemini, no instruction to be read aloud${spoken.length ? `: «${spoken[0].slice(0, 60)}»` : ''}`);
  } finally {
    w.kill();
    mock.close();
    rmSync(state, { recursive: true, force: true });
  }
  if (failed) {
    console.log(log.slice(-4000));
    process.exit(1);
  }
  console.log('✓ «Слушать»: worker and Gemini stand-in');
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
