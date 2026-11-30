/**
 * Сидур со звуком (владелец, 30.11.2026: записи thetalkingsiddur.com — «автор разрешил брать записи»; копия в R2).
 * Какая запись к какому месту текста — public/reading/siddur/audio.json (собирает `scripts/siddur-audio.py`): у записи — начало `a`
 * и конец `e` (раздел, строка, номер слова в строке выгрузки; конец не входит, null — до конца молитвы), длина `d` и паузы чтеца `p`.
 * Слова записи раскладываются по времени здесь, на странице: страница знает, какие вставки сегодня видны и какие части — только
 * в миньяне (их в записях нет). Раскладка — по паузам: каждая пауза привязывается к ближайшему промежутку между словами (со знаком
 * препинания — охотнее), между паузами слова идут по числу букв. Это не разметка по слуху — подсветка примерная.
 */
import type { Prayer } from './siddur';

export interface Recording {
  /** имя файла в R2 (`<id>.mp3`) */
  id: string;
  /** длина, с */
  d: number;
  a: [number, number, number];
  e: [number, number, number] | null;
  /** паузы [начало, конец], с */
  p: [number, number][];
}
export interface SiddurAudio {
  base: string;
  source: string;
  files: Record<string, string>;
  prayers: Partial<Record<Prayer, Recording[]>>;
}

/** раздел, строка и номер слова — одним числом, по порядку текста */
export const textPos = (section: number, line: number, word: number) => section * 1e7 + line * 1e4 + word;

let cache: Promise<SiddurAudio | null> | null = null;
export function loadSiddurAudio(): Promise<SiddurAudio | null> {
  cache ??= fetch('/reading/siddur/audio.json')
    .then((r) => (r.ok ? (r.json() as Promise<SiddurAudio>) : null))
    .catch(() => null);
  return cache;
}

export interface AudioWord {
  i: number;
  pos: number;
  he: string;
  gap: string;
}
/** запись и её слова на странице: номера слов (i) и время начала каждого, с */
export interface Track {
  src: string;
  d: number;
  words: number[];
  t: number[];
}

const letters = (he: string) => he.replace(/[^א-ת]/g, '').length;

/** Слова записи по времени: паузы — к промежуткам между словами, между ними — по числу букв. */
export function layWords(words: AudioWord[], d: number, pauses: [number, number][]): number[] {
  const n = words.length;
  if (!n) return [];
  const weight = words.map((w) => letters(w.he) + 1);
  const total = weight.reduce((a, b) => a + b, 0);
  // речь — время без пауз; где стояло бы начало слова k, если читать ровно
  const first = pauses.length && pauses[0][0] < 0.05 ? pauses[0][1] : 0;
  const inner = pauses.filter(([s, e]) => s > first + 0.05 && e < d - 0.05);
  const last = pauses.length && pauses.at(-1)![1] > d - 0.05 ? pauses.at(-1)![0] : d;
  const speech = Math.max(0.1, last - first - inner.reduce((a, [s, e]) => a + (e - s), 0));
  const cum: number[] = [];
  let acc = 0;
  for (const w of weight) {
    cum.push((acc / total) * speech);
    acc += w;
  }
  // каждая пауза — к промежутку перед словом k (k по возрастанию)
  const anchors: { k: number; s: number; e: number }[] = [];
  let spoken = 0;
  let prev = first;
  let lastK = 0;
  for (const [s, e] of inner) {
    spoken += s - prev;
    prev = e;
    const span = Math.max(3, Math.round(n * 0.08));
    let best = -1;
    let score = Infinity;
    for (let k = lastK + 1; k < n; k++) {
      const off = Math.abs(cum[k] - spoken);
      if (cum[k] - spoken > (speech / n) * span) break;
      const punct = /[:.,;]/.test(words[k - 1].gap) ? 0.5 : 1;
      if (off * punct < score) {
        score = off * punct;
        best = k;
      }
    }
    if (best > 0 && Math.abs(cum[best] - spoken) <= (speech / n) * span) {
      anchors.push({ k: best, s, e });
      lastK = best;
    }
  }
  // между опорами — по буквам
  const t = new Array<number>(n);
  const pieces = [{ k: 0, from: first }, ...anchors.map((x) => ({ k: x.k, from: x.e }))];
  pieces.forEach((piece, j) => {
    const to = j + 1 < pieces.length ? anchors[j].s : last;
    const end = j + 1 < pieces.length ? pieces[j + 1].k : n;
    const sum = weight.slice(piece.k, end).reduce((a, b) => a + b, 0) || 1;
    let at = piece.from;
    for (let k = piece.k; k < end; k++) {
      t[k] = at;
      at += ((to - piece.from) * weight[k]) / sum;
    }
  });
  return t.map((x) => Math.round(x * 100) / 100);
}

/** Записи молитвы на этой странице: слова из [a, e), кроме частей миньяна; без слов — записи нет. */
export function tracksOf(audio: SiddurAudio, prayer: Prayer, words: AudioWord[], skip: (i: number) => boolean): Track[] {
  const out: Track[] = [];
  for (const r of audio.prayers[prayer] ?? []) {
    const a = textPos(...r.a);
    const e = r.e ? textPos(...r.e) : Infinity;
    const own = words.filter((w) => w.pos >= a && w.pos < e && !skip(w.i));
    if (!own.length) continue;
    out.push({ src: `${audio.base}${r.id}.mp3`, d: r.d, words: own.map((w) => w.i), t: layWords(own, r.d, r.p) });
  }
  return out;
}

/** Где в записях слово i: номер записи и время; слова без записи — следующая запись после него. */
export function findWord(tracks: Track[], i: number): { track: number; time: number } | null {
  for (let k = 0; k < tracks.length; k++) {
    const at = tracks[k].words.indexOf(i);
    if (at >= 0) return { track: k, time: tracks[k].t[at] };
  }
  const next = tracks.findIndex((tr) => tr.words[0] > i);
  return next >= 0 ? { track: next, time: 0 } : null;
}

/** Какое слово звучит в момент time записи. */
export function wordAt(track: Track, time: number): number {
  let lo = 0;
  let hi = track.t.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (track.t[mid] <= time) lo = mid;
    else hi = mid - 1;
  }
  return track.words[lo];
}
