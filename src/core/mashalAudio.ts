/**
 * «Профессиональная притча» — голосовой аудиоквест (владелец, 24.12.2026: «Без музыки, только голосовой аудиоквест по выбору
 * пользователя в начале»; «Звуковые создать и хранить готовые»; как читать — его «Голосовая партитура», уровень 1).
 *
 * Чистый модуль, общий для страницы, проверки и сценария записи (scripts/mashal-audio.ts): какие места экрана звучат
 * (`dayBlocks`, `commonBlocks`), как называется файл места (по шаблону партитуры: `D01_INTRO_VO`, `D01_MAAMAR_HE_VO`…)
 * и как страница находит готовую запись (`findAudio`).
 *
 * Записи делаются заранее (Gemini TTS, один голос, без музыки и эффектов) и лежат готовыми файлами в хранилище проекта
 * (Cloudflare R2, `AUDIO_BASE`); в git — только список `public/maamarim/<маамар>/mashal/audio.json`: место → файл,
 * длительность и метка текста `t`. **Страница играет запись, только если метка равна метке текста на экране:** текст
 * изменили — старая запись молчит, пока место не запишут заново (голос не говорит того, чего нет на экране).
 *
 * **Выбор «Читать | Слушать» появляется, только когда записано всё** (владелец, 25.12.2026: «Сделай кнопку слушать, когда
 * всё будет готово»): в списке стоит пометка `ready` — её ставит сценарий записи, когда готовы все места всех дней и
 * общие реплики (`allRecorded`). До этого игра идёт как прежде, без единого слова об аудиоквесте.
 */
import { PROFESSIONS, type MashalCard } from './mashalRules';

export const AUDIO_BASE = 'https://files.niflaot.app/mashal-audio/';
export type AudioLang = 'ru' | 'he';

export interface AudioBlock {
  /** место на экране: intro, he, tr, parable, pro:<профессия>, opt:<метка варианта>, why, bhe, btr, idea, life; общие — см. COMMON */
  id: string;
  /** имя файла без версии и расширения — по шаблону партитуры владельца */
  name: string;
  lang: AudioLang;
  /** текст на экране, как есть */
  text: string;
}
export interface AudioEntry {
  /** файл в хранилище (в имени — метка записи: новая запись — новый адрес) */
  f: string;
  /** длительность, с */
  d: number;
  /** метка текста на экране, по которому сделана запись */
  t: string;
  /** метка записи: текст для голоса, режиссура, голос (нужна сценарию записи) */
  g?: string;
}
export interface AudioManifest {
  v: 1;
  /** адрес папки записей этого маамара */
  base: string;
  voice: string;
  /**
   * аудиоквест маамара записан целиком — выбор «Слушать» открыт. Ставит сценарий записи и больше не снимает: после этого
   * день с изменённым текстом просто идёт без голоса, пока его не запишут заново (`dayVoiced`)
   */
  ready?: boolean;
  /** день («00» — общие реплики игры, «01»…) → место → запись */
  files: Record<string, Record<string, AudioEntry>>;
}

const dd = (day: number) => String(day).padStart(2, '0');

/** метка текста (FNV-1a, 32 бита) — одинаково на странице и в сценарии записи */
export function textStamp(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/** место варианта ответа: по его тексту (порядок вариантов на экране — свой у каждого дня; имя не говорит, какой верный) */
export const optionId = (text: string) => `opt:${textStamp(text)}`;

/** карточка дня: у аудиоквеста в ней есть вступление `intro` — слова владельца из партитуры («Пробная реплика для записи») */
export type VoicedCard = MashalCard;

/** что звучит в игре дня, в порядке экрана */
export function dayBlocks(card: VoicedCard, day: number): AudioBlock[] {
  const d = `D${dd(day)}`;
  const ru = (id: string, name: string, text: string): AudioBlock => ({ id, name: `${d}_${name}_VO`, lang: 'ru', text });
  const he = (id: string, name: string, text: string): AudioBlock => ({ id, name: `${d}_${name}_VO`, lang: 'he', text });
  const out: AudioBlock[] = [];
  if (card.intro) out.push(ru('intro', 'INTRO', card.intro));
  out.push(he('he', 'MAAMAR_HE', card.mashal.he), ru('tr', 'TRANSLATION', card.mashal.tr), ru('parable', 'PARABLE', card.mashal.text));
  for (const p of PROFESSIONS) if (card.pro[p]?.text) out.push(ru(`pro:${p}`, `PROFESSION_${p.toUpperCase()}`, card.pro[p].text));
  // варианты ответа — буквами по метке текста: имя файла не выдаёт верный
  [card.break.right, ...card.break.wrong]
    .map((text) => ({ text, k: textStamp(text) }))
    .sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0))
    .forEach((o, i) => out.push(ru(`opt:${o.k}`, `OPTION_${'ABCDEF'[i]}`, o.text)));
  out.push(ru('why', 'FEEDBACK', card.break.why), he('bhe', 'FEEDBACK_HE', card.break.he));
  if (card.break.tr) out.push(ru('btr', 'FEEDBACK_TR', card.break.tr));
  out.push(ru('idea', 'THOUGHT', card.idea), ru('life', 'CONCLUSION', card.life));
  return out;
}

/**
 * Общие реплики игры — строки интерфейса (`pm.*`), одни на все дни. `keys` — что на экране (по ним метка текста):
 * вступление игры на первом экране; подводка шага 1 вместе с подписью того, что прозвучит следом («Слова маамара» /
 * «Стих» — у дня-вступления); подводка шага 2; задание шага 3 и слова, когда все пары на месте; вопрос шага 4 двух видов;
 * слова после неверного и после верного ответа; «Притча дня пройдена».
 */
export const COMMON: { id: string; name: string; keys: string[] }[] = [
  { id: 'start', name: 'START', keys: ['pm.slogan', 'pm.intro.p'] },
  { id: 's1', name: 'STEP1', keys: ['pm.s1.lead', 'pm.s1.he'] },
  { id: 's1v', name: 'STEP1_VERSE', keys: ['pm.s1.lead', 'pm.s1.verse'] },
  { id: 's2', name: 'STEP2', keys: ['pm.s2.lead'] },
  { id: 'pairs', name: 'PAIRS', keys: ['pm.match.lead'] },
  { id: 'pairs-done', name: 'PAIRS_DONE', keys: ['pm.match.done'] },
  { id: 'q:limit', name: 'QUESTION_LIMIT', keys: ['pm.break.lead.limit'] },
  { id: 'q:said', name: 'QUESTION_SAID', keys: ['pm.break.lead.said'] },
  { id: 'wrong', name: 'FEEDBACK_WRONG', keys: ['pm.break.no'] },
  { id: 'right', name: 'FEEDBACK_RIGHT', keys: ['pm.break.right'] },
  { id: 'right2', name: 'FEEDBACK_RIGHT2', keys: ['pm.break.right2'] },
  { id: 'done', name: 'DONE', keys: ['pm.done'] },
];
export const commonText = (keys: string[], t: (key: string) => string) => keys.map(t).join(' ');
export const commonBlocks = (t: (key: string) => string): AudioBlock[] =>
  COMMON.map((c) => ({ id: c.id, name: `D00_${c.name}_VO`, lang: 'ru' as const, text: commonText(c.keys, t) }));

/** готовая запись места: есть в списке и сделана по тому тексту, что сейчас на экране */
export function findAudio(man: AudioManifest | null | undefined, day: number, id: string, text: string): { src: string; d: number } | null {
  const e = man?.files?.[dd(day)]?.[id];
  return e && e.f && e.t === textStamp(text) ? { src: man!.base + e.f, d: e.d } : null;
}

/** записано всё: у каждого места — запись по нынешнему тексту. По этому сценарий записи ставит пометку `ready` */
export function allRecorded(man: AudioManifest | null | undefined, places: { day: number; id: string; text: string }[]): boolean {
  return !!man && places.length > 0 && places.every((p) => !!findAudio(man, p.day, p.id, p.text));
}

/** аудиоквест маамара открыт читателю: записан целиком (до этого на странице нет выбора «Слушать») */
export const questOpen = (man: AudioManifest | null | undefined): boolean => man?.ready === true;

/**
 * День можно пройти аудиоквестом: аудиоквест маамара открыт, и у этого дня записаны притча главы, вопрос с вариантами
 * и вывод (история профессии — у каждой своя).
 */
export function dayVoiced(man: AudioManifest | null | undefined, card: VoicedCard, day: number): boolean {
  if (!man || !questOpen(man)) return false;
  const need = dayBlocks(card, day).filter((b) => !b.id.startsWith('pro:'));
  return need.every((b) => !!findAudio(man, day, b.id, b.text));
}

/**
 * Реплика в очереди шага: место (`day` 0 — общая реплика игры), текст на экране и тишина после неё, мс.
 * Паузы — из партитуры владельца: 300–500 мс между фразами, 700–1000 мс после важного тезиса, дольше — после вопроса;
 * после вариантов ответа и после задания «соедините пары» голос молчит.
 */
export interface Cue {
  id: string;
  day: number;
  text: string;
  gap: number;
}
export type VoiceStep = 1 | 2 | 3 | 4 | 5;
export interface CueContext {
  /** строки интерфейса на языке экрана */
  t: (key: string) => string;
  /** день-вступление: над словами стоит «Стих», а не «Слова маамара» */
  verse: boolean;
  /** готовая профессия, чья история на экране (своя профессия и история от ИИ не звучат) */
  pro?: string | null;
  /** шаг 3: все пары уже на месте */
  joined?: boolean;
  /** шаг 4: варианты ответа в порядке экрана; `ok` — верный уже найден, `missed` — до него были неверные */
  options?: string[];
  ok?: boolean;
  missed?: boolean;
}
const common = (id: string, t: (key: string) => string, gap: number): Cue => ({ id, day: 0, text: commonText(COMMON.find((c) => c.id === id)!.keys, t), gap });

/** что звучит на шаге, по порядку экрана */
export function stepCues(step: VoiceStep, card: VoicedCard, day: number, c: CueContext): Cue[] {
  const own = (id: string, text: string, gap: number): Cue => ({ id, day, text, gap });
  if (step === 1)
    return [
      ...(card.intro ? [own('intro', card.intro, /\?\s*$/.test(card.intro) ? 1500 : 800)] : []),
      common(c.verse ? 's1v' : 's1', c.t, 350),
      own('he', card.mashal.he, 600),
      own('tr', card.mashal.tr, 700),
      own('parable', card.mashal.text, 0),
    ];
  if (step === 2) return [common('s2', c.t, 500), ...(c.pro && card.pro[c.pro]?.text ? [own(`pro:${c.pro}`, card.pro[c.pro].text, 0)] : [])];
  if (step === 3) return [common(c.joined ? 'pairs-done' : 'pairs', c.t, 0)];
  if (step === 4)
    return c.ok
      ? answerCues(card, day, c)
      : [common(card.break.kind === 'limit' ? 'q:limit' : 'q:said', c.t, 800), ...(c.options ?? []).map((text, i, all) => own(optionId(text), text, i + 1 < all.length ? 600 : 0))];
  return [own('idea', card.idea, 900), own('life', card.life, 700), common('done', c.t, 0)];
}
/** шаг 4, верный ответ найден: «Верно» / «Теперь верно», объяснение и слова главы с переводом */
export function answerCues(card: VoicedCard, day: number, c: Pick<CueContext, 't' | 'missed'>): Cue[] {
  return [
    common(c.missed ? 'right2' : 'right', c.t, 250),
    { id: 'why', day, text: card.break.why, gap: 350 },
    { id: 'bhe', day, text: card.break.he, gap: 500 },
    ...(card.break.tr ? [{ id: 'btr', day, text: card.break.tr, gap: 0 }] : []),
  ];
}
/** шаг 4, неверный ответ: спокойное «подумайте ещё» */
export const wrongCue = (t: (key: string) => string): Cue => common('wrong', t, 0);
/** первый экран: о чём игра */
export const startCue = (t: (key: string) => string): Cue => common('start', t, 0);

/** сколько звучит день с историей выбранной профессии, с (по списку записей; тишина между репликами — в счёт) */
export function dayLength(man: AudioManifest | null | undefined, card: VoicedCard, day: number, c: Pick<CueContext, 't' | 'verse' | 'pro'>): number {
  if (!man) return 0;
  const options = [card.break.right, ...card.break.wrong];
  const cues = ([1, 2, 3, 4, 5] as VoiceStep[]).flatMap((s) => stepCues(s, card, day, { ...c, options })).concat(answerCues(card, day, c));
  let sec = 0;
  for (const q of cues) {
    const a = findAudio(man, q.day, q.id, q.text);
    if (a) sec += a.d + q.gap / 1000;
  }
  return sec;
}
