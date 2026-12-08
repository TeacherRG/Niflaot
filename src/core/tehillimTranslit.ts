/**
 * «Святое чтение» — транслит для чтения вслух: как произносить огласованный текст Теґилим (и «Аазину») буквами языка сайта.
 * Это не окошко над словом (`translit.ts` — современное чтение и «Ашем» вне молитвы), а **ашкеназское чтение, как читают
 * Теґилим в общине Хабада**: камац — «о», холам — «ой» (ru) / «o» (en, de), цере — «ей» / «ei» / «ej», ת без дагеша — «с»;
 * Имена — как их произносят, читая Теґилим (владелец, 04.11.2026): Адойной, Элоґим / Элоґейну, Эйл, Йо, Шадай.
 * ru: ה — «ґ», как везде в проекте; en — ch, tz, sh (как английские сидуры Хабада); de — ch, z, sch, w, j, «ej» (не «ei» —
 * его прочтут «ай»). Между гласными на месте א / ע в en и de — апостроф (ho'ish).
 *
 * Шва: на — в начале слова, вторая из двух, под буквой с дагеш-хазаком, перед той же буквой, после долгой гласной (цере,
 * холам, шурук, хирик с йудом, камац с метегом); после камаца без метега — нах (почти всегда закрытый слог: יָדְךָ — йодхо),
 * спорные места — в `shevaAfterKamatz` (для проверки). Шва после приставки וּ — нах («увдерех»), как читают.
 *
 * **Сефардское чтение** (`pron = 'sef'`, владелец, 04.11.2026): камац — «а», а камац катан (закрытый безударный слог:
 * перед шва-нах без метега, перед хатаф-камацем, כָּל־, повелительное זָכְרֵנוּ) — «о»; холам — «о», цере — «е» / «e», ת без дагеша — «т»;
 * Имена — Адонай, Элоґим / Элоґэйну, Эль, Йа, Шадай. По образцу сефардской Амиды (владелец, 19.11.2026): в ru цере, сеголь
 * и шва-на — «э» (мэлэх, вэ-, лэ-), цере с йудом — «эй» (Элоґэйну; en, de — «ei» / «ej»), ל на конце и перед י — «ль»
 * (ґагадоль, Эль, эльйон), «йа», «йэ», «йу», «йи» в начале слова и после гласной — «я», «е», «ю», «и» (Яаков, ешуа, Ицхак, хаим).
 * В обоих произношениях: ה на конце не читается, и с мапиком (בְּתוֹכָהּ — бэтоха); приставка перед Именем с א без гласной —
 * Имя целиком (וֵאלֹהֵי — «вэ-Элоґэй», а не «ве-Лоґе»).
 */
import type { ReadLang } from './translit';

/**
 * Язык транслита: языки сайта и украинский (владелец, 30.11.2026: «сделай транслитерацию украинскую — у нас нет украинского»;
 * по языку сайта — украинский интерфейс). uk: ה — «г» (украинское г — это h), ג — «ґ», хирик — «і»; «йа / йе / йу / йі» —
 * «я / є / ю / ї» (גּוֹיִם — «гоїм», יַעֲקֹב — «Яакойв»).
 */
export type TrLang = ReadLang | 'uk';
export const TR_LANGS: TrLang[] = ['ru', 'en', 'de', 'uk'];

type Profile = {
  qamats: string;
  /** камац катан (в сефардском — «о», в ашкеназском — как камац) */
  qamatsQatan: string;
  holam: string;
  tsere: string;
  segol: string;
  patah: string;
  hiriq: string;
  qubuts: string;
  shuruq: string;
  shevaNa: string;
  /** холам в Именах (Элоґим, Элоґейну) — без «й», как их произносят; Адойной — с «й», как обычный холам */
  namesHolam: string;
  /** согласные; у бегадкефат — [с дагешем, без] */
  cons: Record<string, string | [string, string]>;
  k: string;
  /** йуд в конце слова после патаха / камаца: חַי, עֵינַי */
  finalYod: string;
  /** апостроф между гласными на месте א / ע */
  apostrophe: boolean;
  /** йуд после цере: в ашкеназском он уже в цере («ей»), в сефардском — «Элоґэйну», «Eloheinu» */
  tsereYod?: string;
  /** сефардское (ru, uk): ל на конце и перед י — мягкая («гадоль», «Эль», «эльйон») */
  softL?: boolean;
  /** ru: «е» в начале слова и после гласной — «э» */
  eInit?: boolean;
  /** окончательная правка слова: ru-сефардское — «йа» → «я»…; uk — «йа» → «я», «йі» → «ї»… */
  sounds?: (s: string) => string;
  names: { adonai: string; elokim: string; kel: string; keli: string; kah: string; shaddai: string };
};

const PROFILES: Record<TrLang, Profile> = {
  ru: {
    qamats: 'о', holam: 'ой', tsere: 'ей', segol: 'е', patah: 'а', hiriq: 'и', qubuts: 'у', shuruq: 'у', shevaNa: 'е', namesHolam: 'о', qamatsQatan: 'о',
    cons: { ב: ['б', 'в'], ג: 'г', ד: 'д', ה: 'ґ', ו: 'в', ז: 'з', ח: 'х', ט: 'т', י: 'й', כ: ['к', 'х'], ל: 'л', מ: 'м', נ: 'н',
      ס: 'с', פ: ['п', 'ф'], צ: 'ц', ק: 'к', ר: 'р', שׁ: 'ш', שׂ: 'с', ת: ['т', 'с'] },
    k: 'к', finalYod: 'й', apostrophe: false, eInit: true,
    names: { adonai: 'Адойной', elokim: 'Элоґим', kel: 'Эйл', keli: 'Эйли', kah: 'Йо', shaddai: 'Шадай' },
  },
  en: {
    qamats: 'o', holam: 'o', tsere: 'ei', segol: 'e', patah: 'a', hiriq: 'i', qubuts: 'u', shuruq: 'u', shevaNa: 'e', namesHolam: 'o', qamatsQatan: 'o',
    cons: { ב: ['b', 'v'], ג: 'g', ד: 'd', ה: 'h', ו: 'v', ז: 'z', ח: 'ch', ט: 't', י: 'y', כ: ['k', 'ch'], ל: 'l', מ: 'm', נ: 'n',
      ס: 's', פ: ['p', 'f'], צ: 'tz', ק: 'k', ר: 'r', שׁ: 'sh', שׂ: 's', ת: ['t', 's'] },
    k: 'k', finalYod: 'i', apostrophe: true,
    names: { adonai: 'Adonoi', elokim: 'Elohim', kel: 'Eil', keli: 'Eili', kah: 'Yo', shaddai: 'Shadai' },
  },
  de: {
    qamats: 'o', holam: 'o', tsere: 'ej', segol: 'e', patah: 'a', hiriq: 'i', qubuts: 'u', shuruq: 'u', shevaNa: 'e', namesHolam: 'o', qamatsQatan: 'o',
    cons: { ב: ['b', 'w'], ג: 'g', ד: 'd', ה: 'h', ו: 'w', ז: 's', ח: 'ch', ט: 't', י: 'j', כ: ['k', 'ch'], ל: 'l', מ: 'm', נ: 'n',
      ס: 's', פ: ['p', 'f'], צ: 'z', ק: 'k', ר: 'r', שׁ: 'sch', שׂ: 's', ת: ['t', 's'] },
    k: 'k', finalYod: 'j', apostrophe: true,
    names: { adonai: 'Adonoj', elokim: 'Elohim', kel: 'Ejl', keli: 'Ejli', kah: 'Jo', shaddai: 'Schadaj' },
  },
  uk: {
    qamats: 'о', holam: 'ой', tsere: 'ей', segol: 'е', patah: 'а', hiriq: 'і', qubuts: 'у', shuruq: 'у', shevaNa: 'е', namesHolam: 'о', qamatsQatan: 'о',
    cons: { ב: ['б', 'в'], ג: 'ґ', ד: 'д', ה: 'г', ו: 'в', ז: 'з', ח: 'х', ט: 'т', י: 'й', כ: ['к', 'х'], ל: 'л', מ: 'м', נ: 'н',
      ס: 'с', פ: ['п', 'ф'], צ: 'ц', ק: 'к', ר: 'р', שׁ: 'ш', שׂ: 'с', ת: ['т', 'с'] },
    k: 'к', finalYod: 'й', apostrophe: false, sounds: (x) => ukSounds(x),
    names: { adonai: 'Адойной', elokim: 'Елогім', kel: 'Ейл', keli: 'Ейлі', kah: 'Йо', shaddai: 'Шадай' },
  },
};

/** Произношение: ашкеназское (как читают Теґилим в Хабаде, по умолчанию) или сефардское. */
export type Pron = 'ash' | 'sef';
export const PRONS: Pron[] = ['ash', 'sef'];

const SEF: Record<TrLang, Profile> = {
  ru: { ...PROFILES.ru, qamats: 'а', qamatsQatan: 'о', holam: 'о', namesHolam: 'о', tsere: 'э', segol: 'э', shevaNa: 'э', tsereYod: 'й', softL: true, sounds: (x) => ruSefSounds(x),
    cons: { ...PROFILES.ru.cons, ת: ['т', 'т'] },
    names: { adonai: 'Адонай', elokim: 'Элоґим', kel: 'Эль', keli: 'Эли', kah: 'Йа', shaddai: 'Шадай' } },
  en: { ...PROFILES.en, qamats: 'a', qamatsQatan: 'o', holam: 'o', namesHolam: 'o', tsere: 'e', tsereYod: 'i',
    cons: { ...PROFILES.en.cons, ת: ['t', 't'] },
    names: { adonai: 'Adonai', elokim: 'Elohim', kel: 'El', keli: 'Eli', kah: 'Yah', shaddai: 'Shadai' } },
  de: { ...PROFILES.de, qamats: 'a', qamatsQatan: 'o', holam: 'o', namesHolam: 'o', tsere: 'e', tsereYod: 'j',
    cons: { ...PROFILES.de.cons, ת: ['t', 't'] },
    names: { adonai: 'Adonai', elokim: 'Elohim', kel: 'El', keli: 'Eli', kah: 'Jah', shaddai: 'Schadai' } },
  uk: { ...PROFILES.uk, qamats: 'а', qamatsQatan: 'о', holam: 'о', namesHolam: 'о', tsere: 'е', tsereYod: 'й', softL: true,
    cons: { ...PROFILES.uk.cons, ת: ['т', 'т'] },
    names: { adonai: 'Адонай', elokim: 'Елогім', kel: 'Ель', keli: 'Елі', kah: 'Йа', shaddai: 'Шадай' } },
};

const SHEVA = 'ְ', HSEGOL = 'ֱ', HPATAH = 'ֲ', HQAMATS = 'ֳ', HIRIQ = 'ִ', TSERE = 'ֵ', SEGOL = 'ֶ',
  PATAH = 'ַ', QAMATS = 'ָ', HOLAM = 'ֹ', HOLAM_VAV = 'ֺ', QUBUTS = 'ֻ', DAGESH = 'ּ', METEG = 'ֽ',
  MAQAF = '־', SIN_DOT = 'ׂ', SHIN_DOT = 'ׁ', QAMATS_QATAN = 'ׇ';
const VOWELS = new Set([SHEVA, HSEGOL, HPATAH, HQAMATS, HIRIQ, TSERE, SEGOL, PATAH, QAMATS, HOLAM, HOLAM_VAV, QUBUTS, QAMATS_QATAN]);
const FINAL: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
const BEGADKEFAT = 'בגדכפת';

interface Cl {
  ch: string;
  vowel: string | null;
  dagesh: boolean;
  sin: boolean;
  meteg: boolean;
  /** холам при другой гласной у ש — в сидуре так ставят точку син (שָֹ, שִֹֽיחַ) */
  holamDot?: boolean;
  shinDot?: boolean;
}

function parse(word: string): Cl[] {
  const out: Cl[] = [];
  for (const c of word.normalize('NFD')) {
    if (c >= 'א' && c <= 'ת') out.push({ ch: FINAL[c] ?? c, vowel: null, dagesh: false, sin: false, meteg: false });
    else if (!out.length) continue;
    else {
      const cl = out[out.length - 1];
      if (c === HOLAM && cl.ch === 'ש' && cl.vowel && cl.vowel !== HOLAM) cl.holamDot = true;
      else if (VOWELS.has(c)) cl.vowel = c;
      else if (c === SHIN_DOT) cl.shinDot = true;
      else if (c === DAGESH) cl.dagesh = true;
      else if (c === SIN_DOT) cl.sin = true;
      else if (c === METEG) cl.meteg = true;
      // знаки кантилляции — не нужны
    }
  }
  for (const cl of out) if (cl.holamDot && !cl.shinDot) cl.sin = true;
  return out;
}

const skeleton = (cls: Cl[]) => cls.map((c) => c.ch).join('');

function consonant(cl: Cl, i: number, cls: Cl[], o: Profile): string {
  if (cl.ch === 'א' || cl.ch === 'ע') return '';
  // ה на конце не читается — и с точкой (мапик): בְּתוֹכָהּ — «бетоха» (владелец, 19.11.2026: так в обоих произношениях)
  if (cl.ch === 'ה' && i === cls.length - 1 && (!cl.vowel || cl.vowel === PATAH)) return '';
  const v = o.cons[cl.ch === 'ש' ? (cl.sin ? 'שׂ' : 'שׁ') : cl.ch];
  if (Array.isArray(v)) return cl.dagesh ? v[0] : v[1];
  return v ?? '';
}

/** вав — гласная (шурук, холам малэ) или согласная */
function isConsonantVav(i: number, cls: Cl[]): boolean {
  const cl = cls[i];
  if (cl.ch !== 'ו') return false;
  if (cl.dagesh && !cl.vowel) return false;
  if (cl.vowel === HOLAM && i > 0 && !cls[i - 1].vowel) return false;
  return true;
}

/** что заметить проверке: слова, где шва после камаца без метега прочитана как нах */
export const shevaAfterKamatz = new Set<string>();

function shevaIsNa(i: number, cls: Cl[], word: string): boolean {
  if (i === cls.length - 1) return false;
  const cl = cls[i];
  const prev = cls[i - 1];
  const next = cls[i + 1];
  if (i === 0) return true;
  if (i === cls.length - 2 && next.vowel === SHEVA) return false; // две шва в конце слова — обе нах: וַיֵּשְׁתְּ, קֹשְׁטְ
  if (prev.vowel === SHEVA) return true;
  if (prev.ch === 'ו' && prev.dagesh && !prev.vowel && i === 1) return false; // וּבְדֶרֶךְ — «увдерех»
  if (cl.dagesh && (!BEGADKEFAT.includes(cl.ch) || (prev.vowel && prev.vowel !== SHEVA))) return true; // дагеш хазак
  if (next && next.ch === cl.ch) return true;
  if (cl.ch === 'י' && (prev.vowel === QAMATS || prev.vowel === PATAH)) return false; // לַיְלָה, הָיְתָה
  if (prev.vowel === QAMATS && prev.meteg) return true;
  if (prev.vowel === QAMATS_QATAN) return false;
  if (prev.vowel === TSERE || prev.vowel === HOLAM) return true;
  if (prev.ch === 'ו' && (prev.dagesh || prev.vowel === HOLAM) && !isConsonantVav(i - 1, cls)) return true;
  if (prev.ch === 'י' && !prev.vowel && cls[i - 2]?.vowel === HIRIQ) return true;
  if (prev.vowel === QAMATS) shevaAfterKamatz.add(word);
  return false;
}

/** камац — катан: закрытый безударный слог (перед шва-нах без метега, перед хатаф-камацем), כָּל־ перед макафом */
function qatan(i: number, cls: Cl[], word: string, kol?: boolean): boolean {
  const cl = cls[i];
  const next = cls[i + 1];
  if (cl.meteg || !next) return false;
  if (kol && cl.ch === 'כ' && next.ch === 'ל' && !next.vowel && i + 1 === cls.length - 1) return true;
  if (next.vowel === HQAMATS) return true;
  // דְּבָרְךָ, יָדְךָ — перед окончанием ־ךָ / ־כֶם камац остаётся «а»
  const after = cls[i + 2];
  if (after?.ch === 'כ' && (i + 2 === cls.length - 1 || (i + 3 === cls.length - 1 && cls[i + 3].ch === 'מ'))) return false;
  // камац гадоль, хотя за ним шва (глагольные формы и другие исключения; разобраны все 246 слов Теґилим, 04.11.2026):
  const end = cls[cls.length - 1];
  const sk = skeleton(cls);
  if (next.ch === 'ו') return false; // שָׁוְא — «шав», הַמָּוְתָה
  if (cl.dagesh && cls[i - 1]?.vowel) return false; // нифаль: יִכָּלְמוּ, בְּהִשָּׁפְטוֹ — «йикалму»
  const shuruq = (c?: Cl) => c?.ch === 'ו' && c.dagesh && !c.vowel;
  // повелительное с ־ֵנוּ: זָכְרֵנוּ, וְכָתְבֵנוּ — «зохрэну», «вэхотвэну» (камац катан)
  if (after?.vowel === TSERE && cls[i + 3]?.ch === 'נ' && i + 4 === cls.length - 1 && shuruq(end) && next.vowel === SHEVA) {
    qatanWords.add(word);
    return true;
  }
  if (shuruq(end) || (end.ch === 'נ' && shuruq(cls[cls.length - 2]))) return false; // אָמְרוּ «амру», יֵחָלְצוּן
  if (end.ch === 'ה' && !end.vowel && !end.dagesh && cls[cls.length - 2]?.vowel === QAMATS && !sk.includes('חכמ')) return false; // שָׁמְרָה «шамра», но חָכְמָה «хохма»
  if (after?.ch === 'ת' && after.dagesh && !sk.includes('בשת')) return false; // אָמָרְתִּי «амарти», но בָּשְׁתִּי «бошти»
  if (next.ch === 'ר' && 'הלבכמ'.includes(cl.ch) && (i === 0 || (i === 1 && cls[0].ch === 'ו'))) return false; // הָרְשָׁעִים «ґарешаим»
  if (sk.includes('שרת') || (next.ch === 'ת' && after?.ch === 'נ')) return false; // מְשָׁרְתָיו «мешаретав», אֲכָלָתְנִי
  if (next.vowel === SHEVA && next.ch !== 'י' && i + 1 < cls.length - 1 && !shevaIsNa(i + 1, cls, word)) {
    qatanWords.add(word);
    return true;
  }
  return false;
}

/** что заметить проверке: слова, где камац прочитан как катан («о») по правилу закрытого слога */
export const qatanWords = new Set<string>();

function plain(cls: Cl[], o: Profile, word: string, opts: { holam?: string; kol?: boolean; prefix?: boolean } = {}): string {
  let s = '';
  const vowelOf = (v: string | null): string => {
    switch (v) {
      case HSEGOL: case SEGOL: return o.segol;
      case HPATAH: case PATAH: return o.patah;
      case HQAMATS: case QAMATS_QATAN: return o.qamatsQatan;
      case QAMATS: return o.qamats;
      case HIRIQ: return o.hiriq;
      case TSERE: return o.tsere;
      case HOLAM: case HOLAM_VAV: return opts.holam ?? o.holam;
      case QUBUTS: return o.qubuts;
      default: return '';
    }
  };
  const vowelEnd = (x: string) => /([aeiouаеэиоуыяюіїє]|ej)$/.test(x); // de: цере «ej» — тоже гласная
  for (let i = 0; i < cls.length; i++) {
    const cl = cls[i];
    const prev = cls[i - 1];
    const next = cls[i + 1];
    const last = i === cls.length - 1;
    if (cl.ch === 'ו' && !isConsonantVav(i, cls)) {
      if (cl.dagesh && !cl.vowel) s += o.shuruq;
      else {
        if (o.apostrophe && prev && (prev.ch === 'א' || prev.ch === 'ע') && vowelEnd(s)) s += "'";
        s += vowelOf(HOLAM);
      }
      continue;
    }
    // йуд без гласной — буква-гласная
    if (cl.ch === 'י' && !cl.vowel && !cl.dagesh && prev) {
      if (prev.vowel === HIRIQ) continue;
      if (prev.vowel === TSERE) {
        s += o.tsereYod ?? '';
        continue;
      }
      if (prev.vowel === SEGOL) {
        s += o.tsere.slice(o.segol.length);
        continue;
      }
      if (prev.vowel === QAMATS && next?.ch === 'ו' && i + 1 === cls.length - 1 && !next.vowel) {
        i++;
        s += consonant(next, i, cls, o); // ָיו — «ов»
        continue;
      }
      if (/й$/.test(s)) continue; // גּוֹי — «гой»
      if (last && (prev.vowel === PATAH || prev.vowel === QAMATS)) {
        s += o.finalYod;
        continue;
      }
    }
    // патах гнува: רוּחַ — руах
    if (last && cl.vowel === PATAH && (cl.ch === 'ח' || cl.ch === 'ע' || (cl.ch === 'ה' && cl.dagesh))) {
      s += vowelOf(PATAH) + consonant(cl, i, cls, o);
      continue;
    }
    let cons = consonant(cl, i, cls, o);
    if (o.softL && cl.ch === 'ל' && ((last && !opts.prefix) || (next?.ch === 'י' && (!cl.vowel || (cl.vowel === SHEVA && !shevaIsNa(i, cls, word)))))) cons = 'ль';
    if (cons && cons === o.cons['י'] && s.endsWith(cons)) cons = ''; // גּוֹיִם — гойим, не гоййим
    if (cons === 'y' && /[oe]i$/.test(s)) s = s.slice(0, -1);
    let vow = cl.vowel === SHEVA ? (shevaIsNa(i, cls, word) ? o.shevaNa : '') : vowelOf(cl.vowel);
    if (cl.vowel === QAMATS && qatan(i, cls, word, opts.kol)) vow = o.qamatsQatan;
    if (o.apostrophe && !cons && vow && vowelEnd(s)) vow = `'${vow}`;
    if (o.eInit && !cons && /^е/.test(vow) && (s === '' || vowelEnd(s))) vow = vow.replace(/^е/, 'э');
    s += cons + vow;
  }
  return o.sounds ? o.sounds(s) : s;
}

/** ru, сефардское: «йа», «йэ», «йу», «йи» в начале слова и после гласной — «я», «е», «ю», «и» (Яаков, ешуа, Ицхак, хаим) */
const ruSefSounds = (s: string) =>
  s.replace(/(^|[аэиоуяею])й([аэуи])/g, (_, a: string, v: string) => a + ({ а: 'я', э: 'е', у: 'ю', и: 'и' } as Record<string, string>)[v]);

/** uk: «йа», «йе», «йу», «йі» — «я», «є», «ю», «ї» (Яаков, єгґу, гоїм, Їсроейл); «і» на месте א / ע — как есть (гоіш, решоім) */
const ukSounds = (s: string) => s.replace(/й([аеуі])/g, (_, v: string) => ({ а: 'я', е: 'є', у: 'ю', і: 'ї' } as Record<string, string>)[v]);

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/** Имена Всевышнего — как их произносят, читая Теґилим (владелец, 04.11.2026: «можно и нужно произносить»): יהוה — Адойной, יָהּ — Йо, אֱלֹהֵינוּ — Элоґейну; не Имя — null */
function divineName(cls: Cl[], o: Profile, word: string): string | null {
  const sk = skeleton(cls);
  const prefix = (n: number) => (n ? plain(cls.slice(0, n), o, word, { prefix: true }) + (cls[n - 1].vowel === SHEVA ? o.shevaNa : '') : '');
  const join = (p: string, name: string) => (p ? `${p}-${name}` : name);
  let m: RegExpMatchArray | null;
  if ((m = sk.match(/^([והבכלמש]{0,3})יהוה$/))) {
    const n = m[1].length;
    const elokim = cls[cls.length - 1].vowel === HIRIQ || cls[n].vowel === HSEGOL; // יֱהֹוִה после אֲדֹנָי
    return join(prefix(n), elokim ? o.names.elokim : o.names.adonai);
  }
  if ((m = sk.match(/^([והבכלמש]{0,3})אדני$/)) && cls[m[1].length + 2].vowel === QAMATS) return join(prefix(m[1].length), o.names.adonai);
  if ((m = sk.match(/^([והבכלמש]{0,3})אל(ו?)ה/))) {
    const n = m[1].length;
    const plene = m[2].length;
    const ok = plene ? !cls[n + 1].vowel && cls[n + 2].vowel === HOLAM : cls[n + 1].vowel === HOLAM;
    // וֵאלֹהֵי, לֵאלֹהֵינוּ: гласная — у приставки, א без гласной; Имя всё равно целиком — «ве-Элоґей», как «ла-Адойной»
    const name = cls.slice(n).map((c, k) => (k === 0 && !c.vowel ? { ...c, vowel: HSEGOL } : c));
    if (ok) return join(prefix(n), cap(plain(name, o, word, { holam: o.namesHolam })));
  }
  if ((m = sk.match(/^([והבכלמש]{0,2})אל(י?)$/)) && cls[m[1].length].vowel === TSERE) {
    const n = m[1].length;
    if (!m[2] || cls[n + 1].vowel === HIRIQ) return join(prefix(n), m[2] ? o.names.keli : o.names.kel);
  }
  if ((m = sk.match(/^([והבכלמש]{0,2})יה$/)) && cls[cls.length - 1].dagesh) return join(prefix(m[1].length), o.names.kah);
  if (sk === 'הללויה' && cls[cls.length - 1].dagesh) {
    const w = `${plain(cls.slice(0, 4), o, word)}${o.names.kah.toLowerCase()}`;
    return o.sounds ? o.sounds(w) : w; // «ґалэлуя»
  }
  // אֱלָהָנָא «наш Б-г» в «Брих рахамана» — Имя (поэтому это благословение и засчитывается, Брахот 40б): с большой буквы
  if (sk === 'אלהנא') return cap(plain(cls, o, word));
  // שַׁדַּי — Имя; שָׂדָי «моё поле» (Теґилим 96:12, с син, без дагеша) — не Имя
  if (sk === 'שדי' && !cls[0].sin && cls[1].dagesh && (cls[1].vowel === PATAH || cls[1].vowel === QAMATS)) return o.names.shaddai;
  return null;
}

/** Кусок текста между пробелами (слова через макаф — через дефис); паcек «׀» и знаки — пустая строка. */
/**
 * Сокращения, которые читают словами (письмо Рамбана, 07.12.2026: «транслит показывает ерунду»): ה׳ — «Ашем», как при учёбе,
 * ז״ל, וגו׳. Ключ — слово без знаков препинания, кавычки — гершаим.
 */
const TEXT_ABBR: Record<string, Record<Pron, Record<TrLang, string>>> = {
  'ה׳': {
    ash: { ru: 'Ашем', en: 'Hashem', de: 'Haschem', uk: 'Гашем' },
    sef: { ru: 'Ашем', en: 'Hashem', de: 'Haschem', uk: 'Гашем' },
  },
  'ז״ל': {
    ash: { ru: 'зихройном ливрохо', en: 'zichronom livrocho', de: 'sichronom liwrocho', uk: 'зіхройном ліврохо' },
    sef: { ru: 'зихронам ливраха', en: 'zichronam livracha', de: 'sichronam liwracha', uk: 'зіхронам лівраха' },
  },
  'וגו׳': {
    ash: { ru: 'вегоймер', en: 'vegoimer', de: 'wegojmer', uk: 'вегоймер' },
    sef: { ru: 'вегомер', en: 'vegomer', de: 'wegomer', uk: 'вегомер' },
  },
};

export function translitToken(token: string, lang: TrLang, pron: Pron = 'ash'): string {
  const abbr = TEXT_ABBR[token.replace(/[.,:;!?]+$/u, '').replace(/["\u05F4]/gu, '\u05F4').replace(/['\u05F3]/gu, '\u05F3')];
  if (abbr) return abbr[pron][lang];
  token = token.replace(/\u05BA/gu, '\u05B9'); // холам хасер для вав (לֺא, אֱלֺהִים) — тот же холам
  const o = pron === 'sef' ? SEF[lang] : PROFILES[lang];
  const parts = token.split(MAQAF);
  return parts
    .map((part, k) => {
      const cls = parse(part);
      return cls.length ? (divineName(cls, o, part) ?? plain(cls, o, part, { kol: k < parts.length - 1 })) : '';
    })
    .filter(Boolean)
    .join('-');
}

/** Сокращения сидура, которые произносят буквами («Ле-шем ихуд»: שֵׁם י״ה בו״ה). */
const SIDDUR_ABBR: Record<string, Record<Pron, Record<TrLang, string>>> = {
  'י״ה': {
    ash: { ru: 'Йуд-Кей', en: 'Yud-Kei', de: 'Jud-Kej', uk: 'Йуд-Кей' },
    sef: { ru: 'Йуд-Хе', en: 'Yud-He', de: 'Jud-He', uk: 'Йуд-Ге' },
  },
  'בו״ה': {
    ash: { ru: 'бе-Вов-Кей', en: 'be-Vov-Kei', de: 'be-Wow-Kej', uk: 'бе-Вов-Кей' },
    sef: { ru: 'бе-Вав-Хе', en: 'be-Vav-He', de: 'be-Waw-He', uk: 'бе-Вав-Ге' },
  },
};

/** Слово сидура: יְיָ (так в сидуре пишут Имя) — как יהוה, «Адойной»; сокращения — буквами; дальше — как в Теґилим. */
/**
 * Сидур Хабада не пишет холам перед ש: его заменяет точка ש (משֶׁה = מֹשֶׁה, חשֶׁךְ = חֹשֶׁךְ, שְׁלשָׁה = שְׁלֹשָׁה, ישְׁבֵי = יֹשְׁבֵי).
 * Буква без огласовки (дагеш можно) прямо перед שׁ / שׂ получает холам; кроме א и ו (не читаются / шурук) и י не в начале слова
 * (буква-подпорка: אִישׁ, בִּישׁוּעָה).
 */
export function siddurHolam(part: string): string {
  return part.replace(/([\u05D0-\u05EA])(\u05BC?)(?=ש[\u0591-\u05C0\u05C7]*[\u05C1\u05C2])/gu, (m, letter: string, dagesh: string, at: number) => {
    if (letter === 'א' || letter === 'ו' || (letter === 'י' && at > 0)) return m;
    const prev = part[at - 1];
    // перед буквой — согласная без огласовки (не подпорка א / ו / י / ה): холама здесь нет
    if (prev && /[\u05D0-\u05EA]/u.test(prev) && !'אויה'.includes(prev)) return m;
    return `${letter}${dagesh}\u05B9`;
  });
}

/**
 * ו без огласовки после буквы без гласной — холам малэ, точку забыли в издании (דְּרומִית, אֲשָׁמות); после ֹא — холам уже
 * стоит на букве перед א, ו только подпорка (חַטֹּאות — «хатойс»).
 */
export function siddurBareVav(part: string): string {
  part = part.replace(/(\u05B9[\u05BC\u05C1\u05C2]*א)ו(?=[\u05D0-\u05EA])/gu, '$1');
  return part.replace(/([\u05D0-\u05EA][\u05BC\u05C1\u05C2]*)ו(?=[\u05D0-\u05EA])/gu, '$1ו\u05B9');
}

export function translitSiddurToken(token: string, lang: TrLang, pron: Pron = 'ash'): string {
  const abbr = SIDDUR_ABBR[token.replace(/["\u05F4]/gu, '\u05F4')];
  if (abbr) return abbr[pron][lang];
  const normalized = token
    .split(MAQAF)
    .map(siddurHolam)
    .map(siddurBareVav)
    .map((part) => {
      const consonants = part.replace(/[\u0591-\u05C7]/gu, '');
      if (!/^[והבכלמש]*יי$/u.test(consonants)) return part;
      return part.replace(/י[\u0591-\u05C7]*י(?=[\u0591-\u05C7]*$)/u, 'יהוה');
    })
    .join(MAQAF);
  return translitToken(normalized, lang, pron);
}

/** Стих по кускам: первое слово — с большой буквы. */
export function translitTokens(toks: string[], lang: TrLang, pron: Pron = 'ash'): string[] {
  const out = toks.map((x) => translitToken(x, lang, pron));
  const first = out.findIndex(Boolean);
  if (first >= 0) out[first] = cap(out[first]);
  return out;
}

/** Как показывать текст: иврит / транслит крупно и иврит мелко / только транслит. */
export type TrMode = 'he' | 'duo' | 'tr';
export const TR_MODES: TrMode[] = ['he', 'duo', 'tr'];
