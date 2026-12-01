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
}

type L = Record<'ru' | 'en' | 'de', string>;
const T = (ru: string, en: string, de: string): L => ({ ru, en, de });

/** the prefixes in the order they are taught: the commonest first, the pairs last */
export const PREFIXES: { code: PrefixCode; he: string; tr: L; note: L }[] = [
  {
    code: 'c', he: 'וְ', tr: T('«и»', '“and”', '„und“'),
    note: T('Перед ב, מ, פ и перед буквой со шва читается «у»: וּ.', 'Before ב, מ, פ and before a letter with sheva it is read “u”: וּ.', 'Vor ב, מ, פ und vor einem Buchstaben mit Schwa liest man „u“: וּ.'),
  },
  {
    code: 'd', he: 'הַ', tr: T('артикль «этот, тот самый»', 'the article “the”', 'der Artikel „der, die, das“'),
    note: T('После הַ следующая буква обычно с точкой внутри — удваивается: הַמֶּלֶךְ «этот царь».', 'After הַ the next letter usually gets a dot — it is doubled: הַמֶּלֶךְ “the king”.', 'Nach הַ bekommt der nächste Buchstabe meist einen Punkt — er wird verdoppelt: הַמֶּלֶךְ „der König“.'),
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
    note: T('Часто следующая буква удваивается: מִבַּיִת; перед א, ע, ר — מֵ: מֵאֶרֶץ.', 'Often the next letter is doubled: מִבַּיִת; before א, ע, ר — מֵ: מֵאֶרֶץ.', 'Oft wird der nächste Buchstabe verdoppelt: מִבַּיִת; vor א, ע, ר — מֵ: מֵאֶרֶץ.'),
  },
  {
    code: 'k', he: 'כְּ', tr: T('«как, подобно»', '“like, as”', '„wie“'),
    note: T('כַּ с патахом — «как этот»: כָּעָם «как народ».', 'כַּ with patach — “like the”: כָּעָם “like the people”.', 'כַּ mit Patach — „wie das“: כָּעָם „wie das Volk“.'),
  },
  {
    code: 's', he: 'שֶׁ', tr: T('«который, что»', '“who, which, that”', '„der, welcher, dass“'),
    note: T('В Танахе редкая: в Коэлет, Шир ґа-ширим и Теґилим. Обычно вместо неё — отдельное слово אֲשֶׁר.', 'Rare in Tanakh: in Kohelet, Shir HaShirim and Tehillim. Usually the separate word אֲשֶׁר stands instead.', 'Im Tanach selten: in Kohelet, Schir haSchirim und Tehillim. Meist steht stattdessen das Wort אֲשֶׁר.'),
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
    note: T('Та же ך, но без гласной под ней: בֵּיתֵךְ «твой дом» — так говорят женщине или городу, Циону.', 'The same ך, but with no vowel under it: בֵּיתֵךְ “your house” — said to a woman, or to a city, to Zion.', 'Dasselbe ך, aber ohne Vokal darunter: בֵּיתֵךְ „dein Haus“ — so spricht man zu einer Frau oder zu einer Stadt, zu Zion.'),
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
export type VerbCode = 'i3m' | 'it' | 'i1' | 'i1p' | 'i3p' | 'w3m' | 'wt' | 'w1' | 'w3p' | 'w1p' | 'pt' | 'p3f' | 'p2m' | 'p1' | 'p3p' | 'p1p' | 'p2p';
export const VERBS: { code: VerbCode; he: string; tr: L; note: L }[] = [
  {
    code: 'i3m', he: 'י…', tr: T('«он будет …»', '“he will …”', '„er wird …“'),
    note: T('Буква י спереди — «он», время — будущее: יֹאמַר «он скажет», יָבוֹא «он придёт».', 'A י in front — “he”, the future: יֹאמַר “he will say”, יָבוֹא “he will come”.', 'Ein י vorne — „er“, Zukunft: יֹאמַר „er wird sagen“, יָבוֹא „er wird kommen“.'),
  },
  {
    code: 'it', he: 'ת…', tr: T('«она будет … / ты будешь …»', '“she will … / you will …”', '„sie wird … / du wirst …“'),
    note: T('Буква ת спереди — «она» или «ты» (к мужчине); кто — видно из стиха: תֹּאמַר «она скажет / ты скажешь».', 'A ת in front — “she” or “you” (to a man); the verse shows which: תֹּאמַר “she will say / you will say”.', 'Ein ת vorne — „sie“ oder „du“ (zu einem Mann); welches, zeigt der Vers: תֹּאמַר „sie wird sagen / du wirst sagen“.'),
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
      'Вав переводящий: וַ с патахом и точка в следующей букве. Форма будущего с ним — прошлое: וַיֹּאמֶר «и сказал», וַיֵּלֶךְ «и пошёл». Самая частая форма глагола в рассказах Пророков.',
      'The “converting vav”: וַ with patach and a dot in the next letter. With it a future form is the past: וַיֹּאמֶר “and he said”, וַיֵּלֶךְ “and he went”. The commonest verb form in the stories of the Prophets.',
      'Das „umkehrende Waw“: וַ mit Patach und ein Punkt im nächsten Buchstaben. Damit wird eine Zukunftsform zur Vergangenheit: וַיֹּאמֶר „und er sagte“, וַיֵּלֶךְ „und er ging“. Die häufigste Verbform in den Erzählungen der Propheten.',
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
    // причастие (владелец, 01.12.2026: курс по сидуру — в утренних благословениях Всевышний «открывающий», «освобождающий»…)
    code: 'pt', he: 'פּוֹעֵל', tr: T('«…ющий» (причастие)', '“…ing” (participle)', '„…end“ (Partizip)'),
    note: T(
      'Причастие: «о» после первой буквы корня и «э» после второй — פּוֹקֵחַ «открывающий», שׁוֹמֵר «хранящий». Так в благословениях говорят о том, что Всевышний делает постоянно. У других биньянов — מ спереди: מַתִּיר «освобождающий», מְבָרֵךְ «благословляющий».',
      'The participle: “o” after the first root letter and “e” after the second — פּוֹקֵחַ “opening”, שׁוֹמֵר “guarding”. So the blessings speak of what G-d does always. Other binyanim put a מ in front: מַתִּיר “releasing”, מְבָרֵךְ “blessing”.',
      'Das Partizip: „o“ nach dem ersten Wurzelbuchstaben und „e“ nach dem zweiten — פּוֹקֵחַ „öffnend“, שׁוֹמֵר „hütend“. So sprechen die Segenssprüche von dem, was G-tt immer tut. Andere Binjanim setzen ein מ davor: מַתִּיר „befreiend“, מְבָרֵךְ „segnend“.',
    ),
  },
  {
    code: 'p3f', he: '…ָה', tr: T('«она …-ла» (прошедшее)', '“she …-ed”', '„sie hat …“'),
    note: T('Прошедшее время узнают по концу слова. Основа без окончания — «он …-л» (אָמַר «сказал»); ־ָה на конце — «она»: אָמְרָה «сказала».', 'The past is known by the end of the word. The base with no ending is “he …-ed” (אָמַר “said”); ־ָה at the end — “she”: אָמְרָה “she said”.', 'Die Vergangenheit erkennt man am Wortende. Ohne Endung — „er hat …“ (אָמַר „sagte“); ־ָה am Ende — „sie“: אָמְרָה „sie sagte“.'),
  },
  {
    code: 'p2m', he: '…תָּ', tr: T('«ты …-л»', '“you …-ed”', '„du hast …“'),
    note: T('־תָּ на конце — «ты» (к мужчине): אָמַרְתָּ «ты сказал», הָלַכְתָּ «ты пошёл».', '־תָּ at the end — “you” (to a man): אָמַרְתָּ “you said”, הָלַכְתָּ “you went”.', '־תָּ am Ende — „du“ (zu einem Mann): אָמַרְתָּ „du sagtest“, הָלַכְתָּ „du gingst“.'),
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
];
/**
 * «Имя: число и смихут» (владелец, 01.12.2026: курс «стих → корень → форма», юнит «Берешит 1:6–31» — там мн. число 58 раз, смихут 53):
 * окончания множественного числа и сопряжённая форма. Формы — настоящие, из Пророков и Писаний, по разбору Open Scriptures.
 */
export type NounCode = 'npm' | 'npf' | 'nc';
export const NOUNS: { code: NounCode; he: string; tr: L; note: L }[] = [
  {
    code: 'npm', he: '…ִים', tr: T('«много» (мужской род)', '“many” (masculine)', '„viele“ (männlich)'),
    note: T(
      '־ִים на конце — множественное число: יוֹם — יָמִים «дни», מֶלֶךְ — מְלָכִים «цари». Гласные внутри слова часто меняются, буквы корня — нет.',
      '־ִים at the end is the plural: יוֹם — יָמִים “days”, מֶלֶךְ — מְלָכִים “kings”. The vowels inside the word often change, the root letters do not.',
      '־ִים am Ende ist die Mehrzahl: יוֹם — יָמִים „Tage“, מֶלֶךְ — מְלָכִים „Könige“. Die Vokale im Wort ändern sich oft, die Wurzelbuchstaben nicht.',
    ),
  },
  {
    code: 'npf', he: '…וֹת', tr: T('«много» (женский род)', '“many” (feminine)', '„viele“ (weiblich)'),
    note: T(
      '־וֹת на конце — множественное у слов женского рода (обычно на ־ָה): מִלְחָמָה — מִלְחָמוֹת «войны». Бывает и у мужских: אָב — אָבוֹת «отцы».',
      '־וֹת at the end is the plural of feminine words (usually in ־ָה): מִלְחָמָה — מִלְחָמוֹת “wars”. Some masculine words take it too: אָב — אָבוֹת “fathers”.',
      '־וֹת am Ende ist die Mehrzahl weiblicher Wörter (meist auf ־ָה): מִלְחָמָה — מִלְחָמוֹת „Kriege“. Manche männlichen auch: אָב — אָבוֹת „Väter“.',
    ),
  },
  {
    code: 'nc', he: 'בְּנֵי …', tr: T('смихут: «… кого? чего?»', 'construct: “… of”', 'Status constructus: „… von“'),
    note: T(
      'Смихут — два слова как одно: первое меняет форму, второе отвечает «кого? чего?». בָּנִים «сыновья» → בְּנֵי יִשְׂרָאֵל «сыновья Израиля»; ־ָה → ־ַת: תּוֹרָה → תּוֹרַת.',
      'Construct — two words as one: the first changes its form, the second says “of whom, of what”. בָּנִים “sons” → בְּנֵי יִשְׂרָאֵל “the sons of Israel”; ־ָה → ־ַת: תּוֹרָה → תּוֹרַת.',
      'Status constructus — zwei Wörter wie eins: das erste ändert seine Form, das zweite sagt „wessen, wovon“. בָּנִים „Söhne“ → בְּנֵי יִשְׂרָאֵל „die Söhne Israels“; ־ָה → ־ַת: תּוֹרָה → תּוֹרַת.',
    ),
  },
];
/** an item of «Имя: число и смихут» (the key `nm:<code>`) */
export const isNoun = (it: Pick<Item, 'key'>) => it.key.startsWith('nm:');

/** the units of «Глагол в тексте»: the future (who — a letter in front), the converting vav, the past (who — the ending) */
const VERB_UNITS: VerbCode[][] = [
  ['i3m', 'it', 'i1', 'i1p', 'i3p'],
  ['w3m', 'wt', 'w1', 'w3p', 'w1p'],
  // …תֶּם «вы …-ли» — не учим пока: ни одного короткого стиха с ним в переведённых днях («Найди в стихе»)
  ['p3f', 'p2m', 'p1', 'p3p', 'p1p'],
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
  /** «Имя: число и смихут»: form, word number, letters of the plural ending */
  nforms?: Record<NounCode, [string, string, number][]>;
  words: Record<string, [string, string, string, string]>;
  /** the 7th — the endings of the words ('' — none); the 8th — the verb forms; the 9th — the noun forms ('' — none) */
  verses: [string, string, string[], string, string, string, string[]?, string[]?, string[]?][];
}
let raw: Promise<Raw | null> | null = null;
export function loadForms(): Promise<Raw | null> {
  return (raw ??= fetch(`${root()}lashon/forms.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Raw>) : null))
    .catch(() => null));
}

const LANG_AT = { ru: 1, en: 2, de: 3 } as const;
const VERSE_TR = { ru: 3, en: 4, de: 5 } as const;

/** a verse of the forms data: words, translation, place; `codes` — the prefixes of each word ('' — none) */
export interface PVerse extends Verse {
  codes: string[];
  /** the endings of the words ('' — none) */
  sfx?: string[];
  /** the verb forms of the words ('' — none) */
  vb?: string[];
  /** the noun forms of the words: plural, construct ('' — none) */
  nm?: string[];
}

export type FormsData = Raw;

/** the units of «Приставки» built from the data, in the site's language */
export function formUnits(data: Raw, locale: Locale): Unit[] {
  const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const formOf = (code: PrefixCode) =>
    (data.forms[code] ?? []).map(([he, n]): PForm => ({ he, pre: code.length, n, base: data.words[n][0], tr: data.words[n][LANG_AT[lang]] }));
  const verses: PVerse[] = data.verses.map(([key, he, codes, ru, en, de, sfx, vb, nm]) => {
    const [slug, cv] = key.split(' ');
    const book = BOOKS.find((b) => b.slug === slug);
    return { words: he.split(' '), codes, sfx, vb, nm, tr: [ru, en, de][VERSE_TR[lang] - 3], ref: `${book ? book.name[lang] : slug} ${lang === 'de' ? cv.replace(':', ',') : cv}` };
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
  // «Имя: число и смихут»: its own part of the path (`stage` 4), one unit, open at once
  const nitems = NOUNS.map((x): Item & { forms: PForm[] } => ({
    key: `nm:${x.code}`,
    he: x.he,
    tr: x.tr[lang],
    note: x.note[lang],
    forms: (data.nforms?.[x.code] ?? []).map(([he, n, suf]): PForm => ({ he, pre: 0, suf, n, base: data.words[n][0], tr: data.words[n][LANG_AT[lang]] })),
  })).filter((it) => it.forms.length >= MIN_FORMS);
  const nunits: Unit[] = nitems.length >= 2 ? [{ id: 'nm-1', track: 'forms', n: 1, items: nitems, size: nitems.length, pool: nitems, verses, stage: 4 }] : [];
  return [...units, ...sunits, ...vunits, ...nunits];
}

/** a word of a verse carries this prefix: one letter — anywhere in its prefixes (וּבְ has a ב), a pair — the prefixes begin with it */
export const hasPrefix = (codes: string, code: PrefixCode) => (code.length > 1 ? codes.startsWith(code) : codes.includes(code));
/** the words of a verse that carry the item's prefix or ending (indexes) */
export function carriers(v: PVerse, it: Item): number[] {
  const code = it.key.slice(3);
  const marks = isNoun(it) ? v.nm ?? [] : isVerb(it) ? v.vb ?? [] : isSuffix(it) ? v.sfx ?? [] : v.codes;
  return marks.map((c, i) => (c && (isSuffix(it) || isVerb(it) || isNoun(it) ? c === code : hasPrefix(c, code as PrefixCode)) ? i : -1)).filter((i) => i >= 0);
}
