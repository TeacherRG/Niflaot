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
/** ивритский термин внутри строки на языке сайта — изолированной вставкой (иначе соседние знаки встают задом наперёд) */
const he = (x: string) => `\u2068${x}\u2069`;
/** ивритские названия биньянов и времён — как их называют на уроке (замечание преподавателя, 01.12.2026) */
const STEM_HE_NAME: Record<string, string> = {
  q: 'קַל', N: 'נִפְעַל', p: 'פִּעֵל', P: 'פֻּעַל', h: 'הִפְעִיל', H: 'הֻפְעַל', t: 'הִתְפַּעֵל', o: 'פּוֹלֵל', O: 'פּוֹלַל', r: 'הִתְפּוֹלֵל',
  m: 'פּוֹעֵל', M: 'פּוֹעַל', l: 'פִּלְפֵּל', D: 'נִתְפַּעֵל', Q: 'קַל סָבִיל',
};
const STEM_AR_NAME: Record<string, string> = {
  q: 'פְּעַל', Q: 'פְּעִיל', p: 'פַּעֵל', a: 'אַפְעֵל', h: 'הַפְעֵל', H: 'הָפְעַל', u: 'הִתְפְּעֵל', i: 'אִתְפְּעֵל', P: 'אִתְפַּעַל', M: 'הִתְפַּעַל', s: 'שַׁפְעֵל', e: 'שַׁפְעֵל',
};
const TYPE_HE_NAME: Record<string, string> = {
  p: 'עָבָר', q: 'וְקָטַל', i: 'עָתִיד', w: 'וַיִּקְטֹל', h: 'עָתִיד מֻאֳרָךְ', j: 'עָתִיד מְקֻצָּר', v: 'צִוּוּי', r: 'בֵּינוֹנִי', s: 'בֵּינוֹנִי פָּעוּל', a: 'מָקוֹר מֻחְלָט', c: 'מָקוֹר',
};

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
  q: T('прошедшее с вав переводящим — будущее, повторяющееся действие («бывало») или описание («граница идёт…»)', 'perfect with converting vav — future, a repeated action, or a description (“the border runs…”)', 'Perfekt mit umkehrendem Waw — Zukunft, wiederholte Handlung oder Beschreibung („die Grenze verläuft…“)'),
  i: T('будущее', 'future (imperfect)', 'Zukunft (Imperfekt)'),
  w: T('будущее с вав переводящим — прошлое в рассказе', 'imperfect with converting vav — past in a story', 'Imperfekt mit umkehrendem Waw — Vergangenheit in der Erzählung'),
  h: T('побуждение («давайте…»)', 'cohortative (“let us…”)', 'Kohortativ („lasst uns…“)'),
  j: T('пожелание («пусть…»)', 'jussive (“let him…”)', 'Jussiv („er möge…“)'),
  v: T('повелительное', 'imperative', 'Imperativ'),
  r: T('причастие (настоящее время)', 'participle (present)', 'Partizip (Gegenwart)'),
  s: T('страдательное причастие', 'passive participle', 'Partizip Passiv'),
  a: T('инфинитив абсолютный', 'infinitive absolute', 'Infinitiv absolut'),
  c: T('инфинитив', 'infinitive construct', 'Infinitiv'),
};
/** побуждение 1-го лица ед. ч. — не «давайте», а намерение говорящего; краткое будущее 2-го лица — с אַל запрет (замечание филолога, 01.12.2026) */
const VTYPE_1S_H = T('побуждение к себе («дай-ка я…, хочу…»)', 'cohortative (“let me…, I will…”)', 'Kohortativ („lass mich…, ich will…“)');
const VTYPE_2_J = T('краткое будущее — с אַל запрет («не…»)', 'jussive — with אַל a prohibition (“do not…”)', 'Jussiv — mit אַל ein Verbot („tu nicht…“)');
const PERSON: Record<string, L> = { '1': T('1-е лицо', '1st person', '1. Person'), '2': T('2-е лицо', '2nd person', '2. Person'), '3': T('3-е лицо', '3rd person', '3. Person') };
const GENDER: Record<string, L> = { m: T('м. р.', 'masc.', 'mask.'), f: T('ж. р.', 'fem.', 'fem.'), b: T('м. и ж. р.', 'both genders', 'beide Geschlechter'), c: T('общий род', 'common', 'gemeinsam') };
const NUMBER: Record<string, L> = { s: T('ед. ч.', 'sing.', 'Sing.'), p: T('мн. ч.', 'plur.', 'Plur.'), d: T('двойств. ч.', 'dual', 'Dual') };
const STATE: Record<string, L> = { a: T('', '', ''), c: T(`смихут (${he('סְמִיכוּת')})`, `construct (${he('סְמִיכוּת')})`, `Status constructus (${he('סְמִיכוּת')})`), d: T('определённое', 'determined', 'determiniert') };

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
  a: T('частица (усиления или ограничения)', 'particle (emphasis or restriction)', 'Partikel (Betonung oder Einschränkung)'), d: T('артикль', 'article', 'Artikel'), e: T('частица побуждения («ну, же»)', 'exhortation', 'Aufforderung'),
  i: T('вопросительная частица', 'interrogative', 'Fragepartikel'), j: T('междометие', 'interjection', 'Interjektion'), m: T('частица', 'particle', 'Partikel'),
  n: T('отрицание', 'negative', 'Verneinung'), o: T('знак прямого дополнения (אֵת)', 'direct object marker (אֵת)', 'Objektzeichen (אֵת)'), r: T('относительная частица («который»)', 'relative', 'Relativpartikel'),
};

/** частицы по самому слову (OSHB даёт יֵשׁ, כֵּן, הִנֵּה один код «указательная») — буквы без огласовок */
const PART_WORD: Record<string, L> = {
  הנה: T('указательная частица («вот»)', 'demonstrative particle (“behold”)', 'Hinweispartikel („siehe“)'),
  הנ: T('указательная частица («вот»)', 'demonstrative particle (“behold”)', 'Hinweispartikel („siehe“)'),
  הן: T('указательная частица («вот»)', 'demonstrative particle (“behold”)', 'Hinweispartikel („siehe“)'),
  יש: T('частица наличия («есть»)', 'particle of existence (“there is”)', 'Existenzpartikel („es gibt“)'),
  כן: T('наречие («так»)', 'adverb (“so, thus”)', 'Adverb („so“)'),
  אין: T('отрицание наличия («нет»)', 'negation of existence (“there is not”)', 'Verneinung des Daseins („es gibt nicht“)'),
  אינ: T('отрицание наличия («нет»)', 'negation of existence (“there is not”)', 'Verneinung des Daseins („es gibt nicht“)'),
  נא: T('частица просьбы («прошу, же»)', 'particle of entreaty (“please”)', 'Bittpartikel („bitte, doch“)'),
};
/** приставки: что значит буква перед словом */
const PREFIX: Record<string, L> = {
  C: T('«и»', '“and”', '„und“'), Td: T(`определённый артикль (${he('ה הַיְדִיעָה')})`, `definite article (${he('ה הַיְדִיעָה')})`, `bestimmter Artikel (${he('ה הַיְדִיעָה')})`),
  Ti: T(`вопрос «ли?» (${he('ה הַשְּׁאֵלָה')})`, `question “…?” (${he('ה הַשְּׁאֵלָה')})`, `Frage „…?“ (${he('ה הַשְּׁאֵלָה')})`),
  /** вав переводящий: перед וַיִּקְטֹל и וְקָטַל — не просто «и» */
  /** שֶׁ — «который» (שִׁין הַזִּיקָה) */
  /** ה перед глаголом в личной форме (הַהָלְכוּא) — не артикль, а «который» */
  Tdv: T('в значении «который»', 'meaning “who, which”', 'im Sinn von „der, welcher“'),
  Tr: T(`«который, что» (${he('שֶׁ')})`, `“who, which, that” (${he('שֶׁ')})`, `„der, welcher, dass“ (${he('שֶׁ')})`),
  Cv: T(`вав переводящий (${he('וָו הַהִפּוּךְ')}) — «и»`, `converting vav (${he('וָו הַהִפּוּךְ')}) — “and”`, `umkehrendes Waw (${he('וָו הַהִפּוּךְ')}) — „und“`),
  /** ל, ב, כ, מ перед инфинитивом */
  'Rc:ל': T('«чтобы…»', '“to…, in order to…”', '„um zu…“'), 'Rc:ב': T('«когда…, при…»', '“when…”', '„als…, wenn…“'),
  'Rc:כ': T('«когда…, как только…»', '“when…, as soon as…”', '„als…, sobald…“'), 'Rc:מ': T('«от того, что…; чтобы не…»', '“from…; so as not to…”', '„davon, dass…; damit nicht…“'),
  /** предлог со скрытым артиклем: בַּ = בְּ + הַ */
  'Rd:ב': T('«в, на» + артикль (בַּ = בְּ + הַ)', '“in, on” + article (בַּ = בְּ + הַ)', '„in, an“ + Artikel (בַּ = בְּ + הַ)'),
  'Rd:ל': T('«к, для» + артикль (לַ = לְ + הַ)', '“to, for” + article (לַ = לְ + הַ)', '„zu, für“ + Artikel (לַ = לְ + הַ)'),
  'Rd:כ': T('«как» + артикль (כַּ = כְּ + הַ)', '“like” + article (כַּ = כְּ + הַ)', '„wie“ + Artikel (כַּ = כְּ + הַ)'),
  'R:ב': T('«в, на, с»', '“in, on, with”', '„in, an, mit“'), 'R:ל': T('«к, для»', '“to, for”', '„zu, für“'), 'R:כ': T('«как»', '“like”', '„wie“'),
  'R:מ': T('«из, от»', '“from”', '„aus, von“'), R: T('предлог', 'preposition', 'Präposition'),
};
/** окончание у глагола — кого («меня, его»); у предлога и частицы — «мне, ему…» (замечание преподавателя: у имени — «чей», у глагола — «кого») */
const SUF_OBJ: Record<string, L> = {
  '1cs': T('«меня»', '“me”', '„mich“'), '2ms': T('«тебя» (м.)', '“you” (m.)', '„dich“ (m.)'), '2fs': T('«тебя» (ж.)', '“you” (f.)', '„dich“ (f.)'),
  '3ms': T('«его»', '“him”', '„ihn“'), '3fs': T('«её»', '“her”', '„sie“'), '1cp': T('«нас»', '“us”', '„uns“'), '2mp': T('«вас»', '“you” (pl.)', '„euch“'),
  '2fp': T('«вас» (ж.)', '“you” (f. pl.)', '„euch“ (f.)'), '3mp': T('«их»', '“them”', '„sie“ (pl.)'), '3fp': T('«их» (ж.)', '“them” (f.)', '„sie“ (f. pl.)'),
};
const SUF_PREP: Record<string, L> = {
  '1cs': T('«мне, меня»', '“me”', '„mir, mich“'), '2ms': T('«тебе, тебя» (м.)', '“you” (m.)', '„dir, dich“ (m.)'), '2fs': T('«тебе, тебя» (ж.)', '“you” (f.)', '„dir, dich“ (f.)'),
  '3ms': T('«ему, его»', '“him”', '„ihm, ihn“'), '3fs': T('«ей, её»', '“her”', '„ihr, sie“'), '1cp': T('«нам, нас»', '“us”', '„uns“'), '2mp': T('«вам, вас»', '“you” (pl.)', '„euch“'),
  '2fp': T('«вам, вас» (ж.)', '“you” (f. pl.)', '„euch“ (f.)'), '3mp': T('«им, их»', '“them”', '„ihnen, sie“'), '3fp': T('«им, их» (ж.)', '“them” (f.)', '„ihnen, sie“ (f.)'),
};
/** личное местоимение — само слово: «он», «она» (основа в словаре одна на оба — הוּא) */
export const PRONOUN: Record<string, L> = {
  '1cs': T('я', 'I', 'ich'), '2ms': T('ты (м.)', 'you (m.)', 'du (m.)'), '2fs': T('ты (ж.)', 'you (f.)', 'du (f.)'), '3ms': T('он', 'he', 'er'), '3fs': T('она', 'she', 'sie'),
  '1cp': T('мы', 'we', 'wir'), '2mp': T('вы', 'you (pl.)', 'ihr'), '2fp': T('вы (ж.)', 'you (f. pl.)', 'ihr (f.)'), '3mp': T('они', 'they', 'sie'), '3fp': T('они (ж.)', 'they (f.)', 'sie (f.)'),
};
/** окончание у имени (и причастия, инфинитива) — чей: «мой, его» */
const SUFFIX: Record<string, L> = {
  '1cs': T('«мой»', '“my”', '„mein“'), '2ms': T('«твой» (м.)', '“your” (m.)', '„dein“ (m.)'), '2fs': T('«твой» (ж.)', '“your” (f.)', '„dein“ (f.)'),
  '3ms': T('«его»', '“his”', '„sein“'), '3fs': T('«её»', '“her”', '„ihr“'), '1cp': T('«наш»', '“our”', '„unser“'),
  '2mp': T('«ваш»', '“your” (pl.)', '„euer“'), '2fp': T('«ваш» (ж.)', '“your” (f. pl.)', '„euer“ (f.)'),
  '3mp': T('«их»', '“their”', '„ihr“ (pl.)'), '3fp': T('«их» (ж.)', '“their” (f.)', '„ihr“ (f. pl.)'),
};
/** окончание у инфинитива — и кто делает, и кого: עָבְרְכֶם «ваш переход», גַּדֶּלְךָ «возвеличить тебя» */
const SUF_INF: Record<string, L> = Object.fromEntries(
  Object.keys(SUFFIX).map((k) => [k, T(`${SUFFIX[k].ru} / ${SUF_OBJ[k].ru}`, `${SUFFIX[k].en} / ${SUF_OBJ[k].en}`, `${SUFFIX[k].de} / ${SUF_OBJ[k].de}`)]),
);
/** личное местоимение с артиклем (הַהוּא, הַהִיא) — указательное «тот, та» */
const DEMONSTRATIVE: Record<string, L> = {
  '3ms': T('тот', 'that', 'jener'), '3fs': T('та', 'that (f.)', 'jene'), '3mp': T('те', 'those', 'jene'), '3fp': T('те (ж.)', 'those (f.)', 'jene (f.)'),
};
const SUF_OTHER: Record<string, L> = {
  d: T(`направления (${he('ה הַמְּגַמָּה')}) — «в сторону…»`, `of direction (${he('ה הַמְּגַמָּה')}) — “towards…”`, `der Richtung (${he('ה הַמְּגַמָּה')}) — „nach…“`),
  h: T('добавочное (для выразительности)', 'paragogic (for emphasis)', 'angehängt (zur Betonung)'), n: T(`добавочное (${he('נוּן יְתֵרָה')})`, 'paragogic nun', 'angehängtes Nun'),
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
  /** личное местоимение: что значит само слово («она») */
  pronoun?: string;
  /** предлог из одной буквы с окончанием (לִי, בּוֹ): его буква и значение — в словаре такой записи нет */
  prep?: { he: string; t: string };
  /** Имя Всевышнего — разбора не даём */
  holy?: boolean;
  /** плашки разбора: биньян, время, «лицо род число» одной плашкой, состояние */
  tags: string[];
  /** сколько букв (согласных) в приставках, в основе и в окончании — чтобы раскрасить слово по частям */
  split: [number, number, number];
}

/** у 1-го лица («я», «мы») род не различается — его не называем; «общий род» у 3-го лица — «м. и ж. р.» */
const pgn = (p: string, g: string, n: string, k: Locale) => [PERSON[p]?.[k], p === '1' ? '' : GENDER[g === 'c' ? 'b' : g]?.[k], NUMBER[n]?.[k]].filter(Boolean) as string[];

/** расшифровать «HC/Vqw3ms|ו/יאמר» на языке сайта */
export function analyze(raw: string, locale: Locale): Analysis | null {
  const [code, seg = ''] = raw.split('|');
  if (!code) return null;
  const k = locale;
  const aramaic = code[0] === 'A';
  const parts = code.slice(1).split('/');
  const letters = seg.split('/');
  const prefixes: Analysis['prefixes'] = [];
  // основа — первая часть, что не союз, не предлог-буква, не артикль и не вопрос
  let i = 0;
  // предлог с окончанием (לִי, לוֹ, אֵלֶיךָ) — сам основа, не приставка: за приставкой должна быть основа, не окончание
  const prefixLike = (j: number) =>
    !parts[j + 1]?.startsWith('S') &&
    (parts[j] === 'C' || parts[j] === 'Td' || parts[j] === 'Ti' || ((parts[j] === 'R' || parts[j] === 'Rd' || parts[j] === 'Tr') && (letters[j] ?? '').length === 1));
  while (i < parts.length - 1 && prefixLike(i)) i++;
  const main = parts[i] ?? '';
  // вав переводящий — у וַיִּקְטֹל и וְקָטַל; ל ב כ מ перед инфинитивом — «чтобы», «когда»
  const converting = main[0] === 'V' && (main[2] === 'w' || main[2] === 'q');
  const infinitive = main[0] === 'V' && main[2] === 'c';
  const finite = main[0] === 'V' && 'pqiwhjv'.includes(main[2]);
  for (let j = 0; j < i; j++) {
    const p = parts[j];
    const lt = letters[j] ?? '';
    const t =
      p === 'R' && lt === 'ל' && j === i - 1 && letters[i] === 'בלתי' ? T('«чтобы не…»', '“so as not to…”', '„damit nicht…“')
      : p === 'C' ? (converting && j === i - 1 ? PREFIX.Cv : PREFIX.C)
      : p === 'R' ? (infinitive && j === i - 1 && PREFIX[`Rc:${lt}`]) || PREFIX[`R:${lt}`] || PREFIX.R
      : p === 'Rd' ? PREFIX[`Rd:${lt}`] ?? PREFIX[`R:${lt}`] ?? PREFIX.R
      : p === 'Td' && finite && j === i - 1 ? PREFIX.Tdv
      : PREFIX[p];
    if (t) prefixes.push({ he: lt, t: t[k] });
  }
  const sufCode = parts.slice(i + 1).find((x) => x.startsWith('S'));
  // у имени с окончанием-местоимением OSHB пишет «смихут» (основа — в смихуте), но ученик учит это как נְטִיָּה — «смихут» не называем
  const possessed = !!sufCode && sufCode[1] === 'p';
  const state = (c: string | undefined) => (possessed && c === 'c' ? '' : STATE[c ?? '']?.[k] ?? '');
  const sufHe = sufCode ? letters[parts.indexOf(sufCode)] ?? '' : '';
  const details: string[] = [];
  const tags: string[] = [];
  // один пункт разбора — и в строку, и плашкой; лицо, род и число — одной плашкой
  const add = (...xs: string[]) => (details.push(...xs), tags.push(...xs));
  const addPgn = (xs: string[]) => (details.push(...xs), xs.length && tags.push(xs.join(' ')));
  let pronoun: string | undefined;
  let pos = POS[main[0]]?.[k] ?? '';
  if (main[0] === 'V') {
    const stem = (aramaic ? STEM_AR : STEM_HE)[main[1]];
    const stemHe = (aramaic ? STEM_AR_NAME : STEM_HE_NAME)[main[1]];
    if (stem) add(stemHe ? `${stem[k]} (${he(stemHe)})` : stem[k]);
    const type = main[2] === 'h' && main[3] === '1' && main[5] === 's' ? VTYPE_1S_H : main[2] === 'j' && main[3] === '2' ? VTYPE_2_J : VTYPE[main[2]];
    if (type) add(TYPE_HE_NAME[main[2]] ? `${type[k]} (${he(TYPE_HE_NAME[main[2]])})` : type[k]);
    // причастие: род, число, состояние; остальные — лицо, род, число
    if (main[2] === 'r' || main[2] === 's') (addPgn(pgn('', main[3], main[4], k)), add(state(main[5])));
    else if (main.length > 3) addPgn(pgn(main[3], main[4], main[5], k));
  } else if (main[0] === 'N') {
    pos = NOUN[main[1]]?.[k] ?? pos;
    if (main[1] !== 'p') (addPgn(pgn('', main[2], main[3], k)), add(state(main[4])));
  } else if (main[0] === 'A') {
    pos = ADJ[main[1]]?.[k] ?? pos;
    addPgn(pgn('', main[2], main[3], k));
    add(state(main[4]));
  } else if (main[0] === 'P') {
    pos = PRON[main[1]]?.[k] ?? pos;
    const demo = main[1] === 'p' && i > 0 && parts[i - 1] === 'Td' ? DEMONSTRATIVE[main.slice(2, 5)] : undefined;
    addPgn(pgn(demo ? '' : main[2], main[3], main[4], k));
    if (demo) {
      pos = PRON.d[k];
      pronoun = demo[k];
      const at = prefixes.length - 1;
      if (at >= 0) prefixes[at] = { he: prefixes[at].he, t: T('артикль: «тот самый»', 'article: “that very”', 'Artikel: „jener“')[k] };
    } else if (main[1] === 'p') pronoun = (PRONOUN[main.slice(2, 5)] ?? PRONOUN[`${main[2]}c${main[4]}`])?.[k];
  } else if (main[0] === 'T') {
    pos = (PART_WORD[letters[i] ?? ''] && 'mnae'.includes(main[1]) ? PART_WORD[letters[i]][k] : '') || (PART[main[1]]?.[k] ?? pos);
  }
  let suffix: Analysis['suffix'];
  if (sufCode) {
    // у имени, причастия и инфинитива — «чей» (мой, его); у глагола — «кого» (меня, его); у предлога и частицы — «мне, ему…»
    const pg = sufCode.slice(2, 5);
    const table =
      main[0] === 'V' && main[2] === 'c' ? SUF_INF
      // у причастия ־נִי — всегда «меня» (הַמְאַזְּרֵנִי «препоясывающий меня»), остальное — «чей»
      : main[0] === 'V' && 'rs'.includes(main[2]) && sufHe === 'ני' ? SUF_OBJ
      : (main[0] === 'V' && !'rsc'.includes(main[2])) || main === 'To' ? SUF_OBJ
      : main[0] === 'R' || main[0] === 'T' || main[0] === 'C' || main[0] === 'D' ? SUF_PREP : SUFFIX;
    // редкие коды (Sp3cs, Sp1ms…) — по лицу и числу
    const row = table[pg] ?? table[`${pg[0]}m${pg[2]}`] ?? table[`${pg[0]}c${pg[2]}`];
    // ה «направления» у глагола (לְכָה) и междометия (חָלִילָה) — у OSHB, но это добавочное ה
    const kind = sufCode[1] === 'd' && (main[0] === 'V' || main === 'Tj') ? 'h' : sufCode[1];
    const t = kind === 'p' ? row?.[k] : SUF_OTHER[kind]?.[k];
    if (t) suffix = { he: sufHe, t };
  }
  const lt = letters[i] ?? '';
  const prep = main === 'R' && lt.length === 1 && PREFIX[`R:${lt}`] ? { he: lt, t: PREFIX[`R:${lt}`][k] } : undefined;
  const count = (x: string) => (x.match(/[א-ת]/g) ?? []).length;
  const all = count(letters.join(''));
  const pre = count(letters.slice(0, i).join(''));
  const suf = sufCode ? count(sufHe) : 0;
  return { prefixes, pos, details: details.filter(Boolean), tags: tags.filter(Boolean), suffix, aramaic, pronoun, prep, split: [pre, all - pre - suf, suf] };
}

/**
 * Имена Всевышнего в разборе (замечания раввина, 01.12.2026). Семь Имён, которые не стирают (Швуот 35а): Четырёхбуквенное, Адни, א-ל,
 * אֱלוֹהַּ, אֱלֹהִים, שַׁדַּי, צְבָאוֹת; и יָהּ — половина Имени. Грамматически не разбираются Четырёхбуквенное, Адни, יָהּ и שַׁדַּי (у них — только
 * приставки и пояснение); אֱלֹהִים, אֵל, אֱלוֹהַּ, צְבָאוֹת бывают и не о Всевышнем — у них разбор и пояснение.
 * num — номер слова из words/<дата>.json ('H' — Четырёхбуквенное, 'n' — имя собственное), prevNum — у предыдущего слова, word — слово с огласовками,
 * raw — разбор OSHB («HR/Np|ב/יה»).
 */
export type NameNote = 'gr.noteTetra' | 'gr.noteTetraE' | 'gr.noteAdni' | 'gr.noteYah' | 'gr.noteShaddai' | 'gr.noteElokim' | 'gr.noteEl' | 'gr.noteTzvaot' | 'gr.noteHalleluyah';
export function holyName(num: string, prevNum: string, word: string, raw: string | 0 | undefined): { holy: boolean; note: NameNote | null } {
  const v = word.replace(/[֑-ֽ֯׀׃[\]]/g, '');
  const seg = typeof raw === 'string' ? raw.split('|')[1] ?? '' : '';
  const main = seg.split('/').pop() ?? '';
  if (num === 'H') return { holy: true, note: /וִ/.test(v) ? 'gr.noteTetraE' : 'gr.noteTetra' };
  // אֲדֹנִי с хириком — «господин мой» (Йеґошуа 5:14, к ангелу) — не Имя
  if (num === '136') return /נּ?ִ/.test(v) ? { holy: false, note: null } : { holy: true, note: 'gr.noteAdni' };
  if (num === 'n' && main === 'יה' && /הּ/.test(v)) return { holy: true, note: 'gr.noteYah' };
  // הַלְלוּיָהּ одним словом (как в Теґилим Хабада): разбор — глагола הַלְלוּ, и пояснение, что в конце — Имя יָהּ
  if (seg.replace(/\//g, '') === 'הללויה') return { holy: false, note: 'gr.noteHalleluyah' };
  if (num === 'n' && main === 'שדי') return { holy: true, note: 'gr.noteShaddai' };
  if (num === '430') return { holy: false, note: 'gr.noteElokim' };
  if (num === '410' || num === '433') return { holy: false, note: 'gr.noteEl' };
  if (num === '6635' && (prevNum === 'H' || prevNum === '430')) return { holy: false, note: 'gr.noteTzvaot' };
  return { holy: false, note: null };
}
