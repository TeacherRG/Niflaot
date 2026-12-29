/**
 * «Профессиональная притча» — записи голосового аудиоквеста (владелец, 24.12.2026: «Без музыки, только голосовой аудиоквест
 * по выбору пользователя в начале»; «Звуковые создать и хранить готовые»; как читать — его «Голосовая партитура», уровень 1).
 *
 * Что звучит — src/core/mashalAudio.ts (те же места, что видит страница). Здесь — как это сказать и записать:
 *  - текст для голоса: Имена — как на сайте («Всевышний»), ссылки на стихи словами, ударения терминов по листу произношения
 *    (scripts/data/mashal-audio/stress-ru.json), «ґ» → «г»; слова маамара на иврите — с огласовками проекта и раскрытыми
 *    сокращениями (scripts/data/mashal-audio/<маамар>.json); подписи экрана («Перевод», «Мысль дня») — в начале места;
 *  - режиссура — короткая строка стиля на место (Gemini 3.8 TTS: `speech_metadata.style`; сам текст читается дословно),
 *    у вступления, притчи и мысли дня — ещё и главный тон дня из партитуры;
 *  - запись: Gemini TTS (ключ GEMINI_API_KEY, голос — как у «Слушать» на сайте), один запрос на место; тишина по краям
 *    обрезана, громкость выровнена, щелчки пауз убраны (src/core/speech.ts); MP3 64 кбит/с моно;
 *  - проверка записи: другая модель Gemini записывает услышанное словами, и это сверяется с текстом (голос должен сказать
 *    то, что на экране, и ничего больше); не сошлось — второй дубль, снова нет — место не выкладывается и попадает в отчёт;
 *  - готовые файлы — в Cloudflare R2 (бакет niflaot-rambam, mashal-audio/<маамар>/), в git — только список
 *    public/maamarim/<маамар>/mashal/audio.json.
 *
 *   npx tsx scripts/mashal-audio.ts --list [--days 1]      что и как будет сказано (без сети)
 *   npx tsx scripts/mashal-audio.ts --check                список записей против карточек (в `npm run check`)
 *   npx tsx scripts/mashal-audio.ts --diag                 пробные записи: стиль, паузы, ударения, иврит, голоса (Actions)
 *   npx tsx scripts/mashal-audio.ts [--days 0,1,2] [--budget 120] [--only pro] [--redo intro,he] [--no-qa] [--dry]
 *
 * Запуск записи — .github/workflows/mashal-audio.yml (нужны secrets GEMINI_API_KEY, R2_API_TOKEN, CLOUDFLARE_ACCOUNT_ID).
 * Лимит Gemini на день кончился — сценарий останавливается и говорит, сколько осталось: следующий запуск продолжит.
 */
import { createHash } from 'node:crypto';
import { execFile, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { MAAMARIM, dayFile } from '../src/maamarim';
import ru from '../src/i18n/locales/ru';
import { AUDIO_BASE, COMMON, allRecorded, commonBlocks, dayBlocks, dayVoiced, textStamp, type AudioBlock, type AudioEntry, type AudioManifest, type VoicedCard } from '../src/core/mashalAudio';
import { declick, dropouts, forVoice, healDropouts, spoken } from '../src/core/speech';

const run = promisify(execFile);
const argv = process.argv.slice(2);
const flag = (name: string) => argv.includes(`--${name}`);
const opt = (name: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};

const API = process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com';
const KEY = process.env.GEMINI_API_KEY ?? '';
/**
 * Одна модель на все записи: у рассказчика один голос на 13 дней. Её дневной лимит — общий со «Слушать» на сайте
 * (assistant/src/tts.ts); кончился — запись останавливается и продолжается следующим запуском с того же места.
 */
const TTS_MODELS = (process.env.MASHAL_TTS_MODELS ?? 'gemini-3.8-flash-tts').split(',').filter(Boolean);
/** кто слушает запись и записывает её словами (проверка) */
const QA_MODELS = (process.env.MASHAL_QA_MODELS ?? 'gemini-3.8-flash,gemini-3.7-flash,gemini-2.5-flash').split(',').filter(Boolean);
const VOICE = process.env.MASHAL_VOICE ?? 'Charon';
/** меняется то, как запись делается (обработка звука, формат), — всё записывается заново */
const GEN_VERSION = 1;
const BUCKET = 'niflaot-rambam';
const OUT = opt('out') ?? 'out/mashal-audio';
/**
 * Запросов к голосу за запуск — не больше, чем бы ни просили (владелец, 25.12.2026: «не забирай весь лимит ежедневный,
 * оставь хотя бы минут 10»): у модели 100 запросов в сутки на весь проект, и из них же записывается «Слушать» сайта.
 * 60 — запись, не меньше 40 остаётся сайту (запрос — до полутора минут звука). Запуск — один в сутки, после сброса
 * лимита (09:00 по Вене). Тариф Gemini подняли — число меняет MASHAL_DAY_CAP.
 */
const DAY_CAP = Number(process.env.MASHAL_DAY_CAP ?? 60);
/** запросов к голосу в минуту — не чаще */
const RPM = Number(process.env.MASHAL_RPM ?? 8);
const WORKERS = 3;
const TAKES = 2;
/** слова маамара на иврите: доля букв записи («на слух»), совпавших с текстом, ниже которой запись не принимается */
const QA_MIN = { he: 0.62 } as const;

const t = (key: string) => {
  const s = (ru as unknown as Record<string, unknown>)[key];
  if (typeof s !== 'string') throw new Error(`no string ${key}`);
  return s;
};

/* ───────────────────────────── что и как сказать ───────────────────────────── */

interface VoiceData {
  tone: Record<string, string>;
  he: Record<string, string>;
}
const STRESS: Record<string, string> = JSON.parse(readFileSync('scripts/data/mashal-audio/stress-ru.json', 'utf8')).words;
const voiceData = (id: string): VoiceData => {
  const p = `scripts/data/mashal-audio/${id}.json`;
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : { tone: {}, he: {} };
};

/**
 * Режиссура места — коротко и по-английски: так её берёт модель («Голосовая партитура», п. 2 и 4: любопытство, тайна,
 * объяснение, вопрос, поддержка, вдохновение). Документация Gemini 3.8 TTS: строка стиля короткая, одна и та же у
 * одинаковых мест — тогда голос не «плывёт».
 */
const STYLE: Record<string, string> = {
  start: 'warm, inviting, curious',
  s1: 'friendly, clear',
  s1v: 'friendly, clear',
  s2: 'friendly, clear',
  pairs: 'friendly, clear instruction',
  'pairs-done': 'warm, pleased',
  'q:limit': 'thoughtful question, unhurried',
  'q:said': 'thoughtful question, unhurried',
  wrong: 'warm, encouraging',
  right: 'calm, confident, warm',
  right2: 'calm, confident, warm',
  done: 'warm, quietly pleased',
  intro: 'curious, inviting',
  he: 'calm, clear, unhurried',
  tr: 'clear, measured',
  parable: 'storytelling, engaged',
  pro: 'conversational storytelling, warm',
  opt: 'neutral, even',
  why: 'calm, confident explanation',
  bhe: 'calm, clear, unhurried',
  btr: 'clear, measured',
  idea: 'clear, weighty, unhurried',
  life: 'warm, gentle, unhurried',
};
/** места, которым добавляется главный тон дня */
const TONED = new Set(['intro', 'parable', 'idea']);
const kindOf = (id: string) => (id.startsWith('pro:') ? 'pro' : id.startsWith('opt:') ? 'opt' : id);

const ORD1 = ['', 'первый', 'второй', 'третий', 'четвёртый', 'пятый', 'шестой', 'седьмой', 'восьмой', 'девятый', 'десятый', 'одиннадцатый', 'двенадцатый', 'тринадцатый', 'четырнадцатый', 'пятнадцатый', 'шестнадцатый', 'семнадцатый', 'восемнадцатый', 'девятнадцатый'];
const ORD10 = ['', '', 'двадцатый', 'тридцатый', 'сороковой', 'пятидесятый', 'шестидесятый', 'семидесятый', 'восьмидесятый', 'девяностый'];
const CARD10 = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'];
/** порядковое числительное 1–199: «пятнадцатый», «сто двадцать первый»; `fem` — «пятнадцатая» (глава) */
export function ordinal(n: number, fem = false): string {
  if (!(n >= 1 && n <= 199) || n !== Math.floor(n)) throw new Error(`ordinal ${n}`);
  const h = n >= 100 ? 'сто ' : '';
  const r = n % 100;
  const last = r === 0 ? 'сотый' : r < 20 ? ORD1[r] : r % 10 === 0 ? ORD10[r / 10] : `${CARD10[Math.floor(r / 10)]} ${ORD1[r % 10]}`;
  const word = (r === 0 ? '' : h) + last;
  return fem ? word.replace(/ий$/, 'ья').replace(/(ый|ой)$/, 'ая') : word;
}
/** «(Шмот 15:1)» → «— Шмот, глава пятнадцатая, стих первый»: голос не гадает, как прочесть «15:1» */
const refs = (s: string) => s.replace(/\s*\(([А-ЯЁҐ][А-Яа-яЁёҐґ\- ]*?) (\d+):(\d+)\)/g, (_, book: string, c: string, v: string) => ` — ${book}, глава ${ordinal(Number(c), true)}, стих ${ordinal(Number(v))}`);
const stress = (s: string) => {
  for (const [w, to] of Object.entries(STRESS)) s = s.replace(new RegExp(`(?<![А-Яа-яЁёҐґ\u0301])${w.replace(/[«»]/g, '\\$&')}(?![А-Яа-яЁёҐґ\u0301])`, 'g'), to);
  return s;
};
const dot = (s: string) => (/[.!?…:»"]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);
/** русский текст места — для голоса */
const sayRu = (s: string) =>
  forVoice('ru', stress(spoken(refs(s.replace(/\u00ad/g, '').replace(/\u00a0/g, ' ')), 'ru')))
    .replace(/\s+—\s+—\s+/g, ' — ')
    .replace(/[ \t]+/g, ' ')
    .trim();

interface Job extends AudioBlock {
  day: number;
  /** текст для голоса */
  say: string;
  style: string;
  /** метка записи: текст для голоса, стиль, голос, версия */
  g: string;
  file: string;
}

function jobOf(b: AudioBlock, day: number, data: VoiceData): Job {
  const kind = kindOf(b.id);
  let say: string;
  if (b.lang === 'he') {
    const v = data.he[b.text];
    if (!v) throw new Error(`no voiced form of the Hebrew words of day ${day}, ${b.id}: «${b.text}» — add it to scripts/data/mashal-audio/`);
    say = v;
  } else if (day === 0) {
    const c = COMMON.find((x) => x.id === b.id)!;
    const [lead, cap] = c.keys.map(t);
    // подводка шага 1 кончается подписью того, что прозвучит следом: «…Слова маамара:»
    say = b.id === 's1' || b.id === 's1v' ? `${sayRu(dot(lead))} ${sayRu(cap)}:` : c.keys.map((k) => sayRu(dot(t(k)))).join(' ');
  } else {
    const cap = kind === 'tr' ? t('pm.s1.tr') : kind === 'parable' ? t('pm.s1.what') : kind === 'idea' ? t('pm.life.idea') : kind === 'life' ? t('pm.life.step') : kind === 'pro' ? t(`pm.eyes.${b.id.slice(4)}`) : '';
    const body = dot(sayRu(b.text).replace(/\n{2,}/g, '\n\n'));
    say = (cap ? `${sayRu(cap)}.\n\n` : '') + body + (kind === 'why' ? `\n\n${sayRu(t('pm.break.src'))}:` : '');
  }
  const tone = day > 0 && TONED.has(kind) ? data.tone[String(day)] : '';
  const style = [STYLE[kind] ?? '', tone].filter(Boolean).join('; ');
  const g = createHash('sha256').update(JSON.stringify([GEN_VERSION, VOICE, b.lang, style, say])).digest('hex').slice(0, 10);
  return { ...b, day, say, style, g, file: `${b.name}-${g}.mp3` };
}

function jobsOf(maamarId: string): Job[] {
  const m = MAAMARIM.find((x) => x.id === maamarId);
  if (!m) throw new Error(`no maamar ${maamarId}`);
  const data = voiceData(m.id);
  const out: Job[] = commonBlocks(t).map((b) => jobOf(b, 0, data));
  for (const day of m.mashal ?? []) {
    const card = JSON.parse(readFileSync(`public/maamarim/${m.id}/mashal/${dayFile(day)}.json`, 'utf8')) as VoicedCard;
    out.push(...dayBlocks(card, day).map((b) => jobOf(b, day, data)));
  }
  return out;
}

const manifestPath = (id: string) => `public/maamarim/${id}/mashal/audio.json`;
const readManifest = (id: string): AudioManifest => {
  const p = manifestPath(id);
  const base = `${AUDIO_BASE}${id}/`;
  if (!existsSync(p)) return { v: 1, base, voice: VOICE, files: {} };
  const m = JSON.parse(readFileSync(p, 'utf8')) as AudioManifest;
  return { v: 1, base, voice: m.voice ?? VOICE, ...(m.ready === true ? { ready: true } : {}), files: m.files ?? {} };
};
/**
 * Список записей — в файл. Когда записаны все места всех дней и общие реплики, в списке появляется пометка `ready`:
 * с ней на странице игры открывается выбор «Читать | Слушать» (владелец: «Сделай кнопку слушать, когда всё будет готово»).
 * Пометка не снимается: изменили потом текст одного дня — без голоса идёт только он.
 */
function manifestOf(man: AudioManifest, jobs: Pick<Job, 'day' | 'id' | 'text'>[]): AudioManifest {
  // только записи, сделанные по нынешнему тексту: старая запись изменённого места никому не нужна
  const files: AudioManifest['files'] = {};
  for (const j of jobs) {
    const e = man.files[dayFile(j.day)]?.[j.id];
    if (e && e.t === textStamp(j.text)) (files[dayFile(j.day)] ??= {})[j.id] = e;
  }
  const ready = man.ready === true || allRecorded({ ...man, files }, jobs);
  return { v: 1, base: man.base, voice: man.voice, ...(ready ? { ready: true } : {}), files };
}
function writeManifest(id: string, man: AudioManifest, jobs: Job[]) {
  const out = manifestOf(man, jobs);
  if (out.ready) man.ready = true;
  writeFileSync(manifestPath(id), `${JSON.stringify(out, null, 1)}\n`);
}

/* ───────────────────────────── звук ───────────────────────────── */

interface Pcm {
  pcm: Int16Array;
  rate: number;
}
const ascii4 = (b: Uint8Array, o: number) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
/** WAV → отсчёты 16 бит моно (как readWav в assistant/src/tts.ts) */
function readWav(file: Uint8Array): Pcm {
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength);
  let rate = 24000, channels = 1, o = 12;
  while (o + 8 <= file.length) {
    const id = ascii4(file, o);
    let size = v.getUint32(o + 4, true);
    if (id === 'fmt ') {
      channels = v.getUint16(o + 10, true) || 1;
      rate = v.getUint32(o + 12, true) || rate;
    } else if (id === 'data') {
      if (!size || size > file.length - o - 8) size = file.length - o - 8;
      const n = size >> 1;
      const raw = new Int16Array(file.slice(o + 8, o + 8 + n * 2).buffer);
      if (channels === 1) return { pcm: raw, rate };
      const mono = new Int16Array(Math.floor(n / channels));
      for (let i = 0; i < mono.length; i++) {
        let s = 0;
        for (let c = 0; c < channels; c++) s += raw[i * channels + c];
        mono[i] = Math.round(s / channels);
      }
      return { pcm: mono, rate };
    }
    o += 8 + size + (size % 2);
  }
  return { pcm: new Int16Array(0), rate };
}
function decodeAudio(data: string, mime = ''): Pcm {
  const bytes = new Uint8Array(Buffer.from(data, 'base64'));
  if (/wav/i.test(mime) || ascii4(bytes, 0) === 'RIFF') return readWav(bytes);
  const rate = Number(mime.match(/rate=(\d+)/)?.[1] ?? 24000);
  return { pcm: new Int16Array(bytes.slice(0, bytes.length & ~1).buffer), rate };
}

interface Shape {
  /** длительность всего файла и самой речи, с */
  sec: number;
  speech: number;
  /** паузы от четверти секунды внутри речи, с */
  pauses: number[];
  peak: number;
  rms: number;
}
/** где в записи речь: окна по 20 мс громче порога */
function shape(pcm: Int16Array, rate: number): Shape & { from: number; to: number } {
  const win = Math.round(rate * 0.02);
  const n = Math.floor(pcm.length / win);
  const loud: boolean[] = [];
  let peak = 0, sum = 0, cnt = 0;
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = 0; k < win; k++) {
      const x = pcm[i * win + k];
      s += x * x;
      if (Math.abs(x) > peak) peak = Math.abs(x);
    }
    const on = Math.sqrt(s / win) > 250;
    loud.push(on);
    if (on) (sum += s), (cnt += win);
  }
  const first = Math.max(0, loud.indexOf(true)), last = Math.max(first, loud.lastIndexOf(true));
  const pauses: number[] = [];
  let quiet = 0;
  for (let i = first; i <= last; i++)
    if (!loud[i]) quiet++;
    else {
      if (quiet * 0.02 >= 0.25) pauses.push(Math.round(quiet * 2) / 100);
      quiet = 0;
    }
  return { sec: pcm.length / rate, speech: (last - first + 1) * 0.02, pauses, peak, rms: cnt ? Math.sqrt(sum / cnt) : 0, from: first * win, to: Math.min(pcm.length, (last + 1) * win) };
}
/** неслышный шум вместо цифрового нуля (как в assistant/src/tts.ts) */
function roomTone(n: number): Int16Array {
  const out = new Int16Array(n);
  let x = 12345;
  for (let i = 0; i < n; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    out[i] = (x & 1 ? 1 : -1) * (4 + ((x >> 8) % 3));
  }
  return out;
}
/** запись к выкладке: без щелчков, тишина по краям — 0,12 с и 0,3 с, одна громкость у всех мест, мягкие края */
function master(take: Pcm): Pcm & { holes: number; shape: Shape } {
  const { rate } = take;
  const holes = dropouts(take.pcm, rate);
  let pcm = declick(healDropouts(take.pcm, rate), rate);
  const sh = shape(pcm, rate);
  pcm = pcm.slice(Math.max(0, sh.from - Math.round(rate * 0.04)), Math.min(pcm.length, sh.to + Math.round(rate * 0.12)));
  // громкость речи — одна у всех мест (≈ −21 дБ), без перегруза
  const gain = sh.rms ? Math.min(3000 / sh.rms, 29000 / Math.max(1, sh.peak), 4) : 1;
  const edge = Math.round(rate * 0.012);
  const body = new Int16Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) {
    const k = Math.min(1, i / edge, (pcm.length - 1 - i) / edge);
    body[i] = Math.max(-32767, Math.min(32767, Math.round(pcm[i] * gain * k)));
  }
  const lead = roomTone(Math.round(rate * 0.08)), tail = roomTone(Math.round(rate * 0.18));
  const out = new Int16Array(lead.length + body.length + tail.length);
  out.set(lead, 0), out.set(body, lead.length), out.set(tail, lead.length + body.length);
  const after = shape(out, rate);
  return { pcm: out, rate, holes, shape: { sec: after.sec, speech: after.speech, pauses: after.pauses, peak: after.peak, rms: after.rms } };
}
function toMp3(p: Pcm, file: string) {
  const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(p.rate), '-ac', '1', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '64k', '-ar', '24000', file], {
    input: Buffer.from(p.pcm.buffer, p.pcm.byteOffset, p.pcm.byteLength),
    maxBuffer: 1 << 28,
  });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr?.toString().slice(0, 300)}`);
}

/* ───────────────────────────── Gemini ───────────────────────────── */

class Quota extends Error {
  constructor(
    readonly daily: boolean,
    readonly retry: number,
    msg: string,
  ) {
    super(msg);
  }
}
function quotaOf(body: string): { daily: boolean; retry?: number; reason: string } {
  try {
    const details = (JSON.parse(body) as { error?: { message?: string; details?: { violations?: { quotaId?: string; quotaValue?: string }[]; retryDelay?: string }[] } }).error;
    const v = (details?.details ?? []).flatMap((d) => d.violations ?? []);
    const reason = v.map((x) => `${x.quotaId ?? ''} limit ${x.quotaValue ?? '?'}`.trim()).join('; ') || details?.message?.slice(0, 200) || 'quota';
    const delay = Number((details?.details ?? []).find((d) => d.retryDelay)?.retryDelay?.replace(/s$/, ''));
    // Interactions API отвечает без violations, словами: «limit: 100 requests per day on Tier 1. Please retry in 8h18m33s»
    const msg = details?.message ?? '';
    const m = /retry in (?:(\d+)h)?(?:(\d+)m)?(?:([\d.]+)s)?/i.exec(msg);
    const told = m && (m[1] || m[2] || m[3]) ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Math.ceil(Number(m[3] ?? 0)) : NaN;
    const retry = Number.isFinite(delay) ? Math.ceil(delay) : Number.isFinite(told) ? told : undefined;
    // дневной лимит: так названа квота, так сказано словами — или ждать велено дольше четверти часа
    const daily = /per\s*day/i.test(reason) || /per\s*day/i.test(msg) || (retry ?? 0) > 900;
    return { daily, retry, reason };
  } catch {
    return { daily: false, reason: body.slice(0, 200) };
  }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function post(path: string, body: unknown): Promise<{ status: number; text: string }> {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(`${API}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(180_000) });
      return { status: r.status, text: await r.text() };
    } catch (e) {
      if (i >= 2) return { status: 0, text: String(e) };
      await sleep(3000 * (i + 1));
    }
  }
}

/** звук в ответе, где бы он ни лежал: {type: 'audio', data} (Interactions) или inlineData (generateContent) */
function audioIn(x: unknown): { data: string; mime: string } | null {
  if (!x || typeof x !== 'object') return null;
  if (Array.isArray(x)) {
    for (const y of x) {
      const a = audioIn(y);
      if (a) return a;
    }
    return null;
  }
  const o = x as Record<string, unknown>;
  const mime = String(o.mime_type ?? o.mimeType ?? '');
  if (typeof o.data === 'string' && o.data.length > 200 && (o.type === 'audio' || /^audio\//.test(mime))) return { data: o.data, mime };
  for (const v of Object.values(o)) {
    const a = audioIn(v);
    if (a) return a;
  }
  return null;
}
/** строение ответа без длинных строк — в журнал */
const outline = (x: unknown, depth = 0): unknown =>
  depth > 6 ? '…' : Array.isArray(x) ? x.slice(0, 3).map((y) => outline(y, depth + 1)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, outline(v, depth + 1)])) : typeof x === 'string' && x.length > 80 ? `${x.slice(0, 60)}… (${x.length})` : x;

let requests = 0;
/** запросов к голосу за этот запуск — не больше (`--budget`, но не выше DAY_CAP) */
const capOf = (asked: string | undefined) => Math.max(0, Math.min(Math.floor(Number(asked ?? DAY_CAP)) || 0, DAY_CAP));
const limit = capOf(opt('budget'));
/** бюджет запуска исчерпан: новых запросов к голосу нет */
class Budget extends Error {}
let lastStart = 0;
const spent = new Set<string>();
/** модели, которые не берут запрос с режиссурой (Interactions API): им — только текст */
const plain = new Set<string>();
const usedBy: Record<string, number> = {};
let noted = 0;

/** не чаще RPM запросов в минуту */
async function pace() {
  const gap = 60_000 / RPM;
  const now = Date.now();
  const at = Math.max(now, lastStart + gap);
  lastStart = at;
  if (at > now) await sleep(at - now);
}

type Via = 'interactions' | 'generateContent';
async function speak(text: string, style: string, o: { voice?: string; via?: Via; model?: string } = {}): Promise<Pcm & { model: string; via: Via }> {
  const voice = o.voice ?? VOICE;
  const models = o.model ? [o.model] : TTS_MODELS.filter((m) => !spent.has(m));
  if (!models.length) throw new Quota(true, 0, 'all models spent for today');
  let last = '';
  for (const model of models) {
    let waits = 0;
    for (let attempt = 0; attempt < 3; attempt++) {
      const via: Via = o.via ?? (plain.has(model) ? 'generateContent' : 'interactions');
      if (requests >= limit) throw new Budget(`бюджет запуска (${limit} запросов к голосу) исчерпан`);
      await pace();
      if (requests >= limit) throw new Budget(`бюджет запуска (${limit} запросов к голосу) исчерпан`);
      requests++;
      const r =
        via === 'interactions'
          ? await post('/v1beta/interactions', {
              model,
              input: [{ type: 'user_input', content: [{ type: 'text', text, ...(style ? { annotations: [{ type: 'speech_metadata', style }] } : {}) }] }],
              response_format: { type: 'audio' },
              generation_config: { speech_config: [{ voice }] },
            })
          : await post(`/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
              contents: [{ parts: [{ text }] }],
              generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
            });
      if (r.status === 429) {
        const q = quotaOf(r.text);
        if (q.daily) {
          console.log(`  ! ${model}: дневной лимит — ${q.reason}`);
          spent.add(model);
          last = q.reason;
          break;
        }
        if (++waits <= 4) {
          const s = Math.min(70, (q.retry ?? 25) + 2);
          console.log(`  … ${model}: лимит в минуту (${q.reason}) — жду ${s} с`);
          await sleep(s * 1000);
          attempt--;
          continue;
        }
        last = q.reason;
        break;
      }
      if (r.status === 404 && via === 'generateContent') {
        spent.add(model);
        last = `${model}: 404`;
        break;
      }
      if ((r.status === 400 || r.status === 404 || r.status === 403) && via === 'interactions' && !o.via) {
        // модель или ключ не берут Interactions API: дальше — только текст, без режиссуры
        if (noted++ < 3) console.log(`  ! ${model}: Interactions API ответил ${r.status}: ${r.text.slice(0, 400)}`);
        plain.add(model);
        attempt--;
        continue;
      }
      if (r.status !== 200) {
        last = `${model} ${via}: ${r.status} ${r.text.slice(0, 300)}`;
        if (noted++ < 6) console.log(`  ! ${last}`);
        if (r.status >= 500 || r.status === 0) {
          await sleep(4000);
          continue;
        }
        break;
      }
      let json: unknown;
      try {
        json = JSON.parse(r.text);
      } catch {
        last = `${model}: not JSON`;
        continue;
      }
      const a = audioIn(json);
      if (!a) {
        last = `${model} ${via}: no audio — ${JSON.stringify(outline(json)).slice(0, 500)}`;
        if (noted++ < 6) console.log(`  ! ${last}`);
        continue;
      }
      const pcm = decodeAudio(a.data, a.mime);
      if (pcm.pcm.length < pcm.rate * 0.2) {
        last = `${model}: empty audio`;
        continue;
      }
      usedBy[`${model} · ${via}`] = (usedBy[`${model} · ${via}`] ?? 0) + 1;
      return { ...pcm, model, via };
    }
  }
  if (TTS_MODELS.every((m) => spent.has(m))) throw new Quota(true, 0, last || 'all models spent for today');
  throw new Error(last || 'no model answered');
}

const qaOff = new Set<string>();
/** запись — словами: её слушает другая модель */
async function transcribe(mp3: Buffer, lang: 'ru' | 'he'): Promise<{ text: string; model: string } | null> {
  const prompt =
    lang === 'he'
      ? 'Transcribe this recording verbatim in Hebrew letters, without vowel points. Output only the words you hear — no notes, no translation.'
      : 'Transcribe this recording verbatim, in the language that is spoken (write Russian in Cyrillic; write numbers as words, exactly as they are spoken). Output only the words you hear — no notes, no translation, no stress marks.';
  for (const model of QA_MODELS) {
    if (qaOff.has(model)) continue;
    for (let i = 0; i < 3; i++) {
      const r = await post(`/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        contents: [{ parts: [{ inlineData: { mimeType: 'audio/mp3', data: mp3.toString('base64') } }, { text: prompt }] }],
        generationConfig: { temperature: 0 },
      });
      if (r.status === 200) {
        try {
          const j = JSON.parse(r.text) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
          const text = (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim();
          if (text) return { text, model };
        } catch {}
        continue;
      }
      if (r.status === 429) {
        const q = quotaOf(r.text);
        if (q.daily) break;
        await sleep(Math.min(60, (q.retry ?? 15) + 1) * 1000);
        continue;
      }
      if (r.status === 404 || r.status === 400) {
        console.log(`  ! проверка: ${model} — ${r.status} ${r.text.slice(0, 200)}`);
        qaOff.add(model);
        break;
      }
      await sleep(3000);
    }
  }
  return null;
}

const FINAL: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
const wordsRu = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/\u0301/g, '')
    .replace(/ё/g, 'е')
    .replace(/[^а-яa-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
/** иврит — только согласные, без ו и י (полное и краткое написание — одно слово) */
const wordsHe = (s: string) =>
  s
    .replace(/[\u0591-\u05c7]/g, '')
    .replace(/[ךםןףץ]/g, (c) => FINAL[c])
    .replace(/[^\u05d0-\u05ea]+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => w.replace(/[וי]/g, ''))
    .filter(Boolean);
function lcs(a: string[], b: string[]): number {
  const dp = new Uint16Array((a.length + 1) * (b.length + 1));
  const W = b.length + 1;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i * W + j] = a[i - 1] === b[j - 1] ? dp[(i - 1) * W + j - 1] + 1 : Math.max(dp[(i - 1) * W + j], dp[i * W + j - 1]);
  return dp[a.length * W + b.length];
}
/** буквы иврита на слух: без ו и י (полное и краткое написание), одинаково звучащие — одной буквой */
const soundsHe = (s: string) =>
  wordsHe(s)
    .join('')
    .replace(/ת/g, 'ט')
    .replace(/ק/g, 'כ')
    .replace(/ע/g, 'א')
    .replace(/ח/g, 'כ')
    .replace(/ה/g, '');
function lcsText(a: string, b: string): number {
  return lcs([...a], [...b]);
}
interface Verdict {
  /** 0…1: насколько услышанное совпало с текстом */
  score: number;
  ok: boolean;
  why?: string;
}
/** расстояние Левенштейна */
function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length];
}
/** то же слово, записанное чуть иначе: «которым» — «котором», «слова» — «словами» (короткие слова — только точно) */
const sameWord = (a: string, b: string) =>
  a === b || (Math.min(a.length, b.length) >= 4 && a !== `не${b}` && b !== `не${a}` && distance(a, b) <= Math.max(1, Math.floor(Math.max(a.length, b.length) * 0.3)));
const charSim = (a: string, b: string) => (a.length + b.length ? (2 * lcsText(a, b)) / (a.length + b.length) : 1);
/** сколько подряд слов текста может не найтись в услышанном (и лишних — в услышанном): дальше — пропущена или добавлена фраза */
const RUN_MAX = 2;
/**
 * Услышанное против текста. Русское место: слова выравниваются по порядку; несовпавший кусок текста против несовпавшего
 * куска услышанного сверяется по буквам — имена и термины распознающая модель пишет по-своему («маамара» — «Омара»),
 * это не ошибка записи. Ошибка — когда в записи нет фразы текста (подряд не нашлось больше двух слов) или есть лишняя
 * (так звучит прочитанная вслух режиссура), и когда таких мест слишком много. Латиница в услышанном — режиссура.
 * Слова маамара на иврите сверяются по буквам «на слух»: распознавание пишет их без огласовок и по-своему.
 */
export function judge(said: string, heard: string, lang: 'ru' | 'he'): Verdict {
  if (lang === 'he') {
    const a = soundsHe(said), b = soundsHe(heard);
    if (!a.length || !b.length) return { score: 0, ok: false, why: 'в записи не услышан иврит' };
    const score = (2 * lcsText(a, b)) / (a.length + b.length);
    return score >= QA_MIN.he ? { score, ok: true } : { score, ok: false, why: `услышано не то, что в тексте (совпало ${Math.round(score * 100)} %)` };
  }
  const a = wordsRu(said), b = wordsRu(heard);
  if (!a.length || !b.length) return { score: 0, ok: false, why: 'в записи не услышано слов' };
  const latin = b.filter((w) => /^[a-z]+$/.test(w)).length;
  // короткая реплика («Верно.», «Теперь верно.») — слово в слово: «верно» и «неверно» различаются двумя буквами
  if (a.length <= 3) return a.join(' ') === b.join(' ') ? { score: 1, ok: true } : { score: lcs(a, b) / Math.max(a.length, b.length), ok: false, why: 'короткая реплика услышана иначе' };
  // выравнивание по порядку: самая длинная общая цепочка слов (слово может быть записано чуть иначе)
  const W = b.length + 1;
  const dp = new Uint16Array((a.length + 1) * W);
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) dp[i * W + j] = sameWord(a[i], b[j]) ? dp[(i + 1) * W + j + 1] + 1 : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
  let i = 0, j = 0, same = 0, soft = 0, lost = 0, added = 0, lostRun = 0, addedRun = 0;
  const gap = (miss: string[], extra: string[]) => {
    if (!miss.length && !extra.length) return;
    // тот же кусок, услышанный иначе: буквы совпали больше чем наполовину
    if (miss.length && extra.length && charSim(miss.join(''), extra.join('')) >= 0.6) {
      soft += miss.length;
      return;
    }
    lost += miss.length;
    added += extra.length;
    lostRun = Math.max(lostRun, miss.length);
    addedRun = Math.max(addedRun, extra.length);
  };
  let miss: string[] = [], extra: string[] = [];
  while (i < a.length && j < b.length) {
    if (sameWord(a[i], b[j]) && dp[i * W + j] === dp[(i + 1) * W + j + 1] + 1) {
      gap(miss, extra);
      miss = [];
      extra = [];
      same++;
      i++;
      j++;
    } else if (dp[(i + 1) * W + j] >= dp[i * W + j + 1]) miss.push(a[i++]);
    else extra.push(b[j++]);
  }
  gap([...miss, ...a.slice(i)], [...extra, ...b.slice(j)]);
  const score = (same + soft) / Math.max(a.length, same + soft + added);
  if (latin >= 2 && !a.some((w) => /^[a-z]+$/.test(w))) return { score, ok: false, why: `в записи слышны нерусские слова (${latin}) — похоже, прочитана режиссура` };
  const few = (n: number) => (n <= 3 ? 0 : Math.max(1, Math.ceil(n * 0.08)));
  if (lostRun > RUN_MAX || lost > few(a.length)) return { score, ok: false, why: `в записи нет ${lost} слов текста из ${a.length}${lostRun > RUN_MAX ? ` (подряд — ${lostRun})` : ''}` };
  if (addedRun > RUN_MAX || added > few(a.length)) return { score, ok: false, why: `в записи ${added} лишних слов${addedRun > RUN_MAX ? ` (подряд — ${addedRun})` : ''}` };
  if (soft > Math.max(2, Math.ceil(a.length * 0.25))) return { score, ok: false, why: `в записи иначе услышано ${soft} слов из ${a.length}` };
  return { score, ok: true };
}
const countWords = (s: string) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

/* ───────────────────────────── R2 ───────────────────────────── */

async function upload(key: string, file: string, type = 'audio/mpeg') {
  for (let i = 0; i < 3; i++) {
    try {
      await run('npx', ['wrangler', 'r2', 'object', 'put', `${BUCKET}/${key}`, '--file', file, '--content-type', type, '--cache-control', 'public, max-age=31536000, immutable', '--remote'], { maxBuffer: 1 << 24 });
      return;
    } catch (e) {
      if (i === 2) throw new Error(`R2: ${String((e as { stderr?: string }).stderr ?? e).slice(-400)}`);
      await sleep(5000);
    }
  }
}
/** файл уже лежит в хранилище (запись сделана прошлым запуском, а список не дописан) — его длительность по размеру */
async function stored(url: string): Promise<number | null> {
  try {
    const r = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(20_000) });
    const n = Number(r.headers.get('content-length'));
    return r.ok && n > 500 ? Math.round(n / 800) / 10 : null;
  } catch {
    return null;
  }
}

/* ───────────────────────────── запись одного места ───────────────────────────── */

interface Made {
  job: Job;
  entry?: AudioEntry;
  sec?: number;
  wpm?: number;
  holes?: number;
  agree?: number;
  heard?: string;
  model?: string;
  via?: string;
  takes: number;
  pauses?: number[];
  why?: string;
}
async function record(j: Job, o: { qa: boolean; dry: boolean; dir: string }): Promise<Made> {
  let best: (Made & { mp3: string }) | null = null;
  let takes = 0;
  for (; takes < TAKES; ) {
    takes++;
    let take: Awaited<ReturnType<typeof speak>>;
    try {
      take = await speak(j.say, j.style);
    } catch (e) {
      // на второй дубль бюджета не хватило: судим по первому
      if (e instanceof Budget && best) {
        takes--;
        break;
      }
      throw e;
    }
    const m = master(take);
    const mp3 = `${o.dir}/${j.file.replace(/\.mp3$/, takes > 1 ? `.take${takes}.mp3` : '.mp3')}`;
    toMp3(m, mp3);
    const words = countWords(j.say);
    const made: Made & { mp3: string } = { job: j, takes, sec: Math.round(m.shape.sec * 10) / 10, wpm: Math.round((words / Math.max(0.5, m.shape.speech)) * 60), holes: m.holes, model: take.model, via: take.via, pauses: m.shape.pauses, mp3 };
    let verdict: Verdict | null = null;
    if (o.qa) {
      const heard = await transcribe(readFileSync(mp3), j.lang);
      if (heard) {
        verdict = judge(j.say, heard.text, j.lang);
        made.heard = heard.text;
        made.agree = Math.round(verdict.score * 100) / 100;
        if (!verdict.ok) made.why = verdict.why;
      }
    }
    const ok = (!verdict || verdict.ok) && (made.holes ?? 0) <= 2;
    const better = (x: Made, y: Made) => (!x.why && y.why ? true : x.why && !y.why ? false : (x.agree ?? 1) !== (y.agree ?? 1) ? (x.agree ?? 1) > (y.agree ?? 1) : (x.holes ?? 0) < (y.holes ?? 0));
    if (!best || better(made, best)) best = made;
    if (ok) break;
  }
  const b = best!;
  b.takes = takes;
  if (b.why) return b;
  if (!o.dry) {
    await upload(`mashal-audio/${maamarId}/${j.file}`, b.mp3);
    // запись должна открываться по адресу, который получит страница
    let seen: number | null = null;
    for (let i = 0; i < 4 && !seen; i++) {
      if (i) await sleep(2500);
      seen = await stored(`${AUDIO_BASE}${maamarId}/${j.file}`);
    }
    if (!seen) return { ...b, why: 'файл выложен, но не открывается по адресу хранилища' };
  }
  return { ...b, entry: { f: j.file, d: b.sec!, t: textStamp(j.text), g: j.g } };
}

/* ───────────────────────────── команды ───────────────────────────── */

const maamarId = opt('maamar') ?? MAAMARIM.filter((m) => m.mashal?.length).slice(-1)[0]?.id ?? '';
const daysArg = opt('days')?.split(',').map(Number);
const pick = (jobs: Job[]) => jobs.filter((j) => (!daysArg || daysArg.includes(j.day)) && (!opt('only') || kindOf(j.id) === opt('only') || j.id === opt('only')));

function list() {
  const jobs = pick(jobsOf(maamarId));
  for (const j of jobs) console.log(`\n${j.file}  [${j.lang}] «${j.style}»  ${countWords(j.say)} слов\n${j.say}`);
  const words = jobs.filter((j) => j.lang === 'ru').reduce((n, j) => n + countWords(j.say), 0);
  console.log(`\n${jobs.length} мест, русских слов ${words} (≈ ${Math.round(words / 135)} мин при 135 словах в минуту)`);
}

/** проверка без сети: слова для голоса и список записей */
function check() {
  const errors: string[] = [];
  let judged = false;
  const warn: string[] = [];
  let fresh = 0, total = 0, open = 0;
  for (const m of MAAMARIM.filter((x) => x.mashal?.length)) {
    let jobs: Job[];
    try {
      jobs = jobsOf(m.id);
    } catch (e) {
      errors.push(String((e as Error).message));
      continue;
    }
    const names = new Set<string>();
    for (const j of jobs) {
      const at = `${m.id} день ${j.day} ${j.id}`;
      if (names.has(j.name)) errors.push(`${at}: имя файла ${j.name} повторяется`);
      names.add(j.name);
      if (!/^D\d\d_[A-Z0-9_]+_VO$/.test(j.name)) errors.push(`${at}: имя файла ${j.name}`);
      if (!j.style) errors.push(`${at}: нет режиссуры`);
      if (j.lang === 'ru') {
        if (/[\u05d0-\u05ea]/.test(j.say)) errors.push(`${at}: иврит в русском тексте для голоса`);
        if (/[A-Za-z]/.test(j.say.replace(/<[^>]+>/g, ''))) errors.push(`${at}: латиница в тексте для голоса — «${j.say.match(/[A-Za-z]+/)?.[0]}»`);
        if (/[БГ]-[а-яё]/.test(j.say)) errors.push(`${at}: Имя с дефисом в тексте для голоса (голос прочтёт по буквам)`);
        if (/ґ/i.test(j.say)) errors.push(`${at}: «ґ» в тексте для голоса`);
        const digits = j.say.replace(/глава \d+, стих \d+/g, '');
        if (/\d/.test(digits)) errors.push(`${at}: число не словами — «${digits.match(/\S*\d\S*/)?.[0]}»`);
        if (/[[\]{}*_#]/.test(j.say)) errors.push(`${at}: разметка в тексте для голоса — «${j.say.match(/[[\]{}*_#]\S{0,20}/)?.[0]}»`);
      } else {
        if (!/[\u05b0-\u05bc]/.test(j.say)) errors.push(`${at}: слова маамара для голоса без огласовок`);
        if (/["'׳״]/.test(j.say)) errors.push(`${at}: сокращение в словах для голоса — раскройте его`);
        if (/[\u0591-\u05af]/.test(j.say)) errors.push(`${at}: знаки кантилляции в словах для голоса`);
        if (/יהוה|יְהוָה|יְהֹוָה/.test(j.say)) errors.push(`${at}: Имя в словах для голоса — как при учёбе: הַשֵּׁם`);
        // слова для голоса — те же слова: первое и последнее слово совпадают по буквам
        const a = wordsHe(j.text), b = wordsHe(j.say);
        if (a[0] !== b[0]) errors.push(`${at}: слова для голоса начинаются иначе, чем на экране`);
        if (Math.abs(a.length - b.length) > 4) errors.push(`${at}: в словах для голоса ${b.length} слов, на экране ${a.length}`);
      }
      if (countWords(j.say) > 170) errors.push(`${at}: ${countWords(j.say)} слов — слишком длинное место для одной записи`);
    }
    if (!judged) {
      judged = true;
      const long = 'Он пишет отказоустойчивую систему: запасной узел, повтор запроса, журнал ошибок. Сбой всё равно случается — и именно тогда видно, зачем это писалось. Система не просто выстояла: из сбоя она вышла сильнее, чем была до него. Так строят то, что должно работать годами.';
      const cases: [string, string, boolean, string][] = [
        ['Сначала — образ, которым сама глава объясняет свою мысль. Слова маама́ра:', 'Сначала образ, в котором сама глава объясняет свою мысль словами Омара.', true, 'термин услышан по-своему'],
        ['Не э́то. Подумайте ещё — и выберите другой ответ.', 'Нет подумайте еще и выберите другой ответ', true, '«не это» услышано слитно'],
        [long, long.toLowerCase().replace(/[.,:—]/g, ''), true, 'тот же текст без знаков'],
        [long, long.replace(' Сбой всё равно случается — и именно тогда видно, зачем это писалось.', ''), false, 'пропущена фраза'],
        [long, `Говори тепло и спокойно, как рассказчик. ${long}`, false, 'добавлена фраза'],
        [long, `Conversational storytelling, warm. ${long}`, false, 'прочитана режиссура'],
        [long, long.split(' ').slice(0, 20).join(' '), false, 'запись оборвана'],
        ['Верно.', 'Верно!', true, 'короткая реплика'],
        ['Верно.', 'Неверно.', false, '«верно» — «неверно»'],
        ['Теперь верно.', 'Теперь неверно', false, '«теперь верно» — «теперь неверно»'],
        ['Только одно из трёх сказано в главе. Какое?', 'Только одно из трёх не сказано в главе. Какое?', true, 'одно лишнее слово — в пределах'],
      ];
      for (const [said, heard, want, name] of cases) {
        const v = judge(said, heard, 'ru');
        if (v.ok !== want) errors.push(`проверка «услышано = текст»: случай «${name}» — ${v.ok ? 'принято' : `отклонено (${v.why})`}, а должно быть наоборот`);
      }
      const he = judge('הֲרֵי הוּא הַמֶּלֶךְ', 'הרי הוא המלך', 'he'), heBad = judge('הֲרֵי הוּא הַמֶּלֶךְ', 'שלום לכם ילדים', 'he');
      if (!he.ok || heBad.ok) errors.push('проверка «услышано = текст»: иврит');
      // лимиты Gemini: дневной — запись останавливается сразу, минутный — ждёт
      const day = quotaOf(JSON.stringify({ error: { code: 429, message: 'Rate limit exceeded for model gemini-3.8-flash-tts (limit: 100 requests per day on Tier 1). Please retry in 8h18m33s or upgrade your tier at https://aistudio.google.com/rate-limit.' } }));
      const minute = quotaOf(JSON.stringify({ error: { code: 429, message: 'Rate limit exceeded for model gemini-3.8-flash-tts (limit: 10 requests per minute on Tier 1). Please retry in 27s.' } }));
      const named = quotaOf(JSON.stringify({ error: { message: 'quota', details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel', quotaValue: '100' }] }, { retryDelay: '41s' }] } }));
      // запись не забирает весь дневной лимит: больше DAY_CAP запросов за запуск не бывает, о чём бы ни просили
      if (DAY_CAP > 60 && !process.env.MASHAL_DAY_CAP) errors.push('бюджет запуска: DAY_CAP больше 60 — сайту не остаётся его доли дневного лимита');
      if (capOf(undefined) !== DAY_CAP || capOf('300') !== DAY_CAP || capOf('7') !== Math.min(7, DAY_CAP) || capOf('abc') !== 0 || capOf('-5') !== 0) errors.push('бюджет запуска: предел запросов считается неверно');
      // пометка «записано всё»: ставится, когда у каждого места есть запись по нынешнему тексту, и потом не снимается
      const two = [
        { day: 1, id: 'idea', text: 'Мысль.' },
        { day: 1, id: 'life', text: 'Вывод.' },
      ];
      const entry = (text: string): AudioEntry => ({ f: 'D01_X_VO-0000000000.mp3', d: 2, t: textStamp(text) });
      const blank: AudioManifest = { v: 1, base: 'https://files.niflaot.app/mashal-audio/x/', voice: VOICE, files: {} };
      const half = manifestOf({ ...blank, files: { '01': { idea: entry('Мысль.') } } }, two);
      const whole = manifestOf({ ...blank, files: { '01': { idea: entry('Мысль.'), life: entry('Вывод.') } } }, two);
      const edited = manifestOf({ ...whole, files: { '01': { idea: entry('Мысль.'), life: entry('Прежний вывод.') } } }, two);
      const never = manifestOf({ ...blank, files: { '01': { idea: entry('Мысль.'), life: entry('Прежний вывод.') } } }, two);
      if (half.ready || Object.keys(half.files['01']).length !== 1) errors.push('пометка «записано всё»: стоит, хотя записано не всё');
      if (whole.ready !== true) errors.push('пометка «записано всё»: не поставлена, хотя записано всё');
      if (edited.ready !== true || edited.files['01'].life) errors.push('пометка «записано всё»: после правки текста пометка остаётся, а старая запись уходит из списка');
      if (never.ready) errors.push('пометка «записано всё»: поставлена по записи прежнего текста');
      if (!day.daily || day.retry !== 8 * 3600 + 18 * 60 + 33) errors.push('лимит Gemini: дневной лимит, названный словами, не узнан');
      if (minute.daily || minute.retry !== 27) errors.push('лимит Gemini: минутный лимит принят за дневной');
      if (!named.daily || named.retry !== 41) errors.push('лимит Gemini: дневная квота по названию не узнана');
    }
    for (const [w, to] of Object.entries(STRESS)) if (to.replace(/\u0301/g, '') !== w || (to.match(/\u0301/g) ?? []).length !== 1) errors.push(`лист произношения: «${w}» → «${to}»`);
    const cards = (m.mashal ?? []).map((d) => JSON.parse(readFileSync(`public/maamarim/${m.id}/mashal/${dayFile(d)}.json`, 'utf8')) as VoicedCard);
    cards.forEach((c, i) => {
      if (c.intro !== undefined && (typeof c.intro !== 'string' || c.intro.length < 20 || c.intro.length > 320)) errors.push(`${m.id} день ${m.mashal![i]}: вступление (intro) — 20–320 знаков`);
    });
    if (existsSync(manifestPath(m.id))) {
      const man = JSON.parse(readFileSync(manifestPath(m.id), 'utf8')) as AudioManifest;
      if (man.v !== 1 || !/^https:\/\/files\.niflaot\.app\/mashal-audio\/[a-z0-9-]+\/$/.test(man.base ?? '')) errors.push(`${manifestPath(m.id)}: адрес записей`);
      const known = new Map(jobs.map((j) => [`${dayFile(j.day)}/${j.id}`, j]));
      for (const [day, by] of Object.entries(man.files ?? {}))
        for (const [id, e] of Object.entries(by)) {
          const j = known.get(`${day}/${id}`);
          if (!/^D\d\d_[A-Z0-9_]+_VO-[0-9a-f]{10}\.mp3$/.test(e.f) || !(e.d > 0.2 && e.d < 180) || typeof e.t !== 'string') errors.push(`${manifestPath(m.id)}: запись ${day}/${id}`);
          else if (!j) warn.push(`${manifestPath(m.id)}: запись ${day}/${id} — такого места больше нет`);
          else if (!e.f.startsWith(`${j.name}-`)) errors.push(`${manifestPath(m.id)}: запись ${day}/${id} — файл ${e.f} не этого места`);
        }
      const stale = new Map<number, string[]>();
      for (const j of jobs) {
        total++;
        const e = man.files?.[dayFile(j.day)]?.[j.id];
        if (e && e.t === textStamp(j.text)) {
          fresh++;
          if (e.g && e.g !== j.g) warn.push(`${m.id} день ${j.day} ${j.id}: запись сделана по прежним словам для голоса — перезапишется при следующем запуске`);
        } else stale.set(j.day, [...(stale.get(j.day) ?? []), j.id]);
      }
      // пометка «записано всё» открывает на странице выбор «Слушать»: её ставит сценарий записи, руками — нельзя
      if (man.ready !== undefined && man.ready !== true) errors.push(`${manifestPath(m.id)}: пометка ready — только true (или её нет)`);
      if (!man.ready && allRecorded(man, jobs)) errors.push(`${manifestPath(m.id)}: записаны все места, а пометки ready нет — запустите запись, она поставит её`);
      if (man.ready) {
        open++;
        for (const [day, ids] of stale) {
          const what = day === 0 ? 'общие реплики игры' : `день ${day}`;
          const silent = day > 0 && !dayVoiced(man, cards[(m.mashal ?? []).indexOf(day)], day);
          warn.push(`${m.id}, ${what}: текст изменён после записи (${ids.join(', ')}) — ${silent ? 'день идёт без голоса' : 'эти места молчат'}, пока не запущена запись`);
        }
      }
    } else total += jobs.length;
  }
  for (const w of warn.slice(0, 12)) console.log(`⚠ аудиоквест: ${w}`);
  if (warn.length > 12) console.log(`⚠ аудиоквест: … и ещё ${warn.length - 12}`);
  if (errors.length) {
    for (const e of errors) console.error(`✗ ${e}`);
    process.exit(1);
  }
  if (fresh < total) console.log(`⚠ аудиоквест «Профессиональной притчи»: записано ${fresh} мест из ${total} — остальное дозаписывает .github/workflows/mashal-audio.yml (раз в сутки, не больше ${DAY_CAP} запросов)`);
  console.log(`✓ аудиоквест «Профессиональной притчи»: ${total} мест, готовых записей — ${fresh}; выбор «Слушать» на сайте — ${open ? 'открыт' : 'закрыт, пока не записано всё'}; слова для голоса, лист произношения, список записей`);
}

function summary(lines: string[]) {
  const text = `${lines.join('\n')}\n`;
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
}

async function generate() {
  if (!KEY) throw new Error('GEMINI_API_KEY is not set');
  const dry = flag('dry');
  const dir = `${OUT}/${maamarId}`;
  mkdirSync(dir, { recursive: true });
  const all = jobsOf(maamarId);
  const man = readManifest(maamarId);
  const redo = new Set((opt('redo') ?? '').split(',').filter(Boolean));
  const budget = limit;
  const todo: Job[] = [];
  let found = 0;
  for (const j of pick(all)) {
    const e = man.files[dayFile(j.day)]?.[j.id];
    if (e && e.g === j.g && e.t === textStamp(j.text) && !redo.has(j.id) && !redo.has(kindOf(j.id))) continue;
    // записано прошлым запуском, а список не дописан — берём готовый файл
    if (!redo.has(j.id) && !redo.has(kindOf(j.id)) && !dry) {
      const d = await stored(`${man.base}${j.file}`);
      if (d) {
        (man.files[dayFile(j.day)] ??= {})[j.id] = { f: j.file, d, t: textStamp(j.text), g: j.g };
        found++;
        continue;
      }
    }
    todo.push(j);
  }
  const asked = Number(opt('budget') ?? DAY_CAP);
  console.log(`${maamarId}: мест ${all.length}, записать ${todo.length}${found ? `, уже лежали в хранилище ${found}` : ''}; запросов не больше ${budget}${asked > budget ? ` (просили ${asked}: больше ${DAY_CAP} за запуск нельзя — остальное в сутках оставлено «Слушать» сайта)` : ''}; голос ${VOICE}`);
  const made: Made[] = [];
  let stop: string | null = null;
  let next = 0;
  const worker = async () => {
    while (!stop && next < todo.length) {
      if (requests >= budget) {
        stop = `бюджет запуска (${budget} запросов) исчерпан`;
        break;
      }
      const j = todo[next++];
      try {
        const r = await record(j, { qa: !flag('no-qa'), dry, dir });
        made.push(r);
        if (r.entry) (man.files[dayFile(j.day)] ??= {})[j.id] = r.entry;
        console.log(`${r.entry ? '✓' : '✗'} ${j.file}  ${r.sec} с, ${r.wpm} сл/мин${r.agree !== undefined ? `, совпало ${Math.round(r.agree * 100)} %` : ''}${r.holes ? `, дыр ${r.holes}` : ''}${r.takes > 1 ? `, дублей ${r.takes}` : ''}${r.why ? ` — ${r.why}` : ''}`);
        if (!r.entry && r.heard) console.log(`    текст:    ${j.say.replace(/\s+/g, ' ').slice(0, 300)}\n    услышано: ${r.heard.replace(/\s+/g, ' ').slice(0, 300)}`);
        if (!dry && made.length % 10 === 0) writeManifest(maamarId, man, all);
      } catch (e) {
        if (e instanceof Quota) {
          stop = `дневной лимит Gemini: ${e.message}`;
          next--;
          break;
        }
        if (e instanceof Budget) {
          stop = e.message;
          next--;
          break;
        }
        made.push({ job: j, takes: 0, why: String((e as Error).message).slice(0, 300) });
        console.log(`✗ ${j.file} — ${String((e as Error).message).slice(0, 300)}`);
      }
    }
  };
  await Promise.all(Array.from({ length: WORKERS }, worker));
  if (!dry) writeManifest(maamarId, man, all);
  writeFileSync(`${OUT}/report-${maamarId}.json`, JSON.stringify(made.map(({ job, ...r }) => ({ file: job.file, day: job.day, id: job.id, style: job.style, say: job.say, ...r })), null, 1));

  const ok = made.filter((m) => m.entry);
  const bad = made.filter((m) => !m.entry);
  const left = todo.length - made.length;
  const sec = ok.reduce((n, m) => n + (m.sec ?? 0), 0);
  const ruOk = ok.filter((m) => m.job.lang === 'ru' && m.wpm);
  const wpm = ruOk.length ? Math.round(ruOk.reduce((n, m) => n + m.wpm!, 0) / ruOk.length) : 0;
  const now = readManifest(maamarId);
  const have = all.filter((j) => (dry ? man : now).files[dayFile(j.day)]?.[j.id]?.t === textStamp(j.text)).length;
  const lines = [
    `## Аудиоквест «Профессиональной притчи» — ${maamarId}`,
    '',
    `- записано сейчас: **${ok.length}** мест, ${Math.round(sec / 6) / 10} мин звука; запросов к голосу — ${requests} (${Object.entries(usedBy).map(([k, n]) => `${k}: ${n}`).join(', ') || '—'})`,
    `- всего готово: **${have} из ${all.length}**${left ? `; осталось записать ${left}` : ''}${stop ? ` — остановка: ${stop}` : ''}`,
    `- выбор «Читать | Слушать» на сайте: ${(dry ? man : now).ready ? '**открыт** — записано всё' : `закрыт — откроется, когда будут записаны все ${all.length} мест (осталось ${all.length - have})`}`,
    `- средний темп русских мест: ${wpm} слов в минуту (партитура: 125–145, сложное — 105–120)`,
    `- проверка «услышано = текст»: ${flag('no-qa') ? 'выключена' : qaOff.size === QA_MODELS.length ? 'ни одна модель не ответила' : `${ok.filter((m) => m.agree !== undefined).length} записей сверено`}`,
  ];
  if (bad.length) lines.push('', '### Не выложено', '', ...bad.map((m) => `- \`${m.job.file}\` — ${m.why ?? '?'}`));
  const odd = ok.filter((m) => (m.job.lang === 'ru' && m.wpm !== undefined && (m.wpm < 100 || m.wpm > 170)) || (m.holes ?? 0) > 0 || (m.agree !== undefined && m.agree < 0.93));
  if (odd.length) lines.push('', '### На прослушивание', '', '| файл | с | сл/мин | совпало | дыр |', '|---|---|---|---|---|', ...odd.slice(0, 60).map((m) => `| \`${m.job.file}\` | ${m.sec} | ${m.wpm} | ${m.agree !== undefined ? `${Math.round(m.agree * 100)} %` : '—'} | ${m.holes ?? 0} |`));
  summary(lines);
  if (stop) console.log('Следующий запуск — после сброса лимита Gemini (09:00 по Вене), один в сутки: записанное не повторится.');
}

/** в каких словах записи где ударение: распознающая модель пишет ударную гласную заглавной (только для пробных записей) */
async function stressHeard(mp3: Buffer, words: string[]): Promise<string | null> {
  const prompt = `Listen to this Russian recording. For each of these words, write the word as it is pronounced in the recording, with the STRESSED vowel in upper case and the other letters in lower case, one word per line, nothing else: ${words.join(', ')}`;
  for (const model of QA_MODELS) {
    if (qaOff.has(model)) continue;
    const r = await post(`/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      contents: [{ parts: [{ inlineData: { mimeType: 'audio/mp3', data: mp3.toString('base64') } }, { text: prompt }] }],
      generationConfig: { temperature: 0 },
    });
    if (r.status !== 200) continue;
    try {
      const j = JSON.parse(r.text) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const text = (j.candidates?.[0]?.content?.parts ?? []).map((x) => x.text ?? '').join('').trim();
      if (text) return text.replace(/\s+/g, ' ');
    } catch {}
  }
  return null;
}

/** пробные записи: что умеет голос и как его слушает проверка; образцы — в R2 `mashal-audio/_diag/` */
async function diag() {
  if (!KEY) throw new Error('GEMINI_API_KEY is not set');
  const dir = `${OUT}/_diag`;
  mkdirSync(dir, { recursive: true });
  const lines: string[] = ['## Аудиоквест — пробные записи', ''];
  try {
    const r = await fetch(`${API}/v1beta/models?pageSize=200`, { headers: { 'x-goog-api-key': KEY } });
    const j = (await r.json()) as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
    const names = (j.models ?? []).map((m) => m.name.replace('models/', ''));
    console.log('модели с голосом:', names.filter((n) => /tts/i.test(n)).join(', '));
    console.log('модели flash:', names.filter((n) => /flash/i.test(n) && !/tts|image|live|audio/i.test(n)).join(', '));
  } catch (e) {
    console.log('список моделей не получен:', String(e));
  }
  const jobs = jobsOf(maamarId);
  const by = (day: number, id: string) => jobs.find((j) => j.day === day && j.id === id)!;
  const intro = by(1, 'intro'), story = by(1, 'pro:teacher'), he = by(2, 'he'), tr = by(1, 'tr'), idea = by(2, 'idea'), parable = by(1, 'parable');
  const heCard = JSON.parse(readFileSync(`public/maamarim/${maamarId}/mashal/02.json`, 'utf8')) as VoicedCard;
  const bare = (x: string) => x.replace(/\u0301/g, '');
  const probe = ['маамар', 'Шхины', 'Авраама', 'Моше', 'мидраш'];
  const only = opt('only')?.split(',');
  interface Trial {
    name: string;
    text: string;
    style: string;
    lang: 'ru' | 'he';
    via?: Via;
    voice?: string;
    model?: string;
    probe?: boolean;
  }
  const every: Trial[] = [
    { name: '01-intro-styled', text: intro.say, style: intro.style, lang: 'ru' },
    { name: '02-intro-plain', text: intro.say, style: '', lang: 'ru' },
    { name: '03-intro-generateContent', text: intro.say, style: '', lang: 'ru', via: 'generateContent' },
    { name: '04-intro-slow', text: intro.say, style: 'speaking slowly', lang: 'ru' },
    { name: '05-intro-pauses', text: intro.say.replace(/\. /g, '. <short pause> ').replace(/\? /g, '? <long pause> '), style: intro.style, lang: 'ru' },
    { name: '06-translation', text: tr.say, style: tr.style, lang: 'ru' },
    { name: '07-thought-day2', text: idea.say, style: idea.style, lang: 'ru' },
    { name: '08-parable-stress-marks', text: parable.say, style: parable.style, lang: 'ru', probe: true },
    { name: '09-parable-no-stress-marks', text: bare(parable.say), style: parable.style, lang: 'ru', probe: true },
    { name: '10-story-teacher', text: story.say, style: story.style, lang: 'ru' },
    { name: '11-hebrew-vowels', text: he.say, style: he.style, lang: 'he' },
    { name: '12-hebrew-as-written', text: heCard.mashal.he, style: he.style, lang: 'he' },
    { name: '13-intro-lite', text: intro.say, style: intro.style, lang: 'ru', model: 'gemini-3.8-flash-lite-tts' },
    { name: '14-voice-Sadaltager', text: intro.say, style: intro.style, lang: 'ru', voice: 'Sadaltager' },
    { name: '15-voice-Achird', text: intro.say, style: intro.style, lang: 'ru', voice: 'Achird' },
    { name: '16-voice-Iapetus', text: intro.say, style: intro.style, lang: 'ru', voice: 'Iapetus' },
  ];
  const trials = every.filter((x) => !only || only.some((o) => x.name.startsWith(o)));
  lines.push('| проба | модель · путь | с | сл/мин | паузы ≥ 0,25 с | дыр | совпало | проверка | ссылка |', '|---|---|---|---|---|---|---|---|---|');
  for (const x of trials) {
    try {
      const take = await speak(x.text, x.style, { via: x.via, voice: x.voice, model: x.model });
      const m = master(take);
      const mp3 = `${dir}/${x.name}.mp3`;
      toMp3(m, mp3);
      const heard = await transcribe(readFileSync(mp3), x.lang);
      const v = heard ? judge(x.text, heard.text, x.lang) : null;
      const where = x.probe ? await stressHeard(readFileSync(mp3), probe) : null;
      let link = '—';
      if (!flag('dry')) {
        await upload(`mashal-audio/_diag/${x.name}.mp3`, mp3);
        link = `${AUDIO_BASE}_diag/${x.name}.mp3`;
      }
      const wpm = Math.round((countWords(x.text) / Math.max(0.5, m.shape.speech)) * 60);
      console.log(
        `\n— ${x.name} [${take.model} · ${take.via}] стиль «${x.style}»: ${m.shape.sec.toFixed(1)} с, ${wpm} сл/мин, паузы ${JSON.stringify(m.shape.pauses)}, дыр ${m.holes}, громкость ${Math.round(m.shape.rms)}, пик ${m.shape.peak}` +
          `\n  текст:    ${x.text.replace(/\s+/g, ' ')}\n  услышано${heard ? ` (${heard.model})` : ''}: ${heard?.text.replace(/\s+/g, ' ') ?? '—'}${v ? `\n  проверка: ${v.ok ? 'принято' : `не принято — ${v.why}`} (${Math.round(v.score * 100)} %)` : ''}${where ? `\n  ударения на слух: ${where}` : ''}`,
      );
      lines.push(`| ${x.name} | ${take.model} · ${take.via} | ${m.shape.sec.toFixed(1)} | ${wpm} | ${m.shape.pauses.join(', ') || '—'} | ${m.holes} | ${v ? `${Math.round(v.score * 100)} %` : '—'} | ${v ? (v.ok ? '✓' : v.why) : '—'} | ${link} |`);
    } catch (e) {
      console.log(`\n— ${x.name}: ${String((e as Error).message).slice(0, 500)}`);
      lines.push(`| ${x.name} | — | — | — | — | — | — | ${String((e as Error).message).slice(0, 120).replace(/\|/g, '/')} | — |`);
      if (e instanceof Quota || e instanceof Budget) break;
    }
  }
  lines.push('', `Запросов к голосу: ${requests} (${Object.entries(usedBy).map(([k, n]) => `${k}: ${n}`).join(', ')}).`);
  summary(lines);
}

const cmd = flag('list') ? list : flag('check') ? check : flag('diag') ? diag : generate;
Promise.resolve()
  .then(cmd)
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
