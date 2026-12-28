/**
 * «Святой язык» → линия «Формы», ступень «Приставки» (владелец, 28.11.2026: «три линии — слова, формы, текст»): буквы ו ה ב ל מ כ ש,
 * которые прирастают к слову спереди. Данные — public/lashon/forms.json (scripts/lashon-forms.py): настоящие формы Пророков и Писаний
 * с приставками (основа — частое существительное, не Имя), их основы с переводом и короткие стихи с разметкой приставок по словам.
 */
import type { Item, Unit, Verse } from './lashon';
import type { Locale } from '../i18n/config';
import { root } from './tanakh';
import { BOOKS } from './tanakhCycle';

export type PrefixCode = 'c' | 'd' | 'b' | 'l' | 'm' | 'k' | 's' | 'cd' | 'cb' | 'cl' | 'cm' | 'ck';
/** окончания-местоимения: лицо, род, число (как в разборе Open Scriptures) */
export type SuffixCode = '1cs' | '2ms' | '2fs' | '3ms' | '3fs' | '1cp' | '2mp' | '2fp' | '3mp' | '3fp';

/** a real form with prefixes: the word as it stands in the verse, its base (dictionary form), the base's translation */
export interface PForm {
  he: string;
  /** how many letters in front are prefixes */
  pre: number;
  /** how many letters at the end are the ending («Окончания») */
  suf?: number;
  /** the base: its number (Strong), dictionary form and translation */
  n: string;
  base: string;
  tr: string;
  /** «Предлоги с окончаниями»: what the form itself means («ему», «со мной») and its person (`1cs`…) */
  gl?: string;
  p?: SuffixCode;
}

type L = Record<'ru' | 'en' | 'de', string>;
const T = (ru: string, en: string, de: string): L => ({ ru, en, de });

/** the prefixes in the order they are taught: the commonest first, the pairs last */
export const PREFIXES: { code: PrefixCode; he: string; tr: L; note: L }[] = [
  {
    code: 'c', he: 'וְ', tr: T('«и»', '“and”', '„und“'),
    note: T('Перед ב, מ, פ и перед буквой со шва читается «у»: וּ; перед יְ — «ви»: וִיהִי «и будет».', 'Before ב, מ, פ and before a letter with sheva it is read “u”: וּ; before יְ — “vi”: וִיהִי “and it shall be”.', 'Vor ב, מ, פ und vor einem Buchstaben mit Schwa liest man „u“: וּ; vor יְ — „wi“: וִיהִי „und es wird sein“.'),
  },
  {
    code: 'd', he: 'הַ', tr: T('артикль «этот, тот самый»', 'the article “the”', 'der Artikel „der, die, das“'),
    note: T('После הַ следующая буква обычно с точкой внутри — удваивается: הַמֶּלֶךְ «этот царь». Перед א, ע, ר точки нет, а ה — с камацем: הָאָרֶץ, הָעָם. Не спутайте с הֲ вопроса: הֲלֹא «разве не?».', 'After הַ the next letter usually gets a dot — it is doubled: הַמֶּלֶךְ “the king”. Before א, ע, ר there is no dot and the ה takes kamatz: הָאָרֶץ, הָעָם. Do not mix it up with the question הֲ: הֲלֹא “is it not?”.', 'Nach הַ bekommt der nächste Buchstabe meist einen Punkt — er wird verdoppelt: הַמֶּלֶךְ „der König“. Vor א, ע, ר gibt es keinen Punkt, und das ה hat Kamaz: הָאָרֶץ, הָעָם. Nicht verwechseln mit dem Frage-הֲ: הֲלֹא „etwa nicht?“.'),
  },
  {
    code: 'b', he: 'בְּ', tr: T('«в, на, с (помощью)»', '“in, on, with”', '„in, an, mit“'),
    note: T('בַּ с патахом — ה спряталась внутрь: «в этом»: בַּבַּיִת «в доме».', 'בַּ with patach — the ה is hidden inside: “in the”: בַּבַּיִת “in the house”.', 'בַּ mit Patach — das ה steckt darin: „im“: בַּבַּיִת „im Haus“.'),
  },
  {
    code: 'l', he: 'לְ', tr: T('«к, для»', '“to, for”', '„zu, für“'),
    note: T('לַ с патахом — «к этому»: לַמֶּלֶךְ «к царю».', 'לַ with patach — “to the”: לַמֶּלֶךְ “to the king”.', 'לַ mit Patach — „zum“: לַמֶּלֶךְ „zum König“.'),
  },
  {
    code: 'm', he: 'מִ', tr: T('«из, от»', '“from, out of”', '„aus, von“'),
    note: T('Часто следующая буква удваивается: מִבַּיִת; перед гортанными и ר (א, ה, ח, ע, ר) удвоения нет, и обычно — מֵ: מֵאֶרֶץ, מֵעִיר.', 'Often the next letter is doubled: מִבַּיִת; before the throat letters and ר (א, ה, ח, ע, ר) there is no doubling, and usually — מֵ: מֵאֶרֶץ, מֵעִיר.', 'Oft wird der nächste Buchstabe verdoppelt: מִבַּיִת; vor den Kehllauten und ר (א, ה, ח, ע, ר) gibt es keine Verdopplung, meist — מֵ: מֵאֶרֶץ, מֵעִיר.'),
  },
  {
    code: 'k', he: 'כְּ', tr: T('«как, подобно»', '“like, as”', '„wie“'),
    note: T('כַּ с патахом — «как этот»: כַּיּוֹם «как в этот день»; перед א, ע, ר — כָּ: כָּעָם «как народ».', 'כַּ with patach — “like the”: כַּיּוֹם “as on the day”; before א, ע, ר — כָּ: כָּעָם “like the people”.', 'כַּ mit Patach — „wie der“: כַּיּוֹם „wie am Tag“; vor א, ע, ר — כָּ: כָּעָם „wie das Volk“.'),
  },
  {
    code: 's', he: 'שֶׁ', tr: T('«который, что»', '“who, which, that”', '„der, welcher, dass“'),
    note: T('В Танахе редкая: чаще всего в Коэлет, Шир ґа-ширим и Теґилим (бывает и שַׁ, как в Шофтим 5:7). Обычно вместо неё — отдельное слово אֲשֶׁר.', 'Rare in Tanakh: most often in Kohelet, Shir HaShirim and Tehillim (it can also be שַׁ, as in Shoftim 5:7). Usually the separate word אֲשֶׁר stands instead.', 'Im Tanach selten: am häufigsten in Kohelet, Schir haSchirim und Tehillim (auch als שַׁ, wie in Schoftim 5,7). Meist steht stattdessen das Wort אֲשֶׁר.'),
  },
  { code: 'cd', he: 'וְהַ', tr: T('«и» + артикль', '“and the”', '„und der/die/das“'), note: T('Две приставки подряд: сначала ו, потом ה.', 'Two prefixes in a row: first ו, then ה.', 'Zwei Vorsilben hintereinander: erst ו, dann ה.') },
  { code: 'cb', he: 'וּבְ', tr: T('«и в»', '“and in”', '„und in“'), note: T('ו перед ב читается «у»: וּבְ.', 'ו before ב is read “u”: וּבְ.', 'ו vor ב liest man „u“: וּבְ.') },
  { code: 'cl', he: 'וּלְ', tr: T('«и к, и для»', '“and to, and for”', '„und zu, und für“'), note: T('ו перед буквой со шва читается «у»: וּלְ.', 'ו before a letter with sheva is read “u”: וּלְ.', 'ו vor einem Buchstaben mit Schwa liest man „u“: וּלְ.') },
  { code: 'cm', he: 'וּמִ', tr: T('«и из, и от»', '“and from”', '„und aus, und von“'), note: T('ו перед מ читается «у»: וּמִ.', 'ו before מ is read “u”: וּמִ.', 'ו vor מ liest man „u“: וּמִ.') },
  { code: 'ck', he: 'וּכְ', tr: T('«и как»', '“and like”', '„und wie“'), note: T('Две приставки: «и» и «как».', 'Two prefixes: “and” and “like”.', 'Zwei Vorsilben: „und“ und „wie“.') },
];

/**
 * «Окончания» (владелец, 29.11.2026: «продолжи работу над курсом»; следующая ступень линии «Формы»): буквы на конце слова —
 * «мой, твой, его…». Слово перед окончанием часто меняется (בַּיִת → בֵּיתוֹ), поэтому — настоящие формы Пророков и Писаний.
 */
export const SUFFIXES: { code: SuffixCode; he: string; tr: L; note: L }[] = [
  {
    code: '1cs', he: '־י', tr: T('«мой, моя»', '“my”', '„mein“'),
    note: T('Одна буква י на конце: בְּנִי «мой сын». У слова во множественном — ־ַי: יָמַי «мои дни».', 'One letter י at the end: בְּנִי “my son”. With a plural — ־ַי: יָמַי “my days”.', 'Ein Buchstabe י am Ende: בְּנִי „mein Sohn“. Bei der Mehrzahl — ־ַי: יָמַי „meine Tage“.'),
  },
  {
    code: '2ms', he: '־ךָ', tr: T('«твой» (к мужчине)', '“your” (to a man)', '„dein“ (zu einem Mann)'),
    note: T('Конечная ך с камацем: מַלְכְּךָ «твой царь»; у множественного — ־ֶיךָ: בָּנֶיךָ «твои сыновья».', 'Final ך with kamatz: מַלְכְּךָ “your king”; with a plural — ־ֶיךָ: בָּנֶיךָ “your sons”.', 'End-ך mit Kamaz: מַלְכְּךָ „dein König“; bei der Mehrzahl — ־ֶיךָ: בָּנֶיךָ „deine Söhne“.'),
  },
  {
    code: '2fs', he: '־ךְ', tr: T('«твой» (к женщине)', '“your” (to a woman)', '„dein“ (zu einer Frau)'),
    note: T('Та же ך, но со шва — без звука: בֵּיתֵךְ «твой дом» — так говорят женщине или городу, Циону.', 'The same ך, but with a silent sheva: בֵּיתֵךְ “your house” — said to a woman, or to a city, to Zion.', 'Dasselbe ך, aber mit stummem Schwa: בֵּיתֵךְ „dein Haus“ — so spricht man zu einer Frau oder zu einer Stadt, zu Zion.'),
  },
  {
    code: '3ms', he: '־וֹ', tr: T('«его»', '“his”', '„sein“'),
    note: T('ו с холамом: בֵּיתוֹ «его дом»; у множественного — ־ָיו: בָּנָיו «его сыновья».', 'ו with cholam: בֵּיתוֹ “his house”; with a plural — ־ָיו: בָּנָיו “his sons”.', 'ו mit Cholam: בֵּיתוֹ „sein Haus“; bei der Mehrzahl — ־ָיו: בָּנָיו „seine Söhne“.'),
  },
  {
    code: '3fs', he: '־הּ', tr: T('«её»', '“her”', '„ihr“'),
    note: T('ה с точкой внутри (мапик) — она читается: אַרְצָהּ «её земля»; у множественного — ־ֶיהָ.', 'ה with a dot inside (mappik) — it is pronounced: אַרְצָהּ “her land”; with a plural — ־ֶיהָ.', 'ה mit Punkt darin (Mappik) — es wird gesprochen: אַרְצָהּ „ihr Land“; bei der Mehrzahl — ־ֶיהָ.'),
  },
  {
    code: '1cp', he: '־נוּ', tr: T('«наш»', '“our”', '„unser“'),
    note: T('Те же буквы, что в אֲנַחְנוּ «мы»: מַלְכֵּנוּ «наш царь», אֲבוֹתֵינוּ «наши отцы».', 'The same letters as in אֲנַחְנוּ “we”: מַלְכֵּנוּ “our king”, אֲבוֹתֵינוּ “our fathers”.', 'Dieselben Buchstaben wie in אֲנַחְנוּ „wir“: מַלְכֵּנוּ „unser König“, אֲבוֹתֵינוּ „unsere Väter“.'),
  },
  {
    code: '2mp', he: '־כֶם', tr: T('«ваш»', '“your” (to many)', '„euer“'),
    note: T('Как в אַתֶּם «вы»: אַרְצְכֶם «ваша земля», בְּנֵיכֶם «ваши сыновья».', 'Like אַתֶּם “you”: אַרְצְכֶם “your land”, בְּנֵיכֶם “your sons”.', 'Wie in אַתֶּם „ihr“: אַרְצְכֶם „euer Land“, בְּנֵיכֶם „eure Söhne“.'),
  },
  {
    code: '2fp', he: '־כֶן', tr: T('«ваш» (к женщинам)', '“your” (to women)', '„euer“ (zu Frauen)'),
    note: T('Редкое: так говорят нескольким женщинам.', 'Rare: said to several women.', 'Selten: so spricht man zu mehreren Frauen.'),
  },
  {
    code: '3mp', he: '־ם / ־הֶם', tr: T('«их»', '“their”', '„ihr“ (von vielen)'),
    note: T('בֵּיתָם «их дом»; у множественного — ־ֵיהֶם: בְּנֵיהֶם «их сыновья».', 'בֵּיתָם “their house”; with a plural — ־ֵיהֶם: בְּנֵיהֶם “their sons”.', 'בֵּיתָם „ihr Haus“; bei der Mehrzahl — ־ֵיהֶם: בְּנֵיהֶם „ihre Söhne“.'),
  },
  {
    code: '3fp', he: '־ן / ־הֶן', tr: T('«их» (о женщинах)', '“their” (of women)', '„ihr“ (von Frauen)'),
    note: T('Как ־ָם, но с конечной ן — о женщинах: בְּנֵיהֶן «их сыновья» (матерей).', 'Like ־ָם, but with final ן — of women: בְּנֵיהֶן “their sons” (of the mothers).', 'Wie ־ָם, aber mit End-ן — von Frauen: בְּנֵיהֶן „ihre Söhne“ (der Mütter).'),
  },
];
/**
 * the units of «Окончания»: my, your, his, her; our, your (many), their; to a woman and of women.
 * ־כֶן (2fp) — not taught: two forms in the Prophets and Writings and not one short verse with it
 */
const SUFFIX_UNITS: SuffixCode[][] = [['1cs', '2ms', '3ms', '3fs'], ['1cp', '2mp', '3mp'], ['2fs', '3fp']];

/**
 * «Глагол в тексте» (владелец, 30.11.2026, замечание методиста: «курс не учит глагол — ученик знает לֵאמֹר, а в стихе видит
 * וַיֹּאמֶר»): кто и когда — по буквам формы. Три юнита: будущее (буква спереди), вав переводящий (וַ + будущее = прошлое —
 * самая частая форма рассказа в Пророках), прошедшее (буквы на конце). Формы — простого биньяна (каль), настоящие, из Пророков
 * и Писаний; время и лицо — по разбору Open Scriptures (scripts/lashon-forms.py).
 */
export type VerbCode = 'i3m' | 'it' | 'i1' | 'i1p' | 'i3p' | 'w3m' | 'wt' | 'w1' | 'w3p' | 'w1p' | 'p3f' | 'p2m' | 'p1' | 'p3p' | 'p1p' | 'p2p' | 'q3m' | 'q2m' | 'q1' | 'q3p' | 'q2p';
export const VERBS: { code: VerbCode; he: string; tr: L; note: L }[] = [
  {
    code: 'i3m', he: 'י…', tr: T('«он будет …»', '“he will …”', '„er wird …“'),
    note: T('Буква י спереди, а на конце окончания нет, — «он», время — будущее: יֹאמַר «он скажет», יָבוֹא «он придёт». С וּ на конце это уже «они»: יֹאמְרוּ «они скажут».', 'A י in front and no ending — “he”, the future: יֹאמַר “he will say”, יָבוֹא “he will come”. With וּ at the end it is “they”: יֹאמְרוּ “they will say”.', 'Ein י vorne und keine Endung — „er“, Zukunft: יֹאמַר „er wird sagen“, יָבוֹא „er wird kommen“. Mit וּ am Ende heißt es „sie“ (viele): יֹאמְרוּ „sie werden sagen“.'),
  },
  {
    code: 'it', he: 'ת…', tr: T('«она будет … / ты будешь …»', '“she will … / you will …”', '„sie wird … / du wirst …“'),
    note: T('Буква ת спереди и без окончания — «она» или «ты» (к мужчине); кто — видно из стиха: תֹּאמַר «она скажет / ты скажешь».', 'A ת in front and no ending — “she” or “you” (to a man); the verse shows which: תֹּאמַר “she will say / you will say”.', 'Ein ת vorne und keine Endung — „sie“ oder „du“ (zu einem Mann); welches, zeigt der Vers: תֹּאמַר „sie wird sagen / du wirst sagen“.'),
  },
  {
    code: 'i1', he: 'א…', tr: T('«я буду …»', '“I will …”', '„ich werde …“'),
    note: T('Буква א спереди — «я»: אֹמַר «я скажу», אֶהְיֶה «я буду».', 'An א in front — “I”: אֹמַר “I will say”, אֶהְיֶה “I will be”.', 'Ein א vorne — „ich“: אֹמַר „ich werde sagen“, אֶהְיֶה „ich werde sein“.'),
  },
  {
    code: 'i1p', he: 'נ…', tr: T('«мы будем …»', '“we will …”', '„wir werden …“'),
    note: T('Буква נ спереди — «мы»: נֵלֵךְ «мы пойдём», נַעֲשֶׂה «мы сделаем».', 'A נ in front — “we”: נֵלֵךְ “we will go”, נַעֲשֶׂה “we will do”.', 'Ein נ vorne — „wir“: נֵלֵךְ „wir werden gehen“, נַעֲשֶׂה „wir werden tun“.'),
  },
  {
    code: 'i3p', he: 'י…וּ', tr: T('«они будут …»', '“they will …”', '„sie werden …“ (viele)'),
    note: T('י спереди и וּ на конце — «они»: יֹאמְרוּ «они скажут», יָבֹאוּ «они придут».', 'A י in front and וּ at the end — “they”: יֹאמְרוּ “they will say”, יָבֹאוּ “they will come”.', 'Ein י vorne und וּ am Ende — „sie“ (viele): יֹאמְרוּ „sie werden sagen“, יָבֹאוּ „sie werden kommen“.'),
  },
  {
    code: 'w3m', he: 'וַיּ…', tr: T('«и он …» (прошлое в рассказе)', '“and he …” (the past in a story)', '„und er …“ (Vergangenheit in der Erzählung)'),
    note: T(
      'Вав переводящий: וַ с патахом и точка в следующей букве. Форма будущего с ним — прошлое: וַיֹּאמֶר «и сказал», וַיֵּלֶךְ «и пошёл». Самая частая форма глагола в рассказах Пророков. Без окончания — «он»; с וּ на конце — «они»: וַיֹּאמְרוּ «и сказали».',
      'The “converting vav”: וַ with patach and a dot in the next letter. With it a future form is the past: וַיֹּאמֶר “and he said”, וַיֵּלֶךְ “and he went”. The commonest verb form in the stories of the Prophets. No ending — “he”; with וּ at the end — “they”: וַיֹּאמְרוּ “and they said”.',
      'Das „umkehrende Waw“: וַ mit Patach und ein Punkt im nächsten Buchstaben. Damit wird eine Zukunftsform zur Vergangenheit: וַיֹּאמֶר „und er sagte“, וַיֵּלֶךְ „und er ging“. Die häufigste Verbform in den Erzählungen der Propheten. Ohne Endung — „er“; mit וּ am Ende — „sie“ (viele): וַיֹּאמְרוּ „und sie sagten“.',
    ),
  },
  {
    code: 'wt', he: 'וַתּ…', tr: T('«и она … / и ты …» (прошлое)', '“and she … / and you …” (past)', '„und sie … / und du …“ (Vergangenheit)'),
    note: T('וַ + ת: וַתֹּאמֶר «и (она) сказала», וַתֵּלֶךְ «и пошла».', 'וַ + ת: וַתֹּאמֶר “and she said”, וַתֵּלֶךְ “and she went”.', 'וַ + ת: וַתֹּאמֶר „und sie sagte“, וַתֵּלֶךְ „und sie ging“.'),
  },
  {
    code: 'w1', he: 'וָא…', tr: T('«и я …» (прошлое)', '“and I …” (past)', '„und ich …“ (Vergangenheit)'),
    note: T('Перед א вав — с камацем, без точки: וָאֹמַר «и я сказал», וָאֶשְׁמַע «и я услышал».', 'Before א the vav takes kamatz, without a dot: וָאֹמַר “and I said”, וָאֶשְׁמַע “and I heard”.', 'Vor א hat das Waw Kamaz, ohne Punkt: וָאֹמַר „und ich sagte“, וָאֶשְׁמַע „und ich hörte“.'),
  },
  {
    code: 'w3p', he: 'וַיּ…וּ', tr: T('«и они …» (прошлое)', '“and they …” (past)', '„und sie …“ (viele, Vergangenheit)'),
    note: T('וַיּ спереди и וּ на конце: וַיֹּאמְרוּ «и сказали», וַיָּבֹאוּ «и пришли».', 'וַיּ in front and וּ at the end: וַיֹּאמְרוּ “and they said”, וַיָּבֹאוּ “and they came”.', 'וַיּ vorne und וּ am Ende: וַיֹּאמְרוּ „und sie sagten“, וַיָּבֹאוּ „und sie kamen“.'),
  },
  {
    code: 'w1p', he: 'וַנּ…', tr: T('«и мы …» (прошлое)', '“and we …” (past)', '„und wir …“ (Vergangenheit)'),
    note: T('וַ + נ: וַנֵּלֶךְ «и мы пошли», וַנָּבוֹא «и мы пришли».', 'וַ + נ: וַנֵּלֶךְ “and we went”, וַנָּבוֹא “and we came”.', 'וַ + נ: וַנֵּלֶךְ „und wir gingen“, וַנָּבוֹא „und wir kamen“.'),
  },
  {
    code: 'p3f', he: '…ָה', tr: T('«она …-ла» (прошедшее)', '“she …-ed”', '„sie hat …“'),
    note: T('Прошедшее время узнают по концу слова. Основа без окончания — «он …-л» (אָמַר «сказал»); ־ָה на конце — «она»: אָמְרָה «сказала».', 'The past is known by the end of the word. The base with no ending is “he …-ed” (אָמַר “said”); ־ָה at the end — “she”: אָמְרָה “she said”.', 'Die Vergangenheit erkennt man am Wortende. Ohne Endung — „er hat …“ (אָמַר „sagte“); ־ָה am Ende — „sie“: אָמְרָה „sie sagte“.'),
  },
  {
    code: 'p2m', he: '…תָּ', tr: T('«ты …-л»', '“you …-ed”', '„du hast …“'),
    note: T('־תָּ на конце — «ты» (к мужчине): אָמַרְתָּ «ты сказал», הָלַכְתָּ «ты пошёл». Осторожно: с וְ спереди прошедшее в Пророках часто значит будущее или повеление — וְאָמַרְתָּ «и скажешь», וְהָיָה «и будет».', '־תָּ at the end — “you” (to a man): אָמַרְתָּ “you said”, הָלַכְתָּ “you went”. Careful: with וְ in front, the past in the Prophets often means the future or a command — וְאָמַרְתָּ “and you shall say”, וְהָיָה “and it shall be”.', '־תָּ am Ende — „du“ (zu einem Mann): אָמַרְתָּ „du sagtest“, הָלַכְתָּ „du gingst“. Vorsicht: mit וְ vorne bedeutet die Vergangenheit bei den Propheten oft Zukunft oder Befehl — וְאָמַרְתָּ „und du sollst sagen“, וְהָיָה „und es wird sein“.'),
  },
  {
    code: 'p1', he: '…תִּי', tr: T('«я …-л»', '“I …-ed”', '„ich habe …“'),
    note: T('־תִּי на конце — «я»: אָמַרְתִּי «я сказал», שָׁמַעְתִּי «я услышал».', '־תִּי at the end — “I”: אָמַרְתִּי “I said”, שָׁמַעְתִּי “I heard”.', '־תִּי am Ende — „ich“: אָמַרְתִּי „ich sagte“, שָׁמַעְתִּי „ich hörte“.'),
  },
  {
    code: 'p3p', he: '…וּ', tr: T('«они …-ли»', '“they …-ed”', '„sie haben …“ (viele)'),
    note: T('־וּ на конце (без приставки спереди) — «они» в прошедшем: אָמְרוּ «сказали», הָלְכוּ «пошли».', '־וּ at the end (with nothing in front) — “they” in the past: אָמְרוּ “they said”, הָלְכוּ “they went”.', '־וּ am Ende (ohne Vorsilbe) — „sie“ in der Vergangenheit: אָמְרוּ „sie sagten“, הָלְכוּ „sie gingen“.'),
  },
  {
    code: 'p1p', he: '…נוּ', tr: T('«мы …-ли»', '“we …-ed”', '„wir haben …“'),
    note: T('־נוּ на конце — «мы», как в אֲנַחְנוּ: אָמַרְנוּ «мы сказали», שָׁמַעְנוּ «мы услышали».', '־נוּ at the end — “we”, as in אֲנַחְנוּ: אָמַרְנוּ “we said”, שָׁמַעְנוּ “we heard”.', '־נוּ am Ende — „wir“, wie in אֲנַחְנוּ: אָמַרְנוּ „wir sagten“, שָׁמַעְנוּ „wir hörten“.'),
  },
  {
    code: 'p2p', he: '…תֶּם', tr: T('«вы …-ли»', '“you (many) …-ed”', '„ihr habt …“'),
    note: T('־תֶּם на конце — «вы», как в אַתֶּם: אֲמַרְתֶּם «вы сказали», עֲשִׂיתֶם «вы сделали».', '־תֶּם at the end — “you” (many), as in אַתֶּם: אֲמַרְתֶּם “you said”, עֲשִׂיתֶם “you did”.', '־תֶּם am Ende — „ihr“, wie in אַתֶּם: אֲמַרְתֶּם „ihr sagtet“, עֲשִׂיתֶם „ihr tatet“.'),
  },
  // וְ + прошедшее = будущее или повеление (владелец, 16.12.2026: юнит после замечания методиста — без него ученик переводит וְאָמַרְתָּ «и ты сказал»)
  {
    code: 'q3m', he: 'וְ…', tr: T('«и он будет …» (וְ + прошедшее)', '“and he will …” (וְ + past)', '„und er wird …“ (וְ + Vergangenheit)'),
    note: T(
      'Вав переводящий — и у прошедшего: וְ (или וּ) спереди, а форма — прошедшего времени (без буквы лица спереди). Тогда это будущее: וְהָיָה «и будет», וְאָמַר «и скажет». Сравните: וַיֹּאמֶר — «и сказал» (будущее → прошлое), וְאָמַר — «и скажет» (прошлое → будущее). Так в Пророках продолжают обещание или приказ.',
      'The converting vav works on the past too: וְ (or וּ) in front, and the form is a past one (no letter of the person in front). Then it is the future: וְהָיָה “and it will be”, וְאָמַר “and he will say”. Compare: וַיֹּאמֶר “and he said” (future → past), וְאָמַר “and he will say” (past → future). The Prophets use it to carry on a promise or a command.',
      'Das umkehrende Waw gibt es auch bei der Vergangenheit: וְ (oder וּ) vorne, und die Form ist eine Vergangenheitsform (ohne Personenbuchstaben vorne). Dann ist es Zukunft: וְהָיָה „und es wird sein“, וְאָמַר „und er wird sagen“. Vergleiche: וַיֹּאמֶר „und er sagte“ (Zukunft → Vergangenheit), וְאָמַר „und er wird sagen“ (Vergangenheit → Zukunft). So setzen die Propheten ein Versprechen oder einen Befehl fort.',
    ),
  },
  {
    code: 'q2m', he: 'וְ…תָּ', tr: T('«и ты …» — повеление или будущее', '“and you shall …” — a command or the future', '„und du sollst …“ — Befehl oder Zukunft'),
    note: T('וְ спереди и ־תָּ на конце — чаще всего приказ, продолжение повеления: וְאָמַרְתָּ «и скажи / и скажешь», וְעָשִׂיתָ «и сделай». Не «и ты сказал»!', 'וְ in front and ־תָּ at the end — most often a command, carrying on an order: וְאָמַרְתָּ “and you shall say”, וְעָשִׂיתָ “and you shall do”. Not “and you said”!', 'וְ vorne und ־תָּ am Ende — meist ein Befehl, die Fortsetzung einer Anweisung: וְאָמַרְתָּ „und du sollst sagen“, וְעָשִׂיתָ „und du sollst tun“. Nicht „und du sagtest“!'),
  },
  {
    code: 'q1', he: 'וְ…תִּי', tr: T('«и я …» — будущее', '“and I will …” — the future', '„und ich werde …“ — Zukunft'),
    note: T('וְ спереди и ־תִּי на конце — «и я буду …»: וְנָתַתִּי «и Я дам», וְהָיִיתִי «и буду». Так звучат обещания в Пророках.', 'וְ in front and ־תִּי at the end — “and I will …”: וְנָתַתִּי “and I will give”, וְהָיִיתִי “and I will be”. This is how promises sound in the Prophets.', 'וְ vorne und ־תִּי am Ende — „und ich werde …“: וְנָתַתִּי „und Ich werde geben“, וְהָיִיתִי „und ich werde sein“. So klingen Versprechen bei den Propheten.'),
  },
  {
    code: 'q3p', he: 'וְ…וּ', tr: T('«и они будут …»', '“and they will …”', '„und sie werden …“ (viele)'),
    note: T('וְ спереди и ־וּ на конце, без י спереди — «и они будут»: וְהָיוּ «и будут», וְיָדְעוּ «и узнают». С י спереди (וַיֹּאמְרוּ) — это уже прошлое «и сказали».', 'וְ in front and ־וּ at the end, with no י in front — “and they will”: וְהָיוּ “and they will be”, וְיָדְעוּ “and they will know”. With a י in front (וַיֹּאמְרוּ) it is the past “and they said”.', 'וְ vorne und ־וּ am Ende, ohne י vorne — „und sie werden“: וְהָיוּ „und sie werden sein“, וְיָדְעוּ „und sie werden erkennen“. Mit י vorne (וַיֹּאמְרוּ) ist es Vergangenheit: „und sie sagten“.'),
  },
  {
    code: 'q2p', he: 'וְ…תֶּם', tr: T('«и вы …» — повеление или будущее', '“and you (many) shall …”', '„und ihr sollt …“'),
    note: T('וְ спереди и ־תֶּם на конце — «и сделайте / и будете»: וַעֲשִׂיתֶם «и сделайте», וִהְיִיתֶם «и будете». Перед шва вав — וִ или וּ, перед хатафом — с его гласной (וַ).', 'וְ in front and ־תֶּם at the end — “and you shall …”: וַעֲשִׂיתֶם “and you shall do”, וִהְיִיתֶם “and you shall be”. Before a sheva the vav is וִ or וּ, before a chataf it takes its vowel (וַ).', 'וְ vorne und ־תֶּם am Ende — „und ihr sollt …“: וַעֲשִׂיתֶם „und ihr sollt tun“, וִהְיִיתֶם „und ihr werdet sein“. Vor einem Schwa ist das Waw וִ oder וּ, vor einem Chataf bekommt es dessen Vokal (וַ).'),
  },
];

/**
 * «Предлоги с окончаниями» (владелец, 01.12.2026: «следующие ступени линии «Формы»»): לִי «мне», לוֹ «ему», בּוֹ «в нём», אֹתוֹ
 * «его», אֵלָיו «к нему». Окончания — те же, что у имён («Окончания»), но предлог перед ними часто меняется (אֶל → אֵלָיו, מִן → מִמֶּנִּי).
 */
export type PrepCode = 'l' | 'b' | 'et' | 'el' | 'al' | 'min' | 'im' | 'it';
const P9 = (ru: string, en: string, de: string) => {
  const [r, e, d] = [ru, en, de].map((x) => x.split('|'));
  const codes: SuffixCode[] = ['1cs', '2ms', '2fs', '3ms', '3fs', '1cp', '2mp', '3mp', '3fp'];
  return Object.fromEntries(codes.map((c, i) => [c, T(r[i], e[i], d[i])])) as Record<SuffixCode, L>;
};
export const PREPS: { code: PrepCode; he: string; tr: L; note: L; gl: Partial<Record<SuffixCode, L>> }[] = [
  {
    code: 'l', he: 'לְ', tr: T('«к, для; кому»', '“to, for”', '„zu, für; wem“'),
    note: T('С окончанием — одна буква ל: לִי «мне», לוֹ «ему», לָהֶם «им». Часто значит «у»: אֵין לוֹ «нет у него».', 'With an ending — just the letter ל: לִי “to me”, לוֹ “to him”, לָהֶם “to them”. Often it means “have”: אֵין לוֹ “he has not”.', 'Mit Endung — nur der Buchstabe ל: לִי „mir“, לוֹ „ihm“, לָהֶם „ihnen“. Oft heißt es „haben“: אֵין לוֹ „er hat nicht“.'),
    gl: P9('мне|тебе|тебе (ж.)|ему|ей|нам|вам|им|им (ж.)', 'to me|to you|to you (f.)|to him|to her|to us|to you (pl.)|to them|to them (f.)', 'mir|dir|dir (w.)|ihm|ihr|uns|euch|ihnen|ihnen (w.)'),
  },
  {
    code: 'b', he: 'בְּ', tr: T('«в, на, с (помощью)»', '“in, on, with”', '„in, an, mit“'),
    note: T('Как ל: בִּי «во мне», בּוֹ «в нём», בָּהֶם «в них».', 'Like ל: בִּי “in me”, בּוֹ “in him”, בָּהֶם “in them”.', 'Wie ל: בִּי „in mir“, בּוֹ „in ihm“, בָּהֶם „in ihnen“.'),
    gl: P9('во мне|в тебе|в тебе (ж.)|в нём|в ней|в нас|в вас|в них|в них (ж.)', 'in me|in you|in you (f.)|in him|in her|in us|in you (pl.)|in them|in them (f.)', 'in mir|in dir|in dir (w.)|in ihm|in ihr|in uns|in euch|in ihnen|in ihnen (w.)'),
  },
  {
    code: 'et', he: 'אֶת', tr: T('«кого?» — показывает, на кого действие', '“whom?” — marks who is acted on', '„wen?“ — zeigt, wen die Handlung trifft'),
    note: T('С окончанием — אוֹת / אֹת с холамом: אֹתִי «меня», אֹתוֹ «его», אוֹתָם «их». Не спутайте с אִתִּי «со мной» — там хирик и точка в ת.', 'With an ending — אוֹת / אֹת with cholam: אֹתִי “me”, אֹתוֹ “him”, אוֹתָם “them”. Do not mix it up with אִתִּי “with me” — that has chirik and a dot in the ת.', 'Mit Endung — אוֹת / אֹת mit Cholam: אֹתִי „mich“, אֹתוֹ „ihn“, אוֹתָם „sie“. Nicht verwechseln mit אִתִּי „mit mir“ — dort Chirik und ein Punkt im ת.'),
    gl: P9('меня|тебя|тебя (ж.)|его|её|нас|вас|их|их (ж.)', 'me|you|you (f.)|him|her|us|you (pl.)|them|them (f.)', 'mich|dich|dich (w.)|ihn|sie (eine Frau)|uns|euch|sie (viele)|sie (Frauen)'),
  },
  {
    code: 'el', he: 'אֶל', tr: T('«к»', '“to, toward”', '„zu, hin zu“'),
    note: T('Перед окончанием — י, как у слова во множественном: אֵלַי «ко мне», אֵלָיו «к нему», אֲלֵיהֶם «к ним».', 'Before the ending comes a י, as with a plural noun: אֵלַי “to me”, אֵלָיו “to him”, אֲלֵיהֶם “to them”.', 'Vor der Endung steht ein י, wie bei einem Wort in der Mehrzahl: אֵלַי „zu mir“, אֵלָיו „zu ihm“, אֲלֵיהֶם „zu ihnen“.'),
    gl: P9('ко мне|к тебе|к тебе (ж.)|к нему|к ней|к нам|к вам|к ним|к ним (ж.)', 'to me|to you|to you (f.)|to him|to her|to us|to you (pl.)|to them|to them (f.)', 'zu mir|zu dir|zu dir (w.)|zu ihm|zu ihr|zu uns|zu euch|zu ihnen|zu ihnen (w.)'),
  },
  {
    code: 'al', he: 'עַל', tr: T('«на, над; о»', '“on, over; about”', '„auf, über“'),
    note: T('Тоже с י: עָלַי «на мне», עָלָיו «на нём, о нём», עֲלֵיהֶם «на них».', 'Also with a י: עָלַי “on me”, עָלָיו “on him, about him”, עֲלֵיהֶם “on them”.', 'Auch mit י: עָלַי „auf mir“, עָלָיו „auf ihm, über ihn“, עֲלֵיהֶם „auf ihnen“.'),
    gl: P9('на мне|на тебе|на тебе (ж.)|на нём|на ней|на нас|на вас|на них|на них (ж.)', 'on me|on you|on you (f.)|on him|on her|on us|on you (pl.)|on them|on them (f.)', 'auf mir|auf dir|auf dir (w.)|auf ihm|auf ihr|auf uns|auf euch|auf ihnen|auf ihnen (w.)'),
  },
  {
    code: 'min', he: 'מִן', tr: T('«из, от»', '“from, out of”', '„aus, von“'),
    note: T('Предлог удваивается: מִמֶּנִּי «от меня», מִמֶּנָּה «от неё»; но מִכֶּם «от вас», מֵהֶם «от них». מִמֶּנּוּ бывает и «от него», и «от нас» — решает стих.', 'The preposition doubles: מִמֶּנִּי “from me”, מִמֶּנָּה “from her”; but מִכֶּם “from you”, מֵהֶם “from them”. מִמֶּנּוּ is both “from him” and “from us” — the verse decides.', 'Die Präposition verdoppelt sich: מִמֶּנִּי „von mir“, מִמֶּנָּה „von ihr“; aber מִכֶּם „von euch“, מֵהֶם „von ihnen“. מִמֶּנּוּ ist „von ihm“ und „von uns“ — der Vers entscheidet.'),
    gl: P9('от меня|от тебя|от тебя (ж.)|от него|от неё|от нас|от вас|от них|от них (ж.)', 'from me|from you|from you (f.)|from him|from her|from us|from you (pl.)|from them|from them (f.)', 'von mir|von dir|von dir (w.)|von ihm|von ihr|von uns|von euch|von ihnen|von ihnen (w.)'),
  },
  {
    code: 'im', he: 'עִם', tr: T('«с, вместе с»', '“with”', '„mit“'),
    note: T('Перед окончанием מ удваивается: עִמִּי «со мной», עִמּוֹ «с ним», עִמָּנוּ «с нами».', 'Before the ending the מ doubles: עִמִּי “with me”, עִמּוֹ “with him”, עִמָּנוּ “with us”.', 'Vor der Endung verdoppelt sich das מ: עִמִּי „mit mir“, עִמּוֹ „mit ihm“, עִמָּנוּ „mit uns“.'),
    gl: P9('со мной|с тобой|с тобой (ж.)|с ним|с ней|с нами|с вами|с ними|с ними (ж.)', 'with me|with you|with you (f.)|with him|with her|with us|with you (pl.)|with them|with them (f.)', 'mit mir|mit dir|mit dir (w.)|mit ihm|mit ihr|mit uns|mit euch|mit ihnen|mit ihnen (w.)'),
  },
  {
    code: 'it', he: 'אִתּ־', tr: T('«с» (другое слово)', '“with” (another word)', '„mit“ (ein anderes Wort)'),
    note: T('Пишется как אֶת, но значит «с»: אִתִּי «со мной», אִתּוֹ «с ним» — с хириком и точкой в ת. Сравните: אֹתוֹ «его».', 'Spelt like אֶת, but means “with”: אִתִּי “with me”, אִתּוֹ “with him” — with chirik and a dot in the ת. Compare: אֹתוֹ “him”.', 'Geschrieben wie אֶת, bedeutet aber „mit“: אִתִּי „mit mir“, אִתּוֹ „mit ihm“ — mit Chirik und einem Punkt im ת. Vergleiche: אֹתוֹ „ihn“.'),
    gl: P9('со мной|с тобой|с тобой (ж.)|с ним|с ней|с нами|с вами|с ними|с ними (ж.)', 'with me|with you|with you (f.)|with him|with her|with us|with you (pl.)|with them|with them (f.)', 'mit mir|mit dir|mit dir (w.)|mit ihm|mit ihr|mit uns|mit euch|mit ihnen|mit ihnen (w.)'),
  },
];
/** the units: ל ב and אֶת; אֶל עַל מִן; עִם and אִתּ־ (side by side with אֶת — the dot tells them apart) */
const PREP_UNITS: PrepCode[][] = [['l', 'b', 'et'], ['el', 'al', 'min'], ['im', 'it']];

/**
 * «Биньяны» (владелец, 01.12.2026): один корень — разные значения по образцу глагола. Прошедшее «он …-л» — образец виден лучше
 * всего: נִ спереди — нифаль, точка во второй букве — пиэль, הִ — ґифиль, הִתְ — ґитпаэль. Формы — настоящие, глаголы, чей
 * заголовок словаря в этом биньяне (перевод словаря — значение этого биньяна).
 */
export type BinyanCode = 'q' | 'N' | 'p' | 'h' | 't' | 'P' | 'H';
/** будущее время в биньянах: «он будет …» и «и он …» (וַ) */
export type FutureCode = 'N' | 'p' | 'h' | 't';
export const BINYANS: { code: BinyanCode; he: string; tr: L; note: L }[] = [
  {
    code: 'q', he: 'קַל', tr: T('простое действие', 'the simple action', 'die einfache Handlung'),
    note: T('Основной биньян: ничего спереди, без точки во второй букве: שָׁמַר «хранил», אָמַר «сказал».', 'The basic binyan: nothing in front, no dot in the second letter: שָׁמַר “kept”, אָמַר “said”.', 'Der Grund-Binjan: vorne nichts, kein Punkt im zweiten Buchstaben: שָׁמַר „hütete“, אָמַר „sagte“.'),
  },
  {
    code: 'N', he: 'נִפְעַל', tr: T('с ним сделали / сам сделался', 'it was done to him / he became', 'es geschah ihm / er wurde'),
    note: T('נִ спереди: נִשְׁבַּע «поклялся», נִלְחַם «воевал», נִשְׁאַר «остался». Часто — страдательное: «был …-н».', 'נִ in front: נִשְׁבַּע “swore”, נִלְחַם “fought”, נִשְׁאַר “remained”. Often passive: “was …-ed”.', 'נִ vorne: נִשְׁבַּע „schwor“, נִלְחַם „kämpfte“, נִשְׁאַר „blieb“. Oft passiv: „wurde …“.'),
  },
  {
    code: 'p', he: 'פִּעֵל', tr: T('действие с силой, много раз', 'a strong or repeated action', 'eine starke oder wiederholte Handlung'),
    note: T('Хирик под первой буквой и точка (дагеш) во второй: דִּבֶּר «говорил», צִוָּה «повелел», בִּקֵּשׁ «искал». Если вторая — ר или гортанная, точки нет, а под первой — цере: בֵּרַךְ «благословил».', 'Chirik under the first letter and a dot (dagesh) in the second: דִּבֶּר “spoke”, צִוָּה “commanded”, בִּקֵּשׁ “sought”. If the second letter is ר or a throat letter, there is no dot and the first takes tsere: בֵּרַךְ “blessed”.', 'Chirik unter dem ersten Buchstaben und ein Punkt (Dagesch) im zweiten: דִּבֶּר „redete“, צִוָּה „gebot“, בִּקֵּשׁ „suchte“. Ist der zweite ein ר oder ein Kehllaut, gibt es keinen Punkt, und der erste hat Zere: בֵּרַךְ „segnete“.'),
  },
  {
    code: 'h', he: 'הִפְעִיל', tr: T('заставить, сделать так, чтобы…', 'to cause, to make it happen', 'veranlassen, bewirken'),
    note: T('הִ (הֵ, הוֹ) спереди: הִכָּה «поразил», הִגִּיד «рассказал», הוֹשִׁיעַ «спас». Сравните: בָּא «пришёл» — הֵבִיא «привёл».', 'הִ (הֵ, הוֹ) in front: הִכָּה “struck”, הִגִּיד “told”, הוֹשִׁיעַ “saved”. Compare: בָּא “came” — הֵבִיא “brought”.', 'הִ (הֵ, הוֹ) vorne: הִכָּה „schlug“, הִגִּיד „erzählte“, הוֹשִׁיעַ „rettete“. Vergleiche: בָּא „kam“ — הֵבִיא „brachte“.'),
  },
  {
    code: 't', he: 'הִתְפַּעֵל', tr: T('сам себя, сам с собой', 'oneself, to oneself', 'sich selbst'),
    note: T('הִתְ спереди и точка в середине: הִתְפַּלֵּל «молился», הִתְהַלֵּךְ «ходил (сам)». Перед ש, ס буквы меняются местами: הִשְׁתַּחֲוָה; перед צ ещё и ת становится ט: הִצְטַיַּדְנוּ «мы запаслись».', 'הִתְ in front and a dot in the middle: הִתְפַּלֵּל “prayed”, הִתְהַלֵּךְ “walked about”. Before ש, ס the letters swap: הִשְׁתַּחֲוָה; before צ the ת also becomes ט: הִצְטַיַּדְנוּ “we took provisions”.', 'הִתְ vorne und ein Punkt in der Mitte: הִתְפַּלֵּל „betete“, הִתְהַלֵּךְ „ging umher“. Vor ש, ס tauschen die Buchstaben: הִשְׁתַּחֲוָה; vor צ wird das ת außerdem zu ט: הִצְטַיַּדְנוּ „wir versorgten uns“.'),
  },
];
/** the units: the simple one, נִפְעַל and פִּעֵל; then הִפְעִיל and הִתְפַּעֵל */
BINYANS.push(
  {
    code: 'P', he: 'פֻּעַל', tr: T('пуаль: «с ним это сделали» (от пиэля)', 'pu’al: “it was done to him” (of pi’el)', 'Pu’al: „es wurde ihm getan“ (vom Pi’el)'),
    note: T('Страдательный пиэль: кубуц и точка во второй букве — דֻּבַּר «было сказано», יֻלַּד «родился»; причастие с מְ — מְדֻבָּר «сказанное».', 'The passive of pi’el: kubutz and a dot in the second letter — דֻּבַּר “was spoken”, יֻלַּד “was born”; the participle with מְ — מְדֻבָּר “spoken of”.', 'Das Passiv des Pi’el: Kubuz und ein Punkt im zweiten Buchstaben — דֻּבַּר „wurde gesagt“, יֻלַּד „wurde geboren“; das Partizip mit מְ — מְדֻבָּר „das Gesagte“.'),
  },
  {
    code: 'H', he: 'הָפְעַל', tr: T('ґуфаль: «его заставили, с ним так сделали» (от ґифиля)', 'huf’al: “he was made to” (of hif’il)', 'Huf’al: „man ließ ihn …“ (vom Hif’il)'),
    note: T('Страдательный ґифиль: הֻ или הָ спереди (הָ здесь читается «о» — камац катан) — הֻגַּד «было рассказано», הָשְׁלַךְ «был брошен»; причастие — מֻ: מֻשְׁלָךְ «брошенный».', 'The passive of hif’il: הֻ or הָ in front (here הָ is read “o” — kamatz katan) — הֻגַּד “was told”, הָשְׁלַךְ “was thrown”; the participle — מֻ: מֻשְׁלָךְ “thrown”.', 'Das Passiv des Hif’il: הֻ oder הָ vorne (hier wird הָ „o“ gelesen — Kamaz katan) — הֻגַּד „wurde erzählt“, הָשְׁלַךְ „wurde geworfen“; das Partizip — מֻ: מֻשְׁלָךְ „geworfen“.'),
  },
);
const BINYAN_UNITS: BinyanCode[][] = [['q', 'N', 'p'], ['h', 't'], ['P', 'H']];

/**
 * Биньяны в будущем (владелец, 01.12.2026: «доведи курс до конца»): признак — у буквы лица. יִכָּ… — нифаль (хирик и точка), יְ — пиэль (шва),
 * יַ — ґифиль (патах), יִתְ — ґитпаэль. Формы — «он будет …» и «и он …» (וַ — вав переводящий).
 */
export const FUTURES: { code: FutureCode; he: string; tr: L; note: L }[] = [
  {
    code: 'N', he: 'יִפָּעֵל', tr: T('нифаль: «с ним сделают / он сделается»', 'nif’al: “it will be done to him”', 'Nif’al: „es wird ihm getan“'),
    note: T('Хирик у буквы лица и точка в первой букве корня — на месте «пропавшей» נ: יִשָּׁבַע «поклянётся», וַיִּלָּחֶם «и воевал».', 'Chirik under the letter in front and a dot in the first root letter — where the נ “disappeared”: יִשָּׁבַע “he will swear”, וַיִּלָּחֶם “and he fought”.', 'Chirik unter dem Buchstaben vorne und ein Punkt im ersten Wurzelbuchstaben — dort, wo das נ „verschwunden“ ist: יִשָּׁבַע „er wird schwören“, וַיִּלָּחֶם „und er kämpfte“.'),
  },
  {
    code: 'p', he: 'יְפַעֵל', tr: T('пиэль: «с силой, много раз»', 'pi’el: “strongly, many times”', 'Pi’el: „stark, viele Male“'),
    note: T('Шва под буквой лица и точка во второй букве корня: יְדַבֵּר «будет говорить», וַיְצַו «и повелел».', 'Sheva under the letter in front and a dot in the second root letter: יְדַבֵּר “he will speak”, וַיְצַו “and he commanded”.', 'Schwa unter dem Buchstaben vorne und ein Punkt im zweiten Wurzelbuchstaben: יְדַבֵּר „er wird reden“, וַיְצַו „und er gebot“.'),
  },
  {
    code: 'h', he: 'יַפְעִיל', tr: T('ґифиль: «заставит, сделает так, чтобы…»', 'hif’il: “he will cause”', 'Hif’il: „er wird veranlassen“'),
    note: T('Патах под буквой лица (у некоторых глаголов — יָ или יוֹ: יָבִיא, יוֹשִׁיעַ), часто י перед последней буквой: יַגִּיד «расскажет», וַיַּשְׁלֵךְ «и бросил».', 'Patach under the letter in front (in some verbs — יָ or יוֹ: יָבִיא, יוֹשִׁיעַ), often a י before the last letter: יַגִּיד “he will tell”, וַיַּשְׁלֵךְ “and he threw”.', 'Patach unter dem Buchstaben vorne (bei manchen Verben — יָ oder יוֹ: יָבִיא, יוֹשִׁיעַ), oft ein י vor dem letzten Buchstaben: יַגִּיד „er wird erzählen“, וַיַּשְׁלֵךְ „und er warf“.'),
  },
  {
    code: 't', he: 'יִתְפַּעֵל', tr: T('ґитпаэль: «сам себя»', 'hitpa’el: “himself”', 'Hitpa’el: „sich selbst“'),
    note: T('ת сразу после буквы лица: יִתְפַּלֵּל «будет молиться»; перед ש, ס, צ буквы меняются местами: וַיִּשְׁתַּחוּ «и поклонились».', 'A ת right after the letter in front: יִתְפַּלֵּל “he will pray”; before ש, ס, צ the letters swap: וַיִּשְׁתַּחוּ “and they bowed”.', 'Ein ת gleich nach dem Buchstaben vorne: יִתְפַּלֵּל „er wird beten“; vor ש, ס, צ tauschen die Buchstaben: וַיִּשְׁתַּחוּ „und sie verneigten sich“.'),
  },
];

/** «Повелительное наклонение» (владелец, 01.12.2026): «сделай!» — кому и как сказано */
export type ImperCode = 'v2m' | 'v2f' | 'v2p' | 'vah' | 'al' | 'lo';
export const IMPERS: { code: ImperCode; he: string; tr: L; note: L }[] = [
  {
    code: 'v2m', he: 'שְׁמַע', tr: T('«сделай!» (одному)', '“do!” (to one man)', '„tu!“ (zu einem Mann)'),
    note: T('Как будущее, но без буквы спереди: תִּשְׁמַע «ты услышишь» → שְׁמַע «слушай!», לֵךְ «иди!», קוּם «встань!».', 'Like the future, but without the letter in front: תִּשְׁמַע “you will hear” → שְׁמַע “hear!”, לֵךְ “go!”, קוּם “rise!”.', 'Wie die Zukunft, aber ohne den Buchstaben vorne: תִּשְׁמַע „du wirst hören“ → שְׁמַע „höre!“, לֵךְ „geh!“, קוּם „steh auf!“.'),
  },
  {
    code: 'v2f', he: 'שִׁמְעִי', tr: T('«сделай!» (женщине)', '“do!” (to a woman)', '„tu!“ (zu einer Frau)'),
    note: T('־ִי на конце: שִׁמְעִי «слушай!», קוּמִי «встань!» — так говорят женщине или городу, Циону.', '־ִי at the end: שִׁמְעִי “hear!”, קוּמִי “rise!” — said to a woman, or to a city, to Zion.', '־ִי am Ende: שִׁמְעִי „höre!“, קוּמִי „steh auf!“ — zu einer Frau oder zu einer Stadt, zu Zion.'),
  },
  {
    code: 'v2p', he: 'שִׁמְעוּ', tr: T('«сделайте!»', '“do!” (to many)', '„tut!“'),
    note: T('־וּ на конце и ничего спереди: שִׁמְעוּ «слушайте!», לְכוּ «идите!». С буквой спереди (יִשְׁמְעוּ) — это уже «они услышат».', '־וּ at the end and nothing in front: שִׁמְעוּ “hear!”, לְכוּ “go!”. With a letter in front (יִשְׁמְעוּ) it is “they will hear”.', '־וּ am Ende und vorne nichts: שִׁמְעוּ „hört!“, לְכוּ „geht!“. Mit einem Buchstaben vorne (יִשְׁמְעוּ) heißt es „sie werden hören“.'),
  },
  {
    code: 'vah', he: 'שִׁמְעָה', tr: T('«ну-ка, сделай!» (просьба)', '“please do!” (a plea)', '„tu doch!“ (eine Bitte)'),
    note: T('־ָה на конце — усиленная просьба: שִׁמְעָה «услышь же!», קוּמָה «встань же!» — так часто обращаются к Всевышнему в Теґилим.', '־ָה at the end — a stronger plea: שִׁמְעָה “do hear!”, קוּמָה “do arise!” — often how Tehillim turns to G-d.', '־ָה am Ende — eine verstärkte Bitte: שִׁמְעָה „höre doch!“, קוּמָה „steh doch auf!“ — so wendet sich Tehillim oft an G-tt.'),
  },
];
IMPERS.push(
  {
    code: 'al', he: 'אַל תַּעֲשֶׂה', tr: T('«не делай!» (сейчас, просьба)', '“don’t do it!” (now, a plea)', '„tu es nicht!“ (jetzt, eine Bitte)'),
    note: T('Запрет на этот раз: אַל и будущее 2-го лица — אַל תִּירָא «не бойся», אַל תֹּאמַר «не говори». Повелительного с «не» в иврите нет.', 'A ban for this once: אַל and the future, “you” — אַל תִּירָא “do not fear”, אַל תֹּאמַר “do not say”. Hebrew has no imperative with “not”.', 'Ein Verbot für diesmal: אַל und die Zukunft, „du“ — אַל תִּירָא „fürchte dich nicht“, אַל תֹּאמַר „sag nicht“. Einen Imperativ mit „nicht“ gibt es im Hebräischen nicht.'),
  },
  {
    code: 'lo', he: 'לֹא תַעֲשֶׂה', tr: T('«не будешь делать» (запрет навсегда)', '“you shall not” (a ban for always)', '„du sollst nicht“ (ein Verbot für immer)'),
    note: T('Запрет навсегда, как в заповедях: לֹא и будущее — לֹא תִגְנֹב «не кради», לֹא תַעֲשׂוּ «не делайте». Тот же вид — и просто «не сделаешь».', 'A ban for always, as in the commandments: לֹא and the future — לֹא תִגְנֹב “you shall not steal”, לֹא תַעֲשׂוּ “you shall not do”. The same form also means simply “you will not do”.', 'Ein Verbot für immer, wie in den Geboten: לֹא und die Zukunft — לֹא תִגְנֹב „du sollst nicht stehlen“, לֹא תַעֲשׂוּ „ihr sollt nicht tun“. Dieselbe Form heißt auch einfach „du wirst nicht tun“.'),
  },
);
const IMPER_UNITS: ImperCode[][] = [['v2m', 'v2f', 'v2p', 'vah'], ['al', 'lo']];

/** the step of an item of «Формы» — by its key: pf приставки, sf окончания, vb глагол, pp предлоги, bn биньяны, im повеление */
export type FormKind = 'pf' | 'sf' | 'vb' | 'pp' | 'bn' | 'bf' | 'im';
export const formKind = (it: Pick<Item, 'key'>): FormKind => it.key.slice(0, 2) as FormKind;

/** the units of «Глагол в тексте»: the future (who — a letter in front), the converting vav, the past (who — the ending) */
const VERB_UNITS: VerbCode[][] = [
  ['i3m', 'it', 'i1', 'i1p', 'i3p'],
  ['w3m', 'wt', 'w1', 'w3p', 'w1p'],
  // …תֶּם «вы …-ли» (владелец, 01.12.2026): стих — подлиннее, до 18 слов (scripts/lashon-forms.py, VERSE_P2P)
  ['p3f', 'p2m', 'p1', 'p3p', 'p1p', 'p2p'],
  // וְ + прошедшее = будущее или повеление (после прошедшего: сначала узнать форму, потом — как её меняет וְ)
  ['q3m', 'q2m', 'q1', 'q3p', 'q2p'],
];
/** an item of «Глагол в тексте» (the key `vb:<code>`) */
export const isVerb = (it: Pick<Item, 'key'>) => it.key.startsWith('vb:');

/** an item of «Окончания» (the key `sf:<code>`), not of «Приставки» */
export const isSuffix = (it: Pick<Item, 'key'>) => it.key.startsWith('sf:');

/** the units of the step «Приставки»: ו ה ב ל; מ כ ש; the pairs */
const UNITS: PrefixCode[][] = [['c', 'd', 'b', 'l'], ['m', 'k', 's'], ['cd', 'cb', 'cl', 'cm', 'ck']];
/** a prefix with fewer real forms than this is left out (ש — when the data is thin) */
const MIN_FORMS = 2;

interface Raw {
  forms: Record<PrefixCode, [string, string][]>;
  sforms?: Record<SuffixCode, [string, string, number][]>;
  /** «Глагол в тексте»: form, verb number, letters in front, letters at the end */
  vforms?: Record<VerbCode, [string, string, number, number][]>;
  words: Record<string, [string, string, string, string]>;
  /** «Предлоги»: form, person, letters of the ending; «Биньяны»: form, verb, letters in front; «Повеление»: form, verb */
  pforms?: Record<PrepCode, [string, SuffixCode, number][]>;
  bforms?: Record<BinyanCode, [string, string, number][]>;
  iforms?: Record<ImperCode, [string, string][]>;
  /** биньяны в будущем: form, verb, letters in front; запрет: «אַל תִּירָא», verb */
  fforms?: Record<FutureCode, [string, string, number][]>;
  nforms?: Record<'al' | 'lo', [string, string][]>;
  /** the 7th — the endings of the words ('' — none); the 8th — the verb forms ('' — none); the 9th — the other marks */
  verses: [string, string, string[], string, string, string, string[]?, string[]?, Marks?][];
}
/** the marks of a verse's words for the later steps: pp `<предлог>-<лицо>`, bn `<биньян>` (`!` — образец виден), im `<код>` */
type Marks = Partial<Record<'pp' | 'bn' | 'bf' | 'im', string[]>>;
let raw: Promise<Raw | null> | null = null;
export function loadForms(): Promise<Raw | null> {
  return (raw ??= fetch(`${root()}lashon/forms.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Raw>) : null))
    .catch(() => null));
}

const LANG_AT = { ru: 1, en: 2, de: 3 } as const;
const VERSE_TR = { ru: 3, en: 4, de: 5 } as const;

/** a verse of the forms data: words, translation, place; `codes` — the prefixes of each word ('' — none; `l?` — a look-alike, see `carriers`) */
export interface PVerse extends Verse {
  codes: string[];
  /** the endings of the words ('' — none; `1cs?` — a look-alike: the ending of a verb or a preposition) */
  sfx?: string[];
  /** the verb forms of the words ('' — none) */
  vb?: string[];
  mk?: Marks;
}

/** the units of «Приставки» built from the data, in the site's language */
export function formUnits(data: Raw, locale: Locale): Unit[] {
  const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const formOf = (code: PrefixCode) =>
    (data.forms[code] ?? []).map(([he, n]): PForm => ({ he, pre: code.length, n, base: data.words[n][0], tr: data.words[n][LANG_AT[lang]] }));
  const verses: PVerse[] = data.verses.map(([key, he, codes, ru, en, de, sfx, vb, mk]) => {
    const [slug, cv] = key.split(' ');
    const book = BOOKS.find((b) => b.slug === slug);
    return { words: he.split(' '), codes, sfx, vb, mk, tr: [ru, en, de][VERSE_TR[lang] - 3], ref: `${book ? book.name[lang] : slug} ${lang === 'de' ? cv.replace(':', ',') : cv}` };
  });
  const items = PREFIXES.map((p): Item & { forms: PForm[] } => ({ key: `pf:${p.code}`, he: p.he, tr: p.tr[lang], note: p.note[lang], forms: formOf(p.code) })).filter(
    (it) => it.forms.length >= MIN_FORMS,
  );
  const units = UNITS.map((codes, i): Unit => {
    const its = codes.map((c) => items.find((it) => it.key === `pf:${c}`)).filter((x): x is (typeof items)[number] => !!x);
    return { id: `pf-${i + 1}`, track: 'forms', n: i + 1, items: its, size: its.length, pool: items, verses };
  }).filter((u) => u.items.length);
  // «Окончания»: the same lesson kinds, on the endings
  const sitems = SUFFIXES.map((x): Item & { forms: PForm[] } => ({
    key: `sf:${x.code}`,
    he: x.he,
    tr: x.tr[lang],
    note: x.note[lang],
    forms: (data.sforms?.[x.code] ?? []).map(([he, n, suf]): PForm => ({ he, pre: 0, suf, n, base: data.words[n][0], tr: data.words[n][LANG_AT[lang]] })),
  })).filter((it) => it.forms.length >= MIN_FORMS);
  const sunits = SUFFIX_UNITS.map((codes, i): Unit => {
    const its = codes.map((c) => sitems.find((it) => it.key === `sf:${c}`)).filter((x): x is (typeof sitems)[number] => !!x);
    // its own part of the path (`stage`): open at once, not after «Приставки»
    return { id: `sf-${i + 1}`, track: 'forms', n: i + 1, items: its, size: its.length, pool: sitems, verses, stage: 2 };
  }).filter((u) => u.items.length >= 2);
  // «Глагол в тексте»: its own part of the path (`stage` 3), open at once
  const vitems = VERBS.map((x): Item & { forms: PForm[] } => ({
    key: `vb:${x.code}`,
    he: x.he,
    tr: x.tr[lang],
    note: x.note[lang],
    forms: (data.vforms?.[x.code] ?? []).map(([he, n, pre, suf]): PForm => ({ he, pre, suf, n, base: data.words[n][0], tr: data.words[n][LANG_AT[lang]] })),
  })).filter((it) => it.forms.length >= MIN_FORMS);
  const vunits = VERB_UNITS.map((codes, i): Unit => {
    const its = codes.map((c) => vitems.find((it) => it.key === `vb:${c}`)).filter((x): x is (typeof vitems)[number] => !!x);
    return { id: `vb-${i + 1}`, track: 'forms', n: i + 1, items: its, size: its.length, pool: vitems, verses, stage: 3 };
  }).filter((u) => u.items.length >= 2);
  // «Предлоги с окончаниями»: base — the preposition itself, `gl` — what the form means
  const pitems = PREPS.map((x): Item & { forms: PForm[] } => ({
    key: `pp:${x.code}`,
    he: x.he,
    tr: x.tr[lang],
    note: x.note[lang],
    forms: (data.pforms?.[x.code] ?? [])
      .filter(([, p]) => x.gl[p])
      .map(([he, p, suf]): PForm => ({ he, pre: 0, suf, n: `p:${x.code}`, base: x.he, tr: x.tr[lang], gl: x.gl[p]![lang], p })),
  })).filter((it) => it.forms.length >= 4);
  const stepUnits = <C extends string>(prefix: string, groups: C[][], its: (Item & { forms: PForm[] })[], stage: number) =>
    groups
      .map((codes, i): Unit => {
        const list = codes.map((c) => its.find((it) => it.key === `${prefix}:${c}`)).filter((x): x is (typeof its)[number] => !!x);
        return { id: `${prefix}-${i + 1}`, track: 'forms', n: i + 1, items: list, size: list.length, pool: its, verses, stage };
      })
      .filter((u) => u.items.length >= 2);
  const verbForm = (he: string, n: string, pre = 0): PForm => ({ he, pre, n, base: data.words[n][0], tr: data.words[n][LANG_AT[lang]] });
  const bitems = BINYANS.map((x): Item & { forms: PForm[] } => ({
    key: `bn:${x.code}`, he: x.he, tr: x.tr[lang], note: x.note[lang],
    forms: (data.bforms?.[x.code] ?? []).map(([he, n, pre]) => verbForm(he, n, pre)),
  })).filter((it) => it.forms.length >= MIN_FORMS);
  const iitems = IMPERS.map((x): Item & { forms: PForm[] } => ({
    key: `im:${x.code}`, he: x.he, tr: x.tr[lang], note: x.note[lang],
    // ־ָה — the last letter lit
    forms:
      x.code === 'al' || x.code === 'lo'
        ? (data.nforms?.[x.code] ?? []).map(([he, n]) => verbForm(he, n, 2))
        : (data.iforms?.[x.code] ?? []).map(([he, n]) => ({ ...verbForm(he, n), suf: x.code === 'vah' ? 1 : x.code === 'v2m' ? 0 : 1 })),
  })).filter((it) => it.forms.length >= MIN_FORMS);
  const fitems = FUTURES.map((x): Item & { forms: PForm[] } => ({
    key: `bf:${x.code}`, he: x.he, tr: x.tr[lang], note: x.note[lang],
    forms: (data.fforms?.[x.code] ?? []).map(([he, n, pre]) => verbForm(he, n, pre)),
  })).filter((it) => it.forms.length >= MIN_FORMS);
  // the future goes on the same part of the path as «Биньяны» — after them
  return [
    ...units, ...sunits, ...vunits, ...stepUnits('pp', PREP_UNITS, pitems, 4), ...stepUnits('bn', BINYAN_UNITS, bitems, 5),
    ...stepUnits('bf', [['N', 'p', 'h', 't']], fitems, 5), ...stepUnits('im', IMPER_UNITS, iitems, 6),
  ];
}

/**
 * Одно задание — одна тема (владелец, 03.12.2026: в «Найдите слово с приставкой ל» верным было לִי — «после ламеда должно быть
 * целое слово, לִי — местоимение; задание не должно пересекаться с другими грамматическими темами»). `?` in the mark of a word of
 * a verse — a look-alike: the word only looks like one of this step and belongs to another one (scripts/lashon-forms.py):
 * prefixes — the last prefix has no whole word after it (לִי, בּוֹ — a preposition with an ending; לֵאמֹר — an infinitive);
 * endings — the ending is not «мой, твой, его» of a noun (תּוֹצִיאֵנִי «выведешь меня», לִי «мне», אֹתוֹ).
 * A verse with a Name of G-d is not in the data at all: a Name is not a tile of a game (as in the words line).
 */
const LOOKALIKE = '?';
/** the prefixes of a word without the look-alike marks: `cl?` → `cl` */
const plain = (codes: string) => codes.split(LOOKALIKE).join('');
const carries = (codes: string, code: PrefixCode) => (code.length > 1 ? plain(codes).startsWith(code) : plain(codes).includes(code));
/**
 * the word only looks like one with this prefix: `?` stands after the letter that is the look-alike (לִי — `l?`; וְלוֹ — `cl?`:
 * a look-alike of ל and of וּלְ, but a real ו; אָדוֹן «господин» is never an answer — every letter: וְלַאדֹנִי — `c?l?`)
 */
export const looksLikePrefix = (codes: string, code: PrefixCode) => carries(codes, code) && [...code].some((x) => codes.includes(x + LOOKALIKE));
/** a word of a verse carries this prefix: one letter — anywhere in its prefixes (וּבְ has a ב), a pair — the prefixes begin with it */
export const hasPrefix = (codes: string, code: PrefixCode) => carries(codes, code) && !looksLikePrefix(codes, code);
/**
 * the words of a verse that carry the item's prefix or ending (indexes). A verse with a look-alike of this item is not used for
 * it at all: the look-alike is not a right answer, and calling it a wrong one could not be explained to the learner at this step
 */
export function carriers(v: PVerse, it: Item): number[] {
  const code = it.key.slice(3);
  const kind = formKind(it);
  const marks = kind === 'vb' ? v.vb ?? [] : kind === 'sf' ? v.sfx ?? [] : kind === 'pf' ? v.codes : v.mk?.[kind] ?? [];
  if (kind === 'pf' ? marks.some((c) => looksLikePrefix(c, code as PrefixCode)) : kind === 'sf' && marks.includes(code + LOOKALIKE)) return [];
  const is = (c: string) =>
    kind === 'pf' ? hasPrefix(c, code as PrefixCode) : kind === 'pp' ? c.startsWith(`${code}-`) : kind === 'bn' || kind === 'bf' ? c.replace('!', '') === code : c === code;
  const right = marks.map((c, i) => (c && is(c) ? i : -1)).filter((i) => i >= 0);
  // «Биньяны»: a verse only where one of them shows the pattern plainly (the past «он …-л»); any form of the binyan counts.
  // הִתְפַּעֵל — any verse: its ת after the letter in front shows in every form (הִתְ, יִתְ, וַיִּתְ)
  return (kind === 'bn' || kind === 'bf') && code !== 't' && !right.some((i) => marks[i].endsWith('!')) ? [] : right;
}
