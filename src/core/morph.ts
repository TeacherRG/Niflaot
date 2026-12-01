/**
 * Грамматический разбор отрывка дня Пророков и Писаний (владелец, 01.12.2026: «в Невиим вкладку грамматического разбора: слово, перевод
 * слова, разбор глагола и так далее»). Данные — public/tanakh/morph/<дата>.json (scripts/tanakh-morph.py): у слова — морфология Open
 * Scriptures (`HC/Vqw3ms`) и его буквы по частям («ו/יאמר»). Здесь — расшифровка кода словами на языке сайта.
 * Коды OSHB: https://hb.openscriptures.org/parsing/HebrewMorphologyCodes.html (CC BY 4.0).
 */
import type { Locale } from '../i18n/config';
import { root } from './tanakh';
import type { Section } from './tanakhCycle';

export type DayMorph = Record<Section, Record<string, (string | 0)[]>>;

const cache = new Map<string, Promise<DayMorph | null>>();
export function loadMorph(date: string): Promise<DayMorph | null> {
  let p = cache.get(date);
  if (!p) {
    p = fetch(`${root()}tanakh/morph/${date}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<DayMorph>) : null))
      .catch(() => null);
    cache.set(date, p);
  }
  return p;
}

type L = Record<Locale, string>;
const T = (ru: string, en: string, de: string): L => ({ ru, en, de });

/** биньяны иврита (и арамейские пород) — как их называют в еврейской грамматике */
const STEM_HE: Record<string, L> = {
  q: T('каль', 'Qal', 'Qal'), N: T('нифаль', 'Niphal', 'Nifal'), p: T('пиэль', 'Piel', 'Piel'), P: T('пуаль', 'Pual', 'Pual'),
  h: T('ґифиль', 'Hiphil', 'Hifil'), H: T('ґуфаль', 'Hophal', 'Hufal'), t: T('ґитпаэль', 'Hithpael', 'Hitpael'),
  o: T('полель', 'Polel', 'Polel'), O: T('полаль', 'Polal', 'Polal'), r: T('ґитполель', 'Hithpolel', 'Hitpolel'),
  m: T('поэль', 'Poel', 'Poel'), M: T('поаль', 'Poal', 'Poal'), k: T('палель', 'Palel', 'Palel'), K: T('пулаль', 'Pulal', 'Pulal'),
  Q: T('каль страдательный', 'Qal passive', 'Qal Passiv'), l: T('пилпель', 'Pilpel', 'Pilpel'), L: T('полпаль', 'Polpal', 'Polpal'),
  f: T('ґитпалпель', 'Hithpalpel', 'Hitpalpel'), D: T('нитпаэль', 'Nithpael', 'Nitpael'), j: T('пеалаль', 'Pealal', 'Pealal'),
  i: T('пилель', 'Pilel', 'Pilel'), u: T('ґотпааль', 'Hothpaal', 'Hotpaal'), c: T('тифъиль', 'Tiphil', 'Tifil'),
  v: T('ґиштафъель', 'Hishtaphel', 'Hischtafel'), w: T('нитпалель', 'Nithpalel', 'Nitpalel'), y: T('нитпоэль', 'Nithpoel', 'Nitpoel'),
  z: T('ґитпоэль', 'Hithpoel', 'Hitpoel'),
};
const STEM_AR: Record<string, L> = {
  q: T('пеаль', 'Peal', 'Peal'), Q: T('пеиль', 'Peil', 'Peil'), u: T('ґитпеэль', 'Hithpeel', 'Hitpeel'), p: T('паэль', 'Pael', 'Pael'),
  P: T('итпаэль', 'Ithpaal', 'Itpaal'), M: T('ґитпааль', 'Hithpaal', 'Hitpaal'), a: T('афъель', 'Aphel', 'Afel'), h: T('ґафъель', 'Haphel', 'Hafel'),
  s: T('сафъель', 'Saphel', 'Safel'), e: T('шафъель', 'Shaphel', 'Schafel'), H: T('ґофъаль', 'Hophal', 'Hofal'), i: T('итпеэль', 'Ithpeel', 'Itpeel'),
  t: T('ґиштафъаль', 'Hishtaphal', 'Hischtafal'), v: T('иштафъаль', 'Ishtaphal', 'Ischtafal'), w: T('ґитафъаль', 'Hithaphal', 'Hitafal'),
  o: T('полель', 'Polel', 'Polel'), z: T('итпоэль', 'Ithpoel', 'Itpoel'), r: T('ґитполель', 'Hithpolel', 'Hitpolel'),
  f: T('ґитпалпель', 'Hithpalpel', 'Hitpalpel'), b: T('ґефъаль', 'Hephal', 'Hefal'), c: T('тифъель', 'Tiphel', 'Tifel'),
  m: T('поэль', 'Poel', 'Poel'), l: T('палпель', 'Palpel', 'Palpel'), L: T('итпалпель', 'Ithpalpel', 'Itpalpel'),
  O: T('итполель', 'Ithpolel', 'Itpolel'), G: T('иттафъаль', 'Ittaphal', 'Ittafal'),
};
/** вид глагола: время, повеление, причастие, инфинитив */
const VTYPE: Record<string, L> = {
  p: T('прошедшее', 'past (perfect)', 'Vergangenheit (Perfekt)'),
  q: T('прошедшее с вав переводящим — значит будущее', 'perfect with converting vav — future', 'Perfekt mit umkehrendem Waw — Zukunft'),
  i: T('будущее', 'future (imperfect)', 'Zukunft (Imperfekt)'),
  w: T('будущее с вав переводящим — прошлое в рассказе', 'imperfect with converting vav — past in a story', 'Imperfekt mit umkehrendem Waw — Vergangenheit in der Erzählung'),
  h: T('побуждение («давайте…»)', 'cohortative (“let me / let us…”)', 'Kohortativ („lass(t) uns…“)'),
  j: T('пожелание («пусть…»)', 'jussive (“let him…”)', 'Jussiv („er möge…“)'),
  v: T('повелительное', 'imperative', 'Imperativ'),
  r: T('причастие (настоящее время)', 'participle (present)', 'Partizip (Gegenwart)'),
  s: T('страдательное причастие', 'passive participle', 'Partizip Passiv'),
  a: T('инфинитив абсолютный', 'infinitive absolute', 'Infinitiv absolut'),
  c: T('инфинитив', 'infinitive construct', 'Infinitiv'),
};
const PERSON: Record<string, L> = { '1': T('1-е лицо', '1st person', '1. Person'), '2': T('2-е лицо', '2nd person', '2. Person'), '3': T('3-е лицо', '3rd person', '3. Person') };
const GENDER: Record<string, L> = { m: T('м. р.', 'masc.', 'mask.'), f: T('ж. р.', 'fem.', 'fem.'), b: T('м. и ж. р.', 'both genders', 'beide Geschlechter'), c: T('общий род', 'common', 'gemeinsam') };
const NUMBER: Record<string, L> = { s: T('ед. ч.', 'sing.', 'Sing.'), p: T('мн. ч.', 'plur.', 'Plur.'), d: T('двойств. ч.', 'dual', 'Dual') };
const STATE: Record<string, L> = { a: T('', '', ''), c: T('смихут (сопряжённое)', 'construct', 'Status constructus'), d: T('определённое', 'determined', 'determiniert') };

const POS: Record<string, L> = {
  V: T('глагол', 'verb', 'Verb'), N: T('существительное', 'noun', 'Nomen'), A: T('прилагательное', 'adjective', 'Adjektiv'),
  P: T('местоимение', 'pronoun', 'Pronomen'), R: T('предлог', 'preposition', 'Präposition'), C: T('союз', 'conjunction', 'Konjunktion'),
  D: T('наречие', 'adverb', 'Adverb'), T: T('частица', 'particle', 'Partikel'),
};
const NOUN: Record<string, L> = { c: T('существительное', 'noun', 'Nomen'), g: T('название народа', 'gentilic', 'Volksname'), p: T('имя собственное', 'proper name', 'Eigenname') };
const ADJ: Record<string, L> = { a: T('прилагательное', 'adjective', 'Adjektiv'), c: T('числительное', 'number', 'Zahlwort'), g: T('название народа', 'gentilic', 'Volksname'), o: T('порядковое числительное', 'ordinal', 'Ordinalzahl') };
const PRON: Record<string, L> = {
  d: T('указательное местоимение', 'demonstrative pronoun', 'Demonstrativpronomen'), f: T('неопределённое местоимение', 'indefinite pronoun', 'Indefinitpronomen'),
  i: T('вопросительное местоимение', 'interrogative pronoun', 'Fragepronomen'), p: T('личное местоимение', 'personal pronoun', 'Personalpronomen'),
  r: T('относительное местоимение', 'relative pronoun', 'Relativpronomen'),
};
const PART: Record<string, L> = {
  a: T('частица утверждения', 'affirmation', 'Bekräftigung'), d: T('артикль', 'article', 'Artikel'), e: T('частица побуждения («ну, же»)', 'exhortation', 'Aufforderung'),
  i: T('вопросительная частица', 'interrogative', 'Fragepartikel'), j: T('междометие', 'interjection', 'Interjektion'), m: T('указательная частица («вот»)', 'demonstrative', 'Hinweis („siehe“)'),
  n: T('отрицание', 'negative', 'Verneinung'), o: T('знак прямого дополнения (אֵת)', 'direct object marker (אֵת)', 'Objektzeichen (אֵת)'), r: T('относительная частица («который»)', 'relative', 'Relativpartikel'),
};

/** приставки: что значит буква перед словом */
const PREFIX: Record<string, L> = {
  C: T('«и»', '“and”', '„und“'), Td: T('артикль «этот»', 'the article “the”', 'Artikel „der“'), Ti: T('вопрос «ли?»', 'question “…?”', 'Frage „…?“'),
  'R:ב': T('«в, на, с»', '“in, on, with”', '„in, an, mit“'), 'R:ל': T('«к, для»', '“to, for”', '„zu, für“'), 'R:כ': T('«как»', '“like”', '„wie“'),
  'R:מ': T('«из, от»', '“from”', '„aus, von“'), R: T('предлог', 'preposition', 'Präposition'),
};
/** окончание-местоимение по лицу, роду, числу */
const SUFFIX: Record<string, L> = {
  '1cs': T('«мой; меня»', '“my; me”', '„mein; mich“'), '2ms': T('«твой; тебя» (м.)', '“your; you” (m.)', '„dein; dich“ (m.)'), '2fs': T('«твой; тебя» (ж.)', '“your; you” (f.)', '„dein; dich“ (f.)'),
  '3ms': T('«его; его (кого)»', '“his; him”', '„sein; ihn“'), '3fs': T('«её»', '“her”', '„ihr; sie“'), '1cp': T('«наш; нас»', '“our; us”', '„unser; uns“'),
  '2mp': T('«ваш; вас»', '“your; you” (pl.)', '„euer; euch“'), '2fp': T('«ваш; вас» (ж.)', '“your; you” (f. pl.)', '„euer; euch“ (f.)'),
  '3mp': T('«их»', '“their; them”', '„ihr; sie“ (pl.)'), '3fp': T('«их» (ж.)', '“their; them” (f.)', '„ihr; sie“ (f. pl.)'),
};
const SUF_OTHER: Record<string, L> = {
  d: T('ה направления («в сторону…»)', 'directional ה (“towards…”)', 'Richtungs-ה („nach…“)'),
  h: T('ה на конце (усиление)', 'paragogic ה', 'angehängtes ה'), n: T('נ на конце (добавочная)', 'paragogic נ', 'angehängtes נ'),
};

export interface Analysis {
  /** приставки: буквы и что значат */
  prefixes: { he: string; t: string }[];
  /** часть речи и разбор основы */
  pos: string;
  details: string[];
  /** окончание: буквы и что значит */
  suffix?: { he: string; t: string };
  aramaic: boolean;
}

const pgn = (p: string, g: string, n: string, k: Locale) => [PERSON[p]?.[k], GENDER[g]?.[k], NUMBER[n]?.[k]].filter(Boolean) as string[];

/** расшифровать «HC/Vqw3ms|ו/יאמר» на языке сайта */
export function analyze(raw: string, locale: Locale): Analysis | null {
  const [code, seg = ''] = raw.split('|');
  if (!code) return null;
  const k = locale;
  const aramaic = code[0] === 'A';
  const parts = code.slice(1).split('/');
  const letters = seg.split('/');
  const prefixes: Analysis['prefixes'] = [];
  let i = 0;
  // приставки: союз, предлог, артикль, вопрос — пока за ними есть основа
  for (; i < parts.length - 1; i++) {
    const p = parts[i];
    const he = letters[i] ?? '';
    if (p === 'C') prefixes.push({ he, t: PREFIX.C[k] });
    else if (p === 'Td' || p === 'Ti') prefixes.push({ he, t: PREFIX[p][k] });
    else if (p === 'R' && he.length === 1) prefixes.push({ he, t: (PREFIX[`R:${he}`] ?? PREFIX.R)[k] });
    else break;
  }
  const main = parts[i] ?? '';
  const sufCode = parts.slice(i + 1).find((x) => x.startsWith('S'));
  const sufHe = sufCode ? letters[parts.indexOf(sufCode)] ?? '' : '';
  const details: string[] = [];
  let pos = POS[main[0]]?.[k] ?? '';
  if (main[0] === 'V') {
    const stem = (aramaic ? STEM_AR : STEM_HE)[main[1]];
    if (stem) details.push(stem[k]);
    const type = VTYPE[main[2]];
    if (type) details.push(type[k]);
    // причастие: род, число, состояние; остальные — лицо, род, число
    if (main[2] === 'r' || main[2] === 's') details.push(...pgn('', main[3], main[4], k), STATE[main[5]]?.[k] ?? '');
    else if (main.length > 3) details.push(...pgn(main[3], main[4], main[5], k));
  } else if (main[0] === 'N') {
    pos = NOUN[main[1]]?.[k] ?? pos;
    if (main[1] !== 'p') details.push(...pgn('', main[2], main[3], k), STATE[main[4]]?.[k] ?? '');
  } else if (main[0] === 'A') {
    pos = ADJ[main[1]]?.[k] ?? pos;
    details.push(...pgn('', main[2], main[3], k), STATE[main[4]]?.[k] ?? '');
  } else if (main[0] === 'P') {
    pos = PRON[main[1]]?.[k] ?? pos;
    details.push(...pgn(main[2], main[3], main[4], k));
  } else if (main[0] === 'T') {
    pos = PART[main[1]]?.[k] ?? pos;
  }
  let suffix: Analysis['suffix'];
  if (sufCode) {
    const t = sufCode[1] === 'p' ? SUFFIX[sufCode.slice(2, 5)]?.[k] : SUF_OTHER[sufCode[1]]?.[k];
    if (t) suffix = { he: sufHe, t };
  }
  return { prefixes, pos, details: details.filter(Boolean), suffix, aramaic };
}
