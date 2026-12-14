/**
 * «Весёлый паровозик — к хедеру» (владелец, 14.12.2026: «приложение для обучения ребёнка перед внесением в хедер»; прислал
 * свой HTML «Весёлый паровозик» и задание): ребёнок 3 лет учит Алеф-Бет и два стиха церемонии Хахнасат ле-хедер —
 * «Тора цива лану Моше» (Дварим 33:4) и первый стих Ваикра (1:1); отдельно — просьба «Тора теґе эмунати».
 * Здесь — только данные и правила (без React): буквы, стихи по кусочкам, интервальное повторение, план дня, награды.
 * Страница — src/components/ChederPage.tsx, голос — src/core/chederSpeech.ts.
 */

export type L3 = Record<'ru' | 'en' | 'de', string>;
const T = (ru: string, en: string, de: string): L3 => ({ ru, en, de });

/* ───────── Алеф-Бет: буква, название (для голоса), слово-пример и картинка ───────── */

export interface ChLetter {
  he: string;
  /** название буквы на иврите — его говорит голос и видит ребёнок */
  name: string;
  word: string;
  emoji: string;
  tr: L3;
}

export const CH_LETTERS: ChLetter[] = [
  { he: 'א', name: 'אָלֶף', word: 'אַרְיֵה', emoji: '🦁', tr: T('лев', 'lion', 'Löwe') },
  { he: 'ב', name: 'בֵּית', word: 'בַּיִת', emoji: '🏠', tr: T('дом', 'house', 'Haus') },
  { he: 'ג', name: 'גִּימֶל', word: 'גָּמָל', emoji: '🐫', tr: T('верблюд', 'camel', 'Kamel') },
  { he: 'ד', name: 'דָּלֶת', word: 'דָּג', emoji: '🐟', tr: T('рыбка', 'fish', 'Fisch') },
  { he: 'ה', name: 'הֵא', word: 'הַר', emoji: '⛰️', tr: T('гора', 'mountain', 'Berg') },
  { he: 'ו', name: 'וָו', word: 'וֶרֶד', emoji: '🌹', tr: T('роза', 'rose', 'Rose') },
  { he: 'ז', name: 'זַיִן', word: 'זַיִת', emoji: '🫒', tr: T('олива', 'olive', 'Olive') },
  { he: 'ח', name: 'חֵית', word: 'חַלָּה', emoji: '🍞', tr: T('хала', 'challah', 'Challa') },
  { he: 'ט', name: 'טֵית', word: 'טָוָס', emoji: '🦚', tr: T('павлин', 'peacock', 'Pfau') },
  { he: 'י', name: 'יוּד', word: 'יָד', emoji: '✋', tr: T('рука', 'hand', 'Hand') },
  { he: 'כ', name: 'כַּף', word: 'כּוֹכָב', emoji: '⭐', tr: T('звезда', 'star', 'Stern') },
  { he: 'ל', name: 'לָמֶד', word: 'לֵב', emoji: '❤️', tr: T('сердце', 'heart', 'Herz') },
  { he: 'מ', name: 'מֵם', word: 'מַיִם', emoji: '💧', tr: T('вода', 'water', 'Wasser') },
  { he: 'נ', name: 'נוּן', word: 'נֵר', emoji: '🕯️', tr: T('свеча', 'candle', 'Kerze') },
  { he: 'ס', name: 'סָמֶךְ', word: 'סֵפֶר', emoji: '📖', tr: T('книга', 'book', 'Buch') },
  { he: 'ע', name: 'עַיִן', word: 'עָנָן', emoji: '☁️', tr: T('облако', 'cloud', 'Wolke') },
  { he: 'פ', name: 'פֵּא', word: 'פִּיל', emoji: '🐘', tr: T('слон', 'elephant', 'Elefant') },
  { he: 'צ', name: 'צָדִי', word: 'צִפּוֹר', emoji: '🐦', tr: T('птичка', 'bird', 'Vogel') },
  { he: 'ק', name: 'קוּף', word: 'קֶשֶׁת', emoji: '🌈', tr: T('радуга', 'rainbow', 'Regenbogen') },
  { he: 'ר', name: 'רֵישׁ', word: 'רַכֶּבֶת', emoji: '🚂', tr: T('паровозик', 'train', 'Zug') },
  { he: 'ש', name: 'שִׁין', word: 'שֶׁמֶשׁ', emoji: '☀️', tr: T('солнце', 'sun', 'Sonne') },
  { he: 'ת', name: 'תָּו', word: 'תַּפּוּחַ', emoji: '🍎', tr: T('яблоко', 'apple', 'Apfel') },
  { he: 'ך', name: 'כַּף סוֹפִית', word: 'מֶלֶךְ', emoji: '👑', tr: T('царь', 'king', 'König') },
  { he: 'ם', name: 'מֵם סוֹפִית', word: 'יָם', emoji: '🌊', tr: T('море', 'sea', 'Meer') },
  { he: 'ן', name: 'נוּן סוֹפִית', word: 'גַּן', emoji: '🌻', tr: T('сад', 'garden', 'Garten') },
  { he: 'ף', name: 'פֵּא סוֹפִית', word: 'כַּף', emoji: '🥄', tr: T('ложка', 'spoon', 'Löffel') },
  { he: 'ץ', name: 'צָדִי סוֹפִית', word: 'עֵץ', emoji: '🌳', tr: T('дерево', 'tree', 'Baum') },
];

/* ───────── стихи: кусочки (слово или два), фразы из кусочков ───────── */

export interface Chunk {
  /** как написано (Имя — ה׳, как в уроках) */
  he: string;
  /** что говорит голос: Имя — «Ашем», как при учёбе */
  say?: string;
  tr: L3;
}
export interface ChVerse {
  id: 'tora' | 'vayikra' | 'bakasha';
  title: L3;
  /** откуда: Дварим 33:4, Ваикра 1:1 */
  ref: L3;
  /** весь текст — как в источнике (без знаков кантилляции, Имя — ה׳) */
  full: string;
  chunks: Chunk[];
  /** фразы — номера кусочков [с, по] */
  phrases: [number, number][];
  /** перевод всего стиха — для родителей */
  meaning: L3;
  /** основной стих церемонии (просьба — отдельно, не третий стих) */
  main: boolean;
  emoji: string;
}

export const CH_VERSES: ChVerse[] = [
  {
    id: 'tora',
    emoji: '📜',
    main: true,
    title: T('Тора цива', 'Torah tzivah', 'Tora ziwa'),
    ref: T('Дварим 33:4', 'Devarim 33:4', 'Dewarim 33,4'),
    full: 'תּוֹרָה צִוָּה־לָנוּ מֹשֶׁה מוֹרָשָׁה קְהִלַּת יַעֲקֹב',
    chunks: [
      { he: 'תּוֹרָה', tr: T('Тору', 'the Torah', 'die Tora') },
      { he: 'צִוָּה־לָנוּ', tr: T('заповедал нам', 'commanded us', 'hat uns geboten') },
      { he: 'מֹשֶׁה', tr: T('Моше', 'Moshe', 'Mosche') },
      { he: 'מוֹרָשָׁה', tr: T('наследие', 'an inheritance', 'ein Erbe') },
      { he: 'קְהִלַּת', tr: T('общины', 'of the congregation', 'der Gemeinde') },
      { he: 'יַעֲקֹב', tr: T('Яакова', 'of Yaakov', 'Jaakows') },
    ],
    phrases: [
      [0, 2],
      [3, 5],
    ],
    meaning: T(
      'Тору заповедал нам Моше — наследие общины Яакова.',
      'Moshe commanded us the Torah, an inheritance of the congregation of Yaakov.',
      'Die Tora hat uns Mosche geboten, ein Erbe der Gemeinde Jaakows.',
    ),
  },
  {
    id: 'vayikra',
    emoji: '🕊️',
    main: true,
    title: T('Ва-йикра', 'Vayikra', 'Wajikra'),
    ref: T('Ваикра 1:1', 'Vayikra 1:1', 'Wajikra 1,1'),
    full: 'וַיִּקְרָא אֶל־מֹשֶׁה וַיְדַבֵּר ה׳ אֵלָיו מֵאֹהֶל מוֹעֵד לֵאמֹר',
    chunks: [
      { he: 'וַיִּקְרָא', tr: T('и позвал', 'and He called', 'und Er rief') },
      { he: 'אֶל־מֹשֶׁה', tr: T('Моше', 'to Moshe', 'Mosche') },
      { he: 'וַיְדַבֵּר ה׳', say: 'וַיְדַבֵּר הַשֵּׁם', tr: T('и говорил Г-сподь', 'and the L-rd spoke', 'und der Ewige sprach') },
      { he: 'אֵלָיו', tr: T('ему', 'to him', 'zu ihm') },
      { he: 'מֵאֹהֶל', tr: T('из Шатра', 'from the Tent', 'aus dem Zelt') },
      { he: 'מוֹעֵד', tr: T('Собрания', 'of Meeting', 'der Zusammenkunft') },
      { he: 'לֵאמֹר', tr: T('так', 'saying', 'und sagte') },
    ],
    phrases: [
      [0, 1],
      [2, 3],
      [4, 6],
    ],
    meaning: T(
      'И позвал Он Моше, и говорил Г-сподь ему из Шатра Собрания так.',
      'And He called to Moshe, and the L-rd spoke to him from the Tent of Meeting, saying.',
      'Und Er rief Mosche, und der Ewige sprach zu ihm aus dem Zelt der Zusammenkunft und sagte.',
    ),
  },
  {
    id: 'bakasha',
    emoji: '🤲',
    main: false,
    title: T('Просьба «Тора теґе»', 'The request «Torah tehei»', 'Die Bitte «Tora tehe»'),
    ref: T('Шулхан арух ґа-Рав', 'Shulchan Aruch HaRav', 'Schulchan Aruch HaRaw'),
    full: 'תּוֹרָה תְּהֵא אֱמוּנָתִי וְאֵ-ל שַׁ-דַּי בְּעֶזְרָתִי',
    chunks: [
      { he: 'תּוֹרָה', tr: T('Тора', 'the Torah', 'die Tora') },
      { he: 'תְּהֵא', tr: T('будет', 'shall be', 'sei') },
      { he: 'אֱמוּנָתִי', tr: T('моей верой', 'my faith', 'mein Glaube') },
      { he: 'וְאֵ-ל שַׁ-דַּי', say: 'וְקֵל שַׁקַּי', tr: T('и Всемогущий', 'and the Almighty', 'und der Allmächtige') },
      { he: 'בְּעֶזְרָתִי', tr: T('мне в помощь', 'is my help', 'meine Hilfe') },
    ],
    phrases: [
      [0, 2],
      [3, 4],
    ],
    meaning: T(
      'Тора будет моей верой, и Всемогущий — мне в помощь.',
      'The Torah shall be my faith, and the Almighty my help.',
      'Die Tora sei mein Glaube, und der Allmächtige meine Hilfe.',
    ),
  },
];

export const spokenOf = (c: Chunk) => c.say ?? c.he;
export const phraseSay = (v: ChVerse, p: number) => v.chunks.slice(v.phrases[p][0], v.phrases[p][1] + 1).map(spokenOf).join(' ');
export const verseSay = (v: ChVerse) => v.chunks.map(spokenOf).join(' ');

/* ───────── голубка: что она говорит (иврит, просто — и перевод для родителей) ───────── */

export const DOVE = {
  hello: { he: 'שָׁלוֹם! בּוֹא נְשַׂחֵק וְנִלְמַד!', tr: T('Шалом! Давай поиграем и поучимся!', 'Shalom! Let’s play and learn!', 'Schalom! Komm, wir spielen und lernen!') },
  listen: { he: 'הַקְשֵׁב!', tr: T('Послушай!', 'Listen!', 'Hör zu!') },
  you: { he: 'עַכְשָׁו תּוֹרְךָ!', tr: T('Теперь ты!', 'Now your turn!', 'Jetzt du!') },
  together: { he: 'בְּיַחַד!', tr: T('Вместе!', 'Together!', 'Zusammen!') },
  remember: { he: 'אַתָּה זוֹכֵר?', tr: T('А ты помнишь?', 'Do you remember?', 'Weißt du es noch?') },
  self: { he: 'עַכְשָׁו לְבַד!', tr: T('А теперь — сам!', 'Now by yourself!', 'Jetzt ganz allein!') },
  whatNext: { he: 'וּמָה הָלְאָה?', tr: T('А что дальше?', 'And what comes next?', 'Und wie geht es weiter?') },
  letter: { he: 'זוֹ הָאוֹת', tr: T('Это буква', 'This is the letter', 'Das ist der Buchstabe') },
  where: { he: 'אֵיפֹה הָאוֹת', tr: T('Где буква', 'Where is the letter', 'Wo ist der Buchstabe') },
  same: { he: 'אֵיפֹה אוֹתָהּ אוֹת?', tr: T('Где такая же буква?', 'Where is the same letter?', 'Wo ist derselbe Buchstabe?') },
  starts: { he: 'בְּאֵיזוֹ אוֹת מַתְחִיל', tr: T('С какой буквы начинается', 'Which letter begins', 'Mit welchem Buchstaben beginnt') },
  again: { he: 'נְנַסֶּה שׁוּב!', tr: T('Попробуем ещё раз!', 'Let’s try again!', 'Wir versuchen es noch einmal!') },
  thisIs: { he: 'זוֹ', tr: T('Это', 'This is', 'Das ist') },
  whole: { he: 'עַכְשָׁו כָּל הַפָּסוּק!', tr: T('А теперь — весь стих!', 'Now the whole verse!', 'Jetzt der ganze Vers!') },
  rest: { he: 'יָפֶה מְאֹד! אֶפְשָׁר לָנוּחַ.', tr: T('Очень хорошо! Можно отдохнуть.', 'Very good! You can rest now.', 'Sehr gut! Jetzt darfst du ausruhen.') },
  star: { he: 'קִבַּלְתָּ כּוֹכָב!', tr: T('Ты получил звёздочку!', 'You got a star!', 'Du hast einen Stern bekommen!') },
  praise: [
    { he: 'כָּל הַכָּבוֹד!', tr: T('Молодец!', 'Well done!', 'Super gemacht!') },
    { he: 'יָפֶה מְאֹד!', tr: T('Очень красиво!', 'Very nice!', 'Sehr schön!') },
    { he: 'מְצֻיָּן!', tr: T('Отлично!', 'Excellent!', 'Ausgezeichnet!') },
    { he: 'אַלּוּף!', tr: T('Чемпион!', 'Champion!', 'Meister!') },
    { he: 'נֶהֱדָר!', tr: T('Замечательно!', 'Wonderful!', 'Wunderbar!') },
  ],
} as const;

/** все тексты голоса — их сборка кладёт в /tts/he/cheder.json (scripts/prerender.ts): сервер берёт текст только оттуда */
export function chederTexts(): string[] {
  const out = new Set<string>();
  for (const [k, v] of Object.entries(DOVE)) {
    if (k === 'praise') (v as readonly { he: string }[]).forEach((x) => out.add(x.he));
    else out.add((v as { he: string }).he);
  }
  for (const l of CH_LETTERS) {
    out.add(l.name);
    out.add(l.word);
    out.add(`${DOVE.letter.he} ${l.name}`);
    out.add(`${DOVE.where.he} ${l.name}?`);
    out.add(`${DOVE.starts.he} ${l.word}?`);
    out.add(`${DOVE.thisIs.he} ${l.name}.`);
  }
  for (const v of CH_VERSES) {
    v.chunks.forEach((c) => out.add(spokenOf(c)));
    v.phrases.forEach((_, p) => out.add(phraseSay(v, p)));
    out.add(verseSay(v));
  }
  return [...out];
}

/* ───────── память: интервальное повторение ───────── */

/**
 * Элемент: `l:<буква>` — буква, `c:<стих>:<n>` — кусочек, `p:<стих>:<n>` — фраза, `v:<стих>` — весь стих.
 * Запись: [коробка 1–6, день повтора, день последнего занятия] (день — номер дня с 1970-01-01, по часам устройства).
 */
export type Rec = [number, number, number];
export interface ChStore {
  /** звёздочки */
  s: number;
  m: Record<string, Rec>;
  /** дни занятий: {<дата>: сколько занятий} */
  d: Record<string, number>;
  /** весь стих рассказан сам (раз) — станции паровозика */
  st: number;
  /** недели (воскресенье), за которые был праздник */
  wk: string[];
  /** настройки родителя: новых букв за занятие, пауза на повтор (с) */
  o: { n: 1 | 2; pause: 3 | 5 };
}

/** «Сразу — на следующий день — через 3 дня — через неделю — потом раз в неделю»: коробка → дней до повтора */
export const INTERVALS = [0, 1, 3, 7, 7, 7, 7];
export const KNOWN = 3;
const MAX_BOX = 6;

export const dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
export const dayKey = (n: number) => new Date(n * 86400000).toISOString().slice(0, 10);

export const emptyStore = (): ChStore => ({ s: 0, m: {}, d: {}, st: 0, wk: [], o: { n: 1, pause: 5 } });

export function normStore(x: unknown): ChStore {
  const e = emptyStore();
  if (!x || typeof x !== 'object') return e;
  const o = x as Partial<ChStore>;
  const m: Record<string, Rec> = {};
  for (const [k, r] of Object.entries(o.m ?? {}))
    if (Array.isArray(r) && r.length === 3 && r.every((n) => Number.isFinite(n))) m[k] = [Math.max(1, Math.min(MAX_BOX, r[0])), r[1], r[2]];
  return {
    s: Number.isFinite(o.s) ? Math.max(0, Number(o.s)) : 0,
    m,
    d: o.d && typeof o.d === 'object' ? o.d : {},
    st: Number.isFinite(o.st) ? Number(o.st) : 0,
    wk: Array.isArray(o.wk) ? o.wk.filter((w) => typeof w === 'string') : [],
    o: { n: o.o?.n === 2 ? 2 : 1, pause: o.o?.pause === 3 ? 3 : 5 },
  };
}

/** первое знакомство: коробка 1, повтор завтра */
export function introduce(s: ChStore, id: string, today: number): ChStore {
  if (s.m[id]) return touch(s, id, true, today);
  return { ...s, m: { ...s.m, [id]: [1, today + INTERVALS[1], today] } };
}

/**
 * Повторение: вспомнил — коробка выше; с подсказкой — та же; забыл — на шаг ниже (не с начала), завтра снова.
 * В один день коробка растёт не больше раза (повторять внутри дня можно сколько угодно).
 */
export function touch(s: ChStore, id: string, ok: boolean | 'hint', today: number): ChStore {
  const r = s.m[id];
  if (!r) return introduce(s, id, today);
  let [box, due] = r;
  if (ok === true) {
    if (due <= today) box = Math.min(MAX_BOX, box + 1);
    due = Math.max(due, today + INTERVALS[box]);
  } else if (ok === 'hint') {
    due = Math.min(Math.max(due, today + 1), today + INTERVALS[box]);
  } else {
    box = Math.max(1, box - 1);
    due = today + 1;
  }
  return { ...s, m: { ...s.m, [id]: [box, due, today] } };
}

/** вручную (родитель): повторить сегодня всё, что относится к стиху */
export function repeatToday(s: ChStore, prefix: string, today: number): ChStore {
  const m = { ...s.m };
  for (const k of Object.keys(m)) if (k === `v:${prefix}` || k.startsWith(`c:${prefix}:`) || k.startsWith(`p:${prefix}:`)) m[k] = [m[k][0], today, m[k][2]];
  return { ...s, m };
}

export const isDue = (s: ChStore, id: string, today: number) => !!s.m[id] && s.m[id][1] <= today;
export const known = (s: ChStore, id: string) => (s.m[id]?.[0] ?? 0) >= KNOWN;
export const seen = (s: ChStore, id: string) => !!s.m[id];

/* ───────── что делать дальше ───────── */

export const letterId = (i: number) => `l:${CH_LETTERS[i].he}`;
export const chunkId = (v: ChVerse, i: number) => `c:${v.id}:${i}`;
export const phraseId = (v: ChVerse, i: number) => `p:${v.id}:${i}`;
export const verseId = (v: ChVerse) => `v:${v.id}`;

/** шаг занятия: знакомство (`new`) или повторение (`review`) */
export type Step =
  | { k: 'letterNew'; i: number }
  | { k: 'letterGame'; i: number }
  | { k: 'chunk'; v: number; i: number; mode: 'new' | 'echo' | 'recall' }
  | { k: 'phrase'; v: number; i: number; mode: 'new' | 'recall' }
  | { k: 'verse'; v: number; mode: 'new' | 'echo' | 'self' };

/** занятие буквами: повторить пора (до 2), потом 1–2 новые; всё выучено — игра с давно не встречавшимися */
export function letterLesson(s: ChStore, today: number): Step[] {
  const due = CH_LETTERS.map((_, i) => i)
    .filter((i) => isDue(s, letterId(i), today))
    .sort((a, b) => s.m[letterId(a)][1] - s.m[letterId(b)][1])
    .slice(0, 2);
  const steps: Step[] = due.map((i) => ({ k: 'letterGame', i }));
  const fresh = CH_LETTERS.map((_, i) => i).filter((i) => !seen(s, letterId(i))).slice(0, s.o.n);
  for (const i of fresh) steps.push({ k: 'letterNew', i }, { k: 'letterGame', i });
  if (!steps.length) {
    const old = CH_LETTERS.map((_, i) => i)
      .sort((a, b) => (s.m[letterId(a)]?.[2] ?? 0) - (s.m[letterId(b)]?.[2] ?? 0))
      .slice(0, 3);
    old.forEach((i) => steps.push({ k: 'letterGame', i }));
  }
  return steps;
}

/** следующий новый шаг стиха: кусочек → фраза (когда все её кусочки знакомы) → весь стих → «расскажи сам» */
export function nextNew(s: ChStore, vi: number): Step | null {
  const v = CH_VERSES[vi];
  for (let p = 0; p < v.phrases.length; p++) {
    const [a, b] = v.phrases[p];
    for (let i = a; i <= b; i++) if (!seen(s, chunkId(v, i))) return { k: 'chunk', v: vi, i, mode: 'new' };
    if (!seen(s, phraseId(v, p))) return { k: 'phrase', v: vi, i: p, mode: 'new' };
  }
  if (!seen(s, verseId(v))) return { k: 'verse', v: vi, mode: 'new' };
  return null;
}

/** повторение элемента стиха: слабо помнит (коробка 1–2) — снова «эхо», крепче — «вспомни сам» */
function reviewStep(s: ChStore, id: string): Step | null {
  const [kind, vid, n] = id.split(':');
  const vi = CH_VERSES.findIndex((v) => v.id === vid);
  if (vi < 0) return null;
  const strong = (s.m[id]?.[0] ?? 0) >= KNOWN;
  if (kind === 'c') return { k: 'chunk', v: vi, i: Number(n), mode: strong ? 'recall' : 'echo' };
  if (kind === 'p') return { k: 'phrase', v: vi, i: Number(n), mode: 'recall' };
  if (kind === 'v') return { k: 'verse', v: vi, mode: strong ? 'self' : 'echo' };
  return null;
}

const dueVerseItems = (s: ChStore, today: number, vi?: number) =>
  Object.keys(s.m)
    .filter((k) => k[0] !== 'l' && s.m[k][1] <= today && (vi === undefined || k.split(':')[1] === CH_VERSES[vi].id))
    .sort((a, b) => s.m[a][0] - s.m[b][0] || s.m[a][1] - s.m[b][1]);

/** занятие стихом: до 2 повторений этого стиха, потом один новый шаг; всё пройдено — «расскажи сам» */
export function verseLesson(s: ChStore, vi: number, today: number): Step[] {
  const steps = dueVerseItems(s, today, vi)
    .slice(0, 2)
    .map((id) => reviewStep(s, id))
    .filter((x): x is Step => !!x);
  const n = nextNew(s, vi);
  if (n) steps.push(n);
  if (!steps.length) steps.push({ k: 'verse', v: vi, mode: 'self' });
  return steps;
}

/**
 * «Повторяй за мной» — занятие дня, по дням недели (неделя — с воскресенья, как у нас; в Шабат сайт отдыхает):
 * вс — праздничное повторение всего выученного; пн–вт — эхо; ср — фразы; чт — весь стих и трудные слова;
 * пт — «расскажи сам» с подсказками. Всегда сначала то, что пора повторить (не больше 5 шагов).
 */
export function dayLesson(s: ChStore, today: number, weekday: number): Step[] {
  const steps: Step[] = [];
  const add = (x: Step | null) => x && steps.length < 5 && !steps.some((y) => JSON.stringify(y) === JSON.stringify(x)) && steps.push(x);
  const started = CH_VERSES.map((_, vi) => vi).filter((vi) => Object.keys(s.m).some((k) => k.split(':')[1] === CH_VERSES[vi].id));
  const whole = started.filter((vi) => seen(s, verseId(CH_VERSES[vi])));
  if (weekday === 0) whole.forEach((vi) => add({ k: 'verse', v: vi, mode: known(s, verseId(CH_VERSES[vi])) ? 'self' : 'echo' }));
  if (weekday === 5) whole.forEach((vi) => add({ k: 'verse', v: vi, mode: 'self' }));
  if (weekday === 4) whole.forEach((vi) => add({ k: 'verse', v: vi, mode: 'echo' }));
  for (const id of dueVerseItems(s, today)) {
    if (weekday === 3 && id[0] === 'c') continue;
    add(reviewStep(s, id));
  }
  if (weekday === 4 || weekday === 3) {
    // трудные: самые слабые кусочки и фразы
    Object.keys(s.m)
      .filter((k) => (weekday === 3 ? k[0] === 'p' : k[0] === 'c'))
      .sort((a, b) => s.m[a][0] - s.m[b][0])
      .slice(0, 2)
      .forEach((id) => add(reviewStep(s, id)));
  }
  if (!steps.length) {
    // ничего не пора: следующий новый шаг первого незаконченного стиха
    for (let vi = 0; vi < CH_VERSES.length && !steps.length; vi++) add(nextNew(s, vi));
    if (!steps.length) add({ k: 'verse', v: 0, mode: 'self' });
  }
  return steps;
}

/* ───────── награды ───────── */

export const STICKERS = ['🌟', '🕊️', '🚀', '🌈', '🐑', '👑', '🐠', '🚂', '🎨', '🍎', '🦁', '🌻', '🐘', '⭐', '🍯', '🎈', '🦋', '🐢', '🌙', '🍇', '🎁', '🧸', '🐝', '🚲'];
/** наклейка — за каждый пройденный кусочек и каждую фразу стиха */
export const stickersOf = (s: ChStore) => Object.keys(s.m).filter((k) => k[0] === 'c' || k[0] === 'p').length;
export const STATIONS = 6;
export const lettersSeen = (s: ChStore) => CH_LETTERS.filter((_, i) => seen(s, letterId(i))).length;

/** воскресенье недели дня `n` */
export const weekOf = (n: number) => {
  const wd = new Date(n * 86400000).getUTCDay();
  return dayKey(n - wd);
};
/** недельный цикл: занятия в 5 разных днях недели (вс–пт) */
export function weekDone(s: ChStore, today: number): boolean {
  const sun = new Date(`${weekOf(today)}T00:00:00Z`).getTime() / 86400000;
  let n = 0;
  for (let d = sun; d <= today && d < sun + 6; d++) if (s.d[dayKey(d)]) n++;
  return n >= 5;
}

/** рассказать стих сам: сколько кусочков вспомнил без подсказки */
export const selfScore = (hints: boolean[]) => hints.filter((h) => !h).length;
