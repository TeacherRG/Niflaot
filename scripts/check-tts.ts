/**
 * «Слушать» end to end, without the internet (02.12.2026): the real worker (`wrangler dev`, assistant/) against a
 * stand-in for Gemini and the site. Checks what broke before: the daily limit per model (the next model records, a
 * spent model is not asked again), the per-minute limit (wait, not «tomorrow»), WAV and raw PCM answers, a broken take
 * recorded again, a stored part served without Gemini, no recording without the site's Origin, «quota» with Retry-After
 * readable by the page; the language named in the request and «ґ» sent as «г» (05.12.2026: Russian parts were read as
 * Ukrainian), a model that refuses the language code asked again without it.
 *
 *   npx tsx scripts/check-tts.ts
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { declick, dropouts, forVoice, healDropouts, narrowBand, partHash } from '../src/core/speech';

const MOCK = 8791, WORKER = 8788, ORIGIN = 'http://test.local';
type Reply = 'wav' | 'pcm' | 'holes' | 'day' | 'minute' | '404' | 'nolang' | 'mute' | 'few';
/** what each model answers next (a queue per model); an empty queue — a clean WAV */
const plan: Record<string, Reply[]> = {};
const calls: string[] = [];
/** the language code (`speechConfig.languageCode`) and the text of each request to the model */
const langs: (string | undefined)[] = [];
const texts: string[] = [];

function samples(n: number, holes: boolean | number = false): Int16Array {
  const a = new Int16Array(n);
  let x = 7;
  for (let i = 0; i < n; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    a[i] = (x & 1 ? 1 : -1) * (500 + (x % 3000));
  }
  // 30 holes of exact silence (100 ms) in the middle of the speech — like Gemini's broken takes
  if (holes) for (let k = 1; k <= (holes === true ? 30 : holes); k++) a.fill(0, k * 2400 * 2, k * 2400 * 2 + 2400);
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
const parts = ['Шалом. Первая часть.', 'Вторая часть.', 'Третья часть.', 'Четвёртая часть.', 'Пятая часть.', 'Шестая часть.', 'Седьмая часть.', 'Восьмая часть.',
  // how a passage of the day opens: «ґ» is a Ukrainian letter — with it the model read the part as Ukrainian
  'Писания. Теґилим 32:1–32:11.', 'Десятая часть.', 'Одиннадцатая часть.'];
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
    const asked = JSON.parse(body);
    const sent: string = asked.contents[0].parts[0].text;
    const code: string | undefined = asked.generationConfig?.speechConfig?.languageCode;
    langs.push(code);
    texts.push(sent);
    // the text as the voice gets it (`forVoice`: «ґ» → «г») — nothing before it, nothing instead of it
    if (!site.parts.some((x) => forVoice('ru', x.text).includes(sent)) && !sent.includes('мезуз')) spoken.push(sent);
    const r = plan[model]?.shift() ?? 'wav';
    // a model that does not take the language code: 400 while the code is sent
    if (r === 'nolang' && code) return (res.statusCode = 400), res.end(JSON.stringify({ error: { code: 400, status: 'INVALID_ARGUMENT', message: 'language_code is not supported' } }));
    if (r === 'day') return (res.statusCode = 429), res.end(limit('GenerateRequestsPerDayPerProjectPerModel', '3600s'));
    if (r === 'minute') return (res.statusCode = 429), res.end(limit('GenerateRequestsPerMinutePerProjectPerModel', '1s'));
    if (r === '404') return (res.statusCode = 404), res.end('{}');
    // an answer without sound (the model's stream broke off)
    if (r === 'mute') return res.setHeader('Content-Type', 'application/json'), res.end(JSON.stringify({ candidates: [{ finishReason: 'OTHER', content: { parts: [] } }] }));
    // «few»: two holes — a take the worker keeps (as most of Gemini's are), its edges softened
    const pcm = samples(24000 * 3, r === 'holes' || (r === 'few' && 2));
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
  calls.length = langs.length = texts.length = 0;
  const r = await fetch(`http://127.0.0.1:${WORKER}/tts/ru/test-lesson/${h}.wav`, { headers: origin ? { Origin: ORIGIN } : {} });
  const body = Buffer.from(await r.arrayBuffer());
  return { r, body, calls: [...calls], langs: [...langs], texts: [...texts] };
}

/** a dropout's edges are softened: no jump to zero (a click), the hole stays a hole and is still counted */
function healCheck() {
  const rate = 24000;
  const pcm = new Int16Array(rate * 2);
  for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round(12000 * Math.sin((2 * Math.PI * 220 * i) / rate));
  // holes of 50 ms and 300 ms mid-wave, as Gemini cuts them
  for (const [a, n] of [[rate * 0.5 + 37, rate * 0.05], [rate * 1.2 + 11, rate * 0.3]]) pcm.fill(0, a, a + n);
  const jump = (x: Int16Array) => {
    let m = 0;
    for (let i = 1; i < x.length; i++) {
      const prev = x[i - 1], cur = x[i];
      // the jump into or out of silence (the sine itself changes by ≤ 12000·2π·220/24000 ≈ 700 a sample)
      if ((Math.abs(prev) <= 3) !== (Math.abs(cur) <= 3)) m = Math.max(m, Math.abs(cur - prev));
    }
    return m;
  };
  const healed = healDropouts(pcm, rate);
  ok(jump(pcm) > 5000 && jump(healed) < 800, `a dropout's edges are softened: jump ${jump(pcm)} → ${jump(healed)}`);
  ok(dropouts(healed, rate) === dropouts(pcm, rate), 'softening keeps the count of dropouts (the check still sees them)');
  const clean = new Int16Array(rate);
  for (let i = 0; i < clean.length; i++) clean[i] = Math.round(9000 * Math.sin((2 * Math.PI * 180 * i) / rate)) || 7;
  ok(healDropouts(clean, rate).every((x, i) => x === clean[i]), 'speech without holes is not touched');
  {
    // the tail of a word: the voice dies away through a few samples of ±3 and pauses near (not at) zero — no dropout.
    // Softening it set bits of exact silence into clean speech, more each pass (09.12.2026: «то без щелчков, то со щелчками»)
    const tails = new Int16Array(rate * 2);
    for (let i = 0; i < tails.length; i++) {
      const env = (i % 4800) < 3600 ? 9000 : 0;
      tails[i] = env ? Math.round(env * Math.sin((2 * Math.PI * 180 * i) / rate)) || 5 : [2, -1, 3, -2][i % 4];
    }
    const once = healDropouts(tails, rate);
    ok(once.every((x, i) => x === tails[i]) && healDropouts(once, rate).every((x, i) => x === tails[i]), 'quiet tails of words are not touched (no silence carved into speech)');
    ok(dropouts(tails, rate) === 0, 'near-silence is not counted as a dropout (no second take for a clean recording)');
  }
  {
    // Gemini's voice puts mouth clicks in the pauses: a tick of 1–5 ms over a quiet floor (10.12.2026: the owner heard them
    // go in the cleaned file). Words: 150 ms of sound, then 50 ms of pause with a hiss of ±8; one pause in two has a tick.
    const sp = new Int16Array(rate * 3);
    let x = 7;
    for (let i = 0; i < sp.length; i++) {
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      const word = i % 9600 < 6000; // 250 ms of word, 150 ms of pause
      sp[i] = word ? Math.round(9000 * Math.sin((2 * Math.PI * 180 * i) / rate) * (1 + 0.3 * Math.sin(i / 300))) : (x % 17) - 8;
    }
    const ticks: number[] = [];
    for (let w = 0; w + 9600 <= sp.length; w += 9600 * 2) {
      const at = w + 6000 + 1700;
      ticks.push(at);
      for (let k = 0; k < 48; k++) sp[at + k] = k % 2 ? -900 : 1000; // 2 ms
    }
    const peak = (y: Int16Array, a: number) => Math.max(...Array.from(y.subarray(a - 10, a + 60), Math.abs));
    const out = declick(sp, rate);
    ok(ticks.every((t) => peak(sp, t) >= 900 && peak(out, t) < 60), `mouth clicks in the pauses are taken out: ${ticks.map((t) => peak(out, t)).join(', ')}`);
    let wordsSame = true;
    for (let i = 0; i < sp.length; i++) if (i % 9600 < 6000 && out[i] !== sp[i]) wordsSame = false;
    ok(wordsSame, 'the words themselves, their onsets and tails, are not touched by declick');
    const plosive = new Int16Array(rate);
    for (let i = 0; i < plosive.length; i++) plosive[i] = i < rate / 2 ? 0 : Math.round(9000 * Math.sin((2 * Math.PI * 180 * i) / rate));
    for (let k = 0; k < 48; k++) plosive[rate / 2 - 48 + k] = k % 2 ? -3000 : 3000; // a burst right before a word: a consonant
    ok(declick(plosive, rate).every((v, i) => v === plosive[i]), 'a burst that runs into a word (a consonant) is not touched');
  }
  {
    // gemini-3.1-flash-tts-preview's sound (band-limited) is told from the 3.8 models' (sibilants: sharp sample jumps)
    const narrow = new Int16Array(rate * 6);
    for (let i = 0; i < narrow.length; i++) narrow[i] = Math.round(9000 * Math.sin((2 * Math.PI * 180 * i) / rate));
    const wide = narrow.slice();
    for (let i = 0; i < wide.length; i += 600) for (let k = 0; k < 40; k += 2) (wide[i + k] = 8000), (wide[i + k + 1] = -8000);
    ok(narrowBand(narrow, rate) && !narrowBand(wide, rate) && !narrowBand(narrow.slice(0, rate * 2), rate), 'a recording of gemini-3.1-flash-tts-preview is recognised by its narrow band');
  }
}

async function main() {
  healCheck();
  for (const t of parts) site.parts.push({ h: await partHash('ru', t), text: t, label: t });
  await new Promise<void>((res) => mock.listen(MOCK, '127.0.0.1', res));
  const state = mkdtempSync(join(tmpdir(), 'tts-'));
  const w = spawn(
    'npx',
    ['wrangler', 'dev', '--port', String(WORKER), '--ip', '127.0.0.1', '--persist-to', state, '--var', `SITE_URL:http://127.0.0.1:${MOCK}`,
      '--var', `GEMINI_BASE:http://127.0.0.1:${MOCK}`, '--var', `ALLOWED_ORIGINS:${ORIGIN}`, '--var', 'GEMINI_API_KEY:test', '--var', 'TTS_MODEL:gemini-3.8-flash-tts'],
    // its own process group: `npx` starts wrangler, wrangler starts workerd — killing only npx left them running (and the
    // next run, or the CI job, talked to the old worker or waited for it)
    { cwd: 'assistant', stdio: ['ignore', 'pipe', 'pipe'], detached: true },
  );
  const stop = () => {
    try {
      process.kill(-w.pid!, 'SIGKILL');
    } catch {}
  };
  process.on('exit', stop);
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
    ok(x.langs.join() === 'ru-RU', `the language of the part is named in the request, not left to the model's guess: ${x.langs.join() || '—'}`);

    x = await get(8);
    ok(x.r.status === 200 && x.texts.join() === 'Писания. Тегилим 32:1–32:11.' && x.langs.join() === 'ru-RU', `Russian «ґ» goes to the voice as «г», with the language named: «${x.texts.join()}»`);

    x = await get(0);
    ok(x.r.status === 200 && x.calls.length === 0, 'a stored part — without Gemini');

    plan['gemini-3.8-flash-tts'] = ['few'];
    const fresh = await get(7);
    const again = await get(7);
    ok(fresh.r.status === 200 && again.calls.length === 0 && fresh.body.equals(again.body),
      'the first listener of a fresh part hears the same file as the next ones (it was softened once less — clicks)');

    plan['gemini-3.8-flash-tts'] = ['minute'];
    x = await get(1);
    ok(x.r.status === 200 && x.calls.join() === 'gemini-3.8-flash-tts,gemini-3.8-flash-tts', 'per-minute limit: waits and records (not «tomorrow»)');

    plan['gemini-3.8-flash-tts'] = ['holes'];
    x = await get(2);
    ok(x.r.status === 200 && x.calls.length === 2, 'a broken take (dropouts) is recorded once more');

    plan['gemini-3.8-flash-tts'] = ['mute', 'mute'];
    x = await get(10);
    ok(x.r.status === 200 && x.langs.length === 3 && x.langs[0] === 'ru-RU' && x.langs[1] === 'ru-RU' && x.langs[2] === undefined, `twice no sound with the language code: a last try without it: ${x.langs.map((l) => l ?? 'auto').join()}`);

    plan['gemini-3.8-flash-tts'] = ['nolang'];
    x = await get(9);
    ok(x.r.status === 200 && x.calls.join() === 'gemini-3.8-flash-tts,gemini-3.8-flash-tts' && x.langs[0] === 'ru-RU' && x.langs[1] === undefined, 'a model that refuses the language code is asked again without it — «Слушать» does not stop');

    plan['gemini-3.8-flash-tts'] = ['day'];
    plan['gemini-3.8-flash-lite-tts'] = ['pcm'];
    x = await get(3);
    ok(x.r.status === 200 && x.calls.join() === 'gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts', 'daily limit of one model: the next model records (raw PCM read)');
    ok(x.langs[0] === undefined && x.langs[1] === 'ru-RU', 'the model that refused the code is not sent it again today; the next model is');

    x = await get(4);
    ok(x.r.status === 200 && x.calls.join() === 'gemini-3.8-flash-lite-tts', 'a spent model is not asked again');
    ok(!x.calls.includes('gemini-3.1-flash-tts-preview'), 'gemini-3.1-flash-tts-preview is never asked (its parts clicked, 06.12.2026)');

    // «🔊 Прослушать страницу»: the page sends its own text, from the site's Origin only
    const pageText = 'Установка мезузы. Где нужна мезуза и на какую сторону двери её ставят.';
    const post = (body: unknown, origin = true) =>
      fetch(`http://127.0.0.1:${WORKER}/tts/ru/page`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: ORIGIN } : {}) }, body: JSON.stringify(body) });
    ok((await post({ parts: [pageText] }, false)).status === 429, 'a page text from elsewhere (no Origin) is refused');
    ok((await post({ parts: ['x'.repeat(1300)] })).status === 400 && (await post({ parts: [] })).status === 400, 'a page part too long, or none — refused');
    const pr = await post({ parts: [pageText] });
    const ph = pr.ok ? ((await pr.json()) as { h: string[] }).h[0] : '';
    ok(pr.ok && ph === (await partHash('ru', pageText)), 'a page text is kept under the same address as the page counts');
    calls.length = texts.length = 0;
    const pw = await fetch(`http://127.0.0.1:${WORKER}/tts/ru/page/${ph}.wav`, { headers: { Origin: ORIGIN } });
    ok(pw.status === 200 && texts.some((t) => t.includes('мезуз')), 'the page part is recorded from the text the page sent');

    plan['gemini-3.8-flash-lite-tts'] = ['day'];
    x = await get(5);
    ok(x.r.status === 503 && x.body.toString() === 'quota', 'all models spent: 503 «quota»');
    ok(Number(x.r.headers.get('Retry-After')) > 0 && /Retry-After/.test(x.r.headers.get('Access-Control-Expose-Headers') ?? ''), 'Retry-After — readable by the page');

    x = await get(6);
    ok(x.r.status === 503 && x.calls.length === 0, 'when all are spent — no request to Gemini at all');

    ok(spoken.length === 0, `only the part's text goes to Gemini, no instruction to be read aloud${spoken.length ? `: «${spoken[0].slice(0, 60)}»` : ''}`);
  } finally {
    stop();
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
