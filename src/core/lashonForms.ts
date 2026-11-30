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
 * «Глагол» (владелец, 30.11.2026: «у курса нет грамматики — без глагола человек узнаёт слово на карточке, но не в тексте»):
 * рассказ — вав-перевёртыш (וַיֹּאמֶר «и сказал», самая частая форма глагола в повествовании Танаха), прошедшее (окончания),
 * будущее (буквы спереди). Формы — настоящие, каля, из Пророков и Писаний.
 */
export type VerbCode = 'w3ms' | 'w3fs' | 'w3mp' | 'w1cs' | 'p1cs' | 'p2ms' | 'p3fs' | 'p3cp' | 'p1cp' | 'i3ms' | 'i2ms' | 'i1cs' | 'i1cp' | 'i3mp' | 'piel' | 'hifil' | 'nifal' | 'hitpael';
export const VERBS: { code: VerbCode; he: string; tr: L; note: L }[] = [
  { code: 'w3ms', he: 'וַיִּ…', tr: T('«и он …» (рассказ о прошлом)', '“and he …” (telling of the past)', '„und er …“ (Erzählung)'),
    note: T('Вав-перевёртыш: וַ и буква будущего времени, а смысл — прошедший. Так Танах рассказывает: וַיֹּאמֶר — «и сказал».', 'The vav-consecutive: וַ and a letter of the future, yet the sense is past. So the Tanakh tells a story: וַיֹּאמֶר — “and he said”.', 'Das umkehrende Waw: וַ und ein Buchstabe der Zukunft, doch der Sinn ist Vergangenheit. So erzählt der Tanach: וַיֹּאמֶר — „und er sagte“.') },
  { code: 'w3fs', he: 'וַתִּ…', tr: T('«и она …»', '“and she …”', '„und sie …“'),
    note: T('Та же форма, но с ת — о женщине: וַתֹּאמֶר — «и сказала».', 'The same form with ת — of a woman: וַתֹּאמֶר — “and she said”.', 'Dieselbe Form mit ת — von einer Frau: וַתֹּאמֶר — „und sie sagte“.') },
  { code: 'w3mp', he: 'וַיִּ…וּ', tr: T('«и они …»', '“and they …”', '„und sie (viele) …“'),
    note: T('וַיִּ в начале и וּ на конце: וַיֹּאמְרוּ — «и сказали».', 'וַיִּ at the start and וּ at the end: וַיֹּאמְרוּ — “and they said”.', 'וַיִּ am Anfang und וּ am Ende: וַיֹּאמְרוּ — „und sie sagten“.') },
  { code: 'w1cs', he: 'וָאֶ…', tr: T('«и я …»', '“and I …”', '„und ich …“'),
    note: T('С א — о себе, ו здесь с камацем: וָאֹמַר — «и я сказал».', 'With א — of oneself, the ו here has a kamatz: וָאֹמַר — “and I said”.', 'Mit א — von sich selbst, das ו hat hier Kamaz: וָאֹמַר — „und ich sagte“.') },
  { code: 'p1cs', he: '…תִּי', tr: T('«я (сделал)» — прошедшее', '“I (did)” — past', '„ich (tat)“ — Vergangenheit'),
    note: T('В прошедшем времени «кто» — на конце: אָמַרְתִּי — «я сказал». Без окончания — «он»: אָמַר.', 'In the past “who” is at the end: אָמַרְתִּי — “I said”. With no ending — “he”: אָמַר.', 'In der Vergangenheit steht „wer“ am Ende: אָמַרְתִּי — „ich sagte“. Ohne Endung — „er“: אָמַר.') },
  { code: 'p2ms', he: '…תָּ', tr: T('«ты (сделал)»', '“you (did)”', '„du (tatest)“'),
    note: T('К мужчине: אָמַרְתָּ — «ты сказал».', 'To a man: אָמַרְתָּ — “you said”.', 'Zu einem Mann: אָמַרְתָּ — „du sagtest“.') },
  { code: 'p3fs', he: '…ָה', tr: T('«она (сделала)»', '“she (did)”', '„sie (tat)“'),
    note: T('אָמְרָה — «она сказала».', 'אָמְרָה — “she said”.', 'אָמְרָה — „sie sagte“.') },
  { code: 'p3cp', he: '…וּ', tr: T('«они (сделали)»', '“they (did)”', '„sie (taten)“'),
    note: T('אָמְרוּ — «они сказали».', 'אָמְרוּ — “they said”.', 'אָמְרוּ — „sie sagten“.') },
  { code: 'p1cp', he: '…נוּ', tr: T('«мы (сделали)»', '“we (did)”', '„wir (taten)“'),
    note: T('Как в אֲנַחְנוּ «мы»: אָמַרְנוּ — «мы сказали».', 'As in אֲנַחְנוּ “we”: אָמַרְנוּ — “we said”.', 'Wie in אֲנַחְנוּ „wir“: אָמַרְנוּ — „wir sagten“.') },
  { code: 'i3ms', he: 'יִ…', tr: T('«он (сделает)» — будущее', '“he (will do)” — future', '„er (wird tun)“ — Zukunft'),
    note: T('В будущем времени «кто» — буква спереди: יֹאמַר — «он скажет».', 'In the future “who” is a letter in front: יֹאמַר — “he will say”.', 'In der Zukunft steht „wer“ als Buchstabe vorn: יֹאמַר — „er wird sagen“.') },
  { code: 'i2ms', he: 'תִּ…', tr: T('«ты (сделаешь)» или «она (сделает)»', '“you (will do)” or “she (will do)”', '„du (wirst tun)“ oder „sie (wird tun)“'),
    note: T('תֹּאמַר — «ты скажешь» или «она скажет»: кто — видно по смыслу стиха.', 'תֹּאמַר — “you will say” or “she will say”: who — by the sense of the verse.', 'תֹּאמַר — „du wirst sagen“ oder „sie wird sagen“: wer — nach dem Sinn des Verses.') },
  { code: 'i1cs', he: 'אֶ…', tr: T('«я (сделаю)»', '“I (will do)”', '„ich (werde tun)“'),
    note: T('אֹמַר — «я скажу».', 'אֹמַר — “I will say”.', 'אֹמַר — „ich werde sagen“.') },
  { code: 'i1cp', he: 'נִ…', tr: T('«мы (сделаем)»', '“we (will do)”', '„wir (werden tun)“'),
    note: T('נֹאמַר — «мы скажем».', 'נֹאמַר — “we will say”.', 'נֹאמַר — „wir werden sagen“.') },
  { code: 'i3mp', he: 'יִ…וּ', tr: T('«они (сделают)»', '“they (will do)”', '„sie (werden tun)“'),
    note: T('יִ спереди и וּ на конце: יֹאמְרוּ — «они скажут».', 'יִ in front and וּ at the end: יֹאמְרוּ — “they will say”.', 'יִ vorn und וּ am Ende: יֹאמְרוּ — „sie werden sagen“.') },
  // биньяны (владелец, 30.11.2026: «дальше — биньяны»): тот же корень — другое действие; форма — «он сделал» (у הִתְפַּעֵל — и другие лица)
  { code: 'piel', he: 'פִּעֵל', tr: T('пиэль — действие усиленное или направленное на другого', 'pi’el — the action intensified or done to another', 'Pi‘el — die Handlung verstärkt oder an einem anderen'),
    note: T('Точка в средней букве, под первой — хирик: דִּבֶּר — «говорил», שִׁלַּח — «отослал» (от «послать»).', 'A dot in the middle letter, a chirik under the first: דִּבֶּר — “he spoke”, שִׁלַּח — “he sent away” (from “to send”).', 'Ein Punkt im mittleren Buchstaben, Chirik unter dem ersten: דִּבֶּר — „er redete“, שִׁלַּח — „er schickte fort“ (von „schicken“).') },
  { code: 'hifil', he: 'הִפְעִיל', tr: T('хифиль — «заставить, сделать так, чтобы»', 'hif’il — “to cause, to make (someone) do”', 'Hif‘il — „veranlassen, machen, dass“'),
    note: T('Спереди הִ / הֵ, внутри часто י: הֵבִיא — «привёл» (заставил прийти), הוֹצִיא — «вывел» (от «выйти»).', 'הִ / הֵ in front, often a י inside: הֵבִיא — “he brought” (made come), הוֹצִיא — “he took out” (from “to go out”).', 'Vorn הִ / הֵ, innen oft ein י: הֵבִיא — „er brachte“ (ließ kommen), הוֹצִיא — „er führte hinaus“ (von „hinausgehen“).') },
  { code: 'nifal', he: 'נִפְעַל', tr: T('нифаль — «с ним это сделали», страдательный', 'nif’al — “it was done to him”, the passive', 'Nif‘al — „es wurde mit ihm getan“, das Passiv'),
    note: T('Спереди נִ: נִתַּן — «был дан» (от «дать»), נִשְׁמַע — «был услышан».', 'נִ in front: נִתַּן — “it was given” (from “to give”), נִשְׁמַע — “it was heard”.', 'Vorn נִ: נִתַּן — „es wurde gegeben“ (von „geben“), נִשְׁמַע — „es wurde gehört“.') },
  { code: 'hitpael', he: 'הִתְפַּעֵל', tr: T('хитпаэль — «себя, сам с собой, друг друга»', 'hitpa’el — “oneself, each other”', 'Hitpa‘el — „sich selbst, einander“'),
    note: T('Спереди הִתְ: הִתְפַּלֵּל — «молился», הִתְקַבְּצוּ — «собрались», הִתְחַזַּק — «укрепился».', 'הִתְ in front: הִתְפַּלֵּל — “he prayed”, הִתְקַבְּצוּ — “they gathered”, הִתְחַזַּק — “he strengthened himself”.', 'Vorn הִתְ: הִתְפַּלֵּל — „er betete“, הִתְקַבְּצוּ — „sie versammelten sich“, הִתְחַזַּק — „er stärkte sich“.') },
];
/** the units of «Глагол»: the story, the past, the future, the binyanim */
const VERB_UNITS: VerbCode[][] = [['w3ms', 'w3fs', 'w3mp', 'w1cs'], ['p1cs', 'p2ms', 'p3fs', 'p3cp', 'p1cp'], ['i3ms', 'i2ms', 'i1cs', 'i1cp', 'i3mp'], ['piel', 'hifil', 'nifal', 'hitpael']];
/** a binyan item (its prefix letters are the binyan's, the form — of another binyan than the dictionary's) */
export const isBinyan = (it: Pick<Item, 'key'>) => /^vb:(piel|hifil|nifal|hitpael)$/.test(it.key);

/**
 * «Предлоги с окончаниями» (владелец, 30.11.2026: «дальше — окончания у предлогов»): לִי «мне», בּוֹ «в нём», אֹתָם «их», עִמָּנוּ «с нами»,
 * אֵלָיו «к нему», עָלֶיהָ «на ней», מִמֶּנּוּ «от него». Все формы — частые слова Танаха (проверено по Open Scriptures: от 20 до 1036 раз).
 * Юнит — один предлог в семи лицах (мой, твой — к мужчине, его, её, наш, ваш, их); מִמֶּנּוּ — и «от него», и «от нас», поэтому шесть.
 */
type PrepId = 'l' | 'b' | 'et' | 'im' | 'el' | 'al' | 'min';
const PERSONS = ['1cs', '2ms', '3ms', '3fs', '1cp', '2mp', '3mp'];
const PREPS: { id: PrepId; he: string; forms: string[]; tr: L; ru: string[]; en: string[]; de: string[] }[] = [
  { id: 'l', he: 'לְ', forms: ['לִי', 'לְךָ', 'לוֹ', 'לָהּ', 'לָנוּ', 'לָכֶם', 'לָהֶם'], tr: T('לְ «к, для» + окончание', 'לְ “for, to” + an ending', 'לְ „für, zu“ + Endung'),
    ru: ['мне', 'тебе', 'ему', 'ей', 'нам', 'вам', 'им'], en: ['for me', 'for you', 'for him', 'for her', 'for us', 'for you (pl.)', 'for them'], de: ['mir', 'dir', 'ihm', 'ihr', 'uns', 'euch', 'ihnen'] },
  { id: 'b', he: 'בְּ', forms: ['בִּי', 'בְּךָ', 'בּוֹ', 'בָּהּ', 'בָּנוּ', 'בָּכֶם', 'בָּהֶם'], tr: T('בְּ «в» + окончание', 'בְּ “in” + an ending', 'בְּ „in“ + Endung'),
    ru: ['во мне', 'в тебе', 'в нём', 'в ней', 'в нас', 'в вас', 'в них'], en: ['in me', 'in you', 'in him', 'in her', 'in us', 'in you (pl.)', 'in them'], de: ['in mir', 'in dir', 'in ihm', 'in ihr', 'in uns', 'in euch', 'in ihnen'] },
  { id: 'et', he: 'אֵת', forms: ['אֹתִי', 'אֹתְךָ', 'אֹתוֹ', 'אֹתָהּ', 'אֹתָנוּ', 'אֶתְכֶם', 'אֹתָם'], tr: T('אֵת (кого? что?) + окончание', 'אֵת (whom?) + an ending', 'אֵת (wen?) + Endung'),
    ru: ['меня', 'тебя', 'его', 'её', 'нас', 'вас', 'их'], en: ['me', 'you', 'him', 'her', 'us', 'you (pl.)', 'them'], de: ['mich', 'dich', 'ihn', 'sie (eine Frau)', 'uns', 'euch', 'sie (viele)'] },
  { id: 'im', he: 'עִם', forms: ['עִמִּי', 'עִמְּךָ', 'עִמּוֹ', 'עִמָּהּ', 'עִמָּנוּ', 'עִמָּכֶם', 'עִמָּם'], tr: T('עִם «с» + окончание', 'עִם “with” + an ending', 'עִם „mit“ + Endung'),
    ru: ['со мной', 'с тобой', 'с ним', 'с ней', 'с нами', 'с вами', 'с ними'], en: ['with me', 'with you', 'with him', 'with her', 'with us', 'with you (pl.)', 'with them'], de: ['mit mir', 'mit dir', 'mit ihm', 'mit ihr', 'mit uns', 'mit euch', 'mit ihnen'] },
  { id: 'el', he: 'אֶל', forms: ['אֵלַי', 'אֵלֶיךָ', 'אֵלָיו', 'אֵלֶיהָ', 'אֵלֵינוּ', 'אֲלֵיכֶם', 'אֲלֵיהֶם'], tr: T('אֶל «к» + окончание', 'אֶל “to, toward” + an ending', 'אֶל „zu“ + Endung'),
    ru: ['ко мне', 'к тебе', 'к нему', 'к ней', 'к нам', 'к вам', 'к ним'], en: ['to me', 'to you', 'to him', 'to her', 'to us', 'to you (pl.)', 'to them'], de: ['zu mir', 'zu dir', 'zu ihm', 'zu ihr', 'zu uns', 'zu euch', 'zu ihnen'] },
  { id: 'al', he: 'עַל', forms: ['עָלַי', 'עָלֶיךָ', 'עָלָיו', 'עָלֶיהָ', 'עָלֵינוּ', 'עֲלֵיכֶם', 'עֲלֵיהֶם'], tr: T('עַל «на, о» + окончание', 'עַל “on, about” + an ending', 'עַל „auf, über“ + Endung'),
    ru: ['на мне', 'на тебе', 'на нём', 'на ней', 'на нас', 'на вас', 'на них'], en: ['on me', 'on you', 'on him', 'on her', 'on us', 'on you (pl.)', 'on them'], de: ['auf mir', 'auf dir', 'auf ihm', 'auf ihr', 'auf uns', 'auf euch', 'auf ihnen'] },
  { id: 'min', he: 'מִן', forms: ['מִמֶּנִּי', 'מִמְּךָ', 'מִמֶּנּוּ', 'מִמֶּנָּה', '', 'מִכֶּם', 'מֵהֶם'], tr: T('מִן «от, из» + окончание', 'מִן “from” + an ending', 'מִן „von, aus“ + Endung'),
    ru: ['от меня', 'от тебя', 'от него (и «от нас»)', 'от неё', '', 'от вас', 'от них'], en: ['from me', 'from you', 'from him (also “from us”)', 'from her', '', 'from you (pl.)', 'from them'], de: ['von mir', 'von dir', 'von ihm (auch „von uns“)', 'von ihr', '', 'von euch', 'von ihnen'] },
];
/** an item of «Предлоги с окончаниями» (`pp:<предлог>-<лицо>`) */
export const isPrep = (it: Pick<Item, 'key'>) => it.key.startsWith('pp:');
/** the units of «Предлоги с окончаниями»: one preposition in all its persons; `stage` 4, its own part of the path */
export function prepUnits(locale: Locale): Unit[] {
  const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const all: Item[] = [];
  const units = PREPS.map((p, i): Unit => {
    const items = p.forms
      .map((he, k): Item | null => (he ? { key: `pp:${p.id}-${PERSONS[k]}`, he, tr: p[lang][k], note: p.tr[lang] } : null))
      .filter((x): x is Item => !!x);
    all.push(...items);
    return { id: `pp-${i + 1}`, track: 'forms', n: i + 1, items, size: 4, pool: [], stage: 4 };
  });
  units.forEach((u) => (u.pool = [...u.items, ...all.filter((x) => !u.items.includes(x))]));
  return units;
}
/** the title of a preposition unit: its preposition */
export const prepOf = (u: Unit) => PREPS[u.n - 1]?.he ?? '';
/** an item of «Глагол» (the key `vb:<code>`) */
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
  /** «Глагол»: [form, verb number, prefix letters, ending letters] */
  vforms?: Record<VerbCode, [string, string, number, number][]>;
  words: Record<string, [string, string, string, string]>;
  /** the 7th — the endings of the words ('' — none) */
  verses: [string, string, string[], string, string, string, string[]?][];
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
}

/** the units of «Приставки» built from the data, in the site's language */
export function formUnits(data: Raw, locale: Locale): Unit[] {
  const lang = locale === 'en' || locale === 'de' ? locale : 'ru';
  const formOf = (code: PrefixCode) =>
    (data.forms[code] ?? []).map(([he, n]): PForm => ({ he, pre: code.length, n, base: data.words[n][0], tr: data.words[n][LANG_AT[lang]] }));
  const verses: PVerse[] = data.verses.map(([key, he, codes, ru, en, de, sfx]) => {
    const [slug, cv] = key.split(' ');
    const book = BOOKS.find((b) => b.slug === slug);
    return { words: he.split(' '), codes, sfx, tr: [ru, en, de][VERSE_TR[lang] - 3], ref: `${book ? book.name[lang] : slug} ${lang === 'de' ? cv.replace(':', ',') : cv}` };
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
  // «Глагол»: the same lesson kinds — what the form means («и он …», «мы …»), which verb it is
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
  return [...units, ...sunits, ...vunits, ...prepUnits(locale)];
}

/** the code of a prefix item ('pf:cd' → 'cd') */
export const codeOf = (it: Item) => it.key.slice(3) as PrefixCode;
/** a word of a verse carries this prefix: one letter — anywhere in its prefixes (וּבְ has a ב), a pair — the prefixes begin with it */
export const hasPrefix = (codes: string, code: PrefixCode) => (code.length > 1 ? codes.startsWith(code) : codes.includes(code));
/** the words of a verse that carry the item's prefix or ending (indexes) */
export function carriers(v: PVerse, it: Item): number[] {
  const code = it.key.slice(3);
  const marks = isSuffix(it) ? v.sfx ?? [] : v.codes;
  return marks.map((c, i) => (c && (isSuffix(it) ? c === code : hasPrefix(c, code as PrefixCode)) ? i : -1)).filter((i) => i >= 0);
}
