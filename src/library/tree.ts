/**
 * «Цепь передачи Торы» — схема на странице курса «Еврейская библиотека» (`LibraryTree.tsx`): от Танаха до комментариев
 * к Шульхан аруху, ярус за ярусом (по известной схеме «תורה צוה לנו משה», прислал владелец 10.12.2026; нарисовано заново).
 * У узла с `id` — книга курса (`src/library/jewish.ts`): узел открывает её карточку; без `id` — книги в курсе пока нет.
 * Проверка — `scripts/check-library.ts` (каждый `id` — книга курса).
 */
import type { L3 } from '../core/library';

export interface TreePart {
  he: string;
  t: L3;
}
export interface TreeNode {
  /** книга курса */
  id?: string;
  he: string;
  t: L3;
  /** автор или пояснение мелко */
  sub?: L3;
  /** части книги (пять книг Торы, шесть разделов Мишны, четыре части Тура) */
  parts?: TreePart[];
  /** книга внутри узла: Рамо в Шульхан арухе */
  inner?: TreeNode;
}
export interface TreeTier {
  l: L3;
  /** ширина рамки яруса на широком экране, % — воронка, как на схеме */
  w: number;
  nodes: TreeNode[];
  /** комментарии — группами по частям Шульхан аруха */
  groups?: { t: L3; nodes: TreeNode[] }[];
}

const FOUR: TreePart[] = [
  { he: 'אֹרַח חַיִּים', t: { ru: 'Орах хаим', en: 'Orach Chaim', de: 'Orach Chajim', uk: 'Орах хаїм' } },
  { he: 'יוֹרֶה דֵעָה', t: { ru: 'Йоре деа', en: "Yoreh De'ah", de: 'Jore Dea', uk: 'Йоре деа' } },
  { he: 'אֶבֶן הָעֵזֶר', t: { ru: 'Эвен ґа-эзер', en: 'Even HaEzer', de: 'Ewen Haeser', uk: 'Евен га-езер' } },
  { he: 'חֹשֶׁן מִשְׁפָּט', t: { ru: 'Хошен мишпат', en: 'Choshen Mishpat', de: 'Choschen Mischpat', uk: 'Хошен мішпат' } },
];

const SHACH: TreeNode = { id: 'shach', he: 'שִׂפְתֵי כֹהֵן', t: { ru: 'Сифтей коэн (Шах)', en: 'Siftei Kohen (Shach)', de: 'Siftej Kohen (Schach)', uk: 'Сіфтей коен (Шах)' } };

export const TREE_TOP = {
  he: 'תּוֹרָה צִוָּה לָנוּ מֹשֶׁה',
  t: { ru: 'Тору заповедал нам Моше', en: 'Moshe commanded us the Torah', de: 'Die Tora hat uns Mosche geboten', uk: 'Тору заповідав нам Моше' },
  ref: { ru: 'Дварим 33:4', en: 'Devarim 33:4', de: 'Dewarim 33,4', uk: 'Дварім 33:4' },
};

export const TREE_FOOT = [
  {
    he: 'וְזֹאת הַתּוֹרָה אֲשֶׁר שָׂם מֹשֶׁה לִפְנֵי בְּנֵי יִשְׂרָאֵל',
    t: {
      ru: 'И вот Тора, которую Моше положил перед сынами Израиля',
      en: 'And this is the Torah which Moshe set before the Children of Israel',
      de: 'Und dies ist die Tora, die Mosche den Kindern Israels vorlegte',
      uk: 'І ось Тора, яку Моше поклав перед синами Ізраїлю',
    },
    ref: { ru: 'Дварим 4:44', en: 'Devarim 4:44', de: 'Dewarim 4,44', uk: 'Дварім 4:44' },
  },
  {
    he: 'מִקְרָא, מִשְׁנָה, תַּלְמוּד וְאַגָּדָה — אֲפִילוּ מַה שֶּׁתַּלְמִיד וָתִיק עָתִיד לְהוֹרוֹת לִפְנֵי רַבּוֹ, כְּבָר נֶאֱמַר לְמֹשֶׁה בְּסִינַי',
    t: {
      ru: 'Писание, Мишна, Талмуд и Агада — даже то, что опытный ученик однажды скажет перед своим учителем, уже было сказано Моше на Синае',
      en: 'Scripture, Mishnah, Talmud and Aggadah — even what an experienced student will one day teach before his teacher was already said to Moshe at Sinai',
      de: 'Schrift, Mischna, Talmud und Aggada — sogar was ein erfahrener Schüler einmal vor seinem Lehrer lehren wird, wurde schon Mosche am Sinai gesagt',
      uk: 'Писання, Мішна, Талмуд і Аґада — навіть те, що досвідчений учень колись скаже перед своїм учителем, уже було сказано Моше на Синаї',
    },
    ref: { ru: 'Иерусалимский Талмуд, Пеа 2:4', en: "Jerusalem Talmud, Pe'ah 2:4", de: 'Jerusalemer Talmud, Pea 2,4', uk: 'Єрусалимський Талмуд, Пеа 2:4' },
  },
];

export const TREE: TreeTier[] = [
  {
    w: 100,
    l: { ru: 'Письменная Тора — Танах', en: 'The Written Torah — Tanakh', de: 'Die schriftliche Tora — Tanach', uk: 'Письмова Тора — Танах' },
    nodes: [
      {
        id: 'torah',
        he: 'תּוֹרָה',
        t: { ru: 'Тора', en: 'The Torah', de: 'Die Tora', uk: 'Тора' },
        parts: [
          { he: 'בְּרֵאשִׁית', t: { ru: 'Берешит', en: 'Bereishit', de: 'Bereschit', uk: 'Берешит' } },
          { he: 'שְׁמוֹת', t: { ru: 'Шмот', en: 'Shemot', de: 'Schemot', uk: 'Шмот' } },
          { he: 'וַיִּקְרָא', t: { ru: 'Ваикра', en: 'Vayikra', de: 'Wajikra', uk: 'Ваікра' } },
          { he: 'בְּמִדְבַּר', t: { ru: 'Бемидбар', en: 'Bamidbar', de: 'Bamidbar', uk: 'Бемідбар' } },
          { he: 'דְּבָרִים', t: { ru: 'Дварим', en: 'Devarim', de: 'Dewarim', uk: 'Дварім' } },
        ],
      },
      { id: 'neviim', he: 'נְבִיאִים', t: { ru: 'Невиим — Пророки', en: "Nevi'im — Prophets", de: 'Newiim — Propheten', uk: 'Невіїм — Пророки' } },
      { id: 'ketuvim', he: 'כְּתוּבִים', t: { ru: 'Ктувим — Писания', en: 'Ketuvim — Writings', de: 'Ketuwim — Schriften', uk: 'Ктувім — Писання' } },
    ],
  },
  {
    w: 72,
    l: { ru: 'Мидраши мудрецов и Зоґар', en: 'The Midrashim of the Sages and the Zohar', de: 'Die Midraschim der Weisen und der Sohar', uk: 'Мідраші мудреців і Зогар' },
    nodes: [
      { id: 'mechilta', he: 'מְכִילְתָּא', t: { ru: 'Мехильта', en: 'Mechilta', de: 'Mechilta', uk: 'Мехільта' }, sub: { ru: 'на Шмот', en: 'on Shemot', de: 'zu Schemot', uk: 'до Шмот' } },
      { id: 'sifra', he: 'סִפְרָא', t: { ru: 'Сифра', en: 'Sifra', de: 'Sifra', uk: 'Сіфра' }, sub: { ru: 'на Ваикра', en: 'on Vayikra', de: 'zu Wajikra', uk: 'до Ваікра' } },
      { id: 'sifrei', he: 'סִפְרֵי', t: { ru: 'Сифрей', en: 'Sifrei', de: 'Sifrej', uk: 'Сіфрей' }, sub: { ru: 'на Бемидбар и Дварим', en: 'on Bamidbar and Devarim', de: 'zu Bamidbar und Dewarim', uk: 'до Бемідбар і Дварім' } },
      { id: 'zohar', he: 'זֹהַר', t: { ru: 'Зоґар', en: 'The Zohar', de: 'Der Sohar', uk: 'Зогар' } },
      { id: 'midrash-rabbah', he: 'מִדְרָשׁ רַבָּה', t: { ru: 'Мидраш Раба', en: 'Midrash Rabbah', de: 'Midrasch Rabba', uk: 'Мідраш Раба' } },
      { id: 'tanchuma', he: 'מִדְרָשׁ תַּנְחוּמָא', t: { ru: 'Мидраш Танхума', en: 'Midrash Tanchuma', de: 'Midrasch Tanchuma', uk: 'Мідраш Танхума' } },
      { id: 'yalkut-shimoni', he: 'יַלְקוּט שִׁמְעוֹנִי', t: { ru: 'Ялкут Шимони', en: 'Yalkut Shimoni', de: 'Jalkut Schimoni', uk: 'Ялкут Шимоні' } },
    ],
  },
  {
    w: 92,
    l: { ru: 'Устная Тора — Мишна', en: 'The Oral Torah — the Mishnah', de: 'Die mündliche Tora — die Mischna', uk: 'Усна Тора — Мішна' },
    nodes: [
      {
        id: 'mishnah',
        he: 'שִׁשָּׁה סִדְרֵי מִשְׁנָה',
        t: { ru: 'Шесть разделов Мишны', en: 'The six orders of the Mishnah', de: 'Die sechs Ordnungen der Mischna', uk: 'Шість розділів Мішни' },
        parts: [
          { he: 'זְרָעִים', t: { ru: 'Зраим', en: "Zera'im", de: 'Seraim', uk: 'Зраїм' } },
          { he: 'מוֹעֵד', t: { ru: 'Моэд', en: "Mo'ed", de: 'Moed', uk: 'Моед' } },
          { he: 'נָשִׁים', t: { ru: 'Нашим', en: 'Nashim', de: 'Naschim', uk: 'Нашім' } },
          { he: 'נְזִיקִין', t: { ru: 'Незикин', en: 'Nezikin', de: 'Nesikin', uk: 'Незікін' } },
          { he: 'קָדָשִׁים', t: { ru: 'Кодашим', en: 'Kodashim', de: 'Kodaschim', uk: 'Кодашім' } },
          { he: 'טְהָרוֹת', t: { ru: 'Тоґорот', en: 'Tohorot', de: 'Tohorot', uk: 'Тогорот' } },
        ],
      },
    ],
  },
  {
    w: 48,
    l: { ru: 'Учение таннаев вне Мишны', en: 'Teachings of the Tannaim outside the Mishnah', de: 'Lehren der Tannaim außerhalb der Mischna', uk: 'Вчення танаїв поза Мішною' },
    nodes: [
      { id: 'baraita', he: 'בָּרַיְתָא', t: { ru: 'Барайта', en: 'Baraita', de: 'Baraita', uk: 'Барайта' } },
      { id: 'tosefta', he: 'תּוֹסֶפְתָּא', t: { ru: 'Тосефта', en: 'Tosefta', de: 'Tossefta', uk: 'Тосефта' } },
    ],
  },
  {
    w: 76,
    l: { ru: 'Талмуд', en: 'The Talmud', de: 'Der Talmud', uk: 'Талмуд' },
    nodes: [
      { id: 'bavli', he: 'תַּלְמוּד בַּבְלִי', t: { ru: 'Талмуд Вавилонский', en: 'The Babylonian Talmud', de: 'Der Babylonische Talmud', uk: 'Талмуд Вавилонський' } },
      { id: 'yerushalmi', he: 'תַּלְמוּד יְרוּשַׁלְמִי', t: { ru: 'Талмуд Иерусалимский', en: 'The Jerusalem Talmud', de: 'Der Jerusalemer Talmud', uk: 'Талмуд Єрусалимський' } },
    ],
  },
  {
    w: 46,
    l: { ru: 'Савораи', en: 'The Savoraim', de: 'Die Savoraim', uk: 'Савораї' },
    nodes: [
      {
        id: 'savoraim',
        he: 'תְּשׁוּבוֹת וְסִפְרֵי רַבָּנַן סָבוֹרָאֵי',
        t: { ru: 'Ответы и книги савораев', en: 'Responsa and works of the Savoraim', de: 'Responsen und Werke der Savoraim', uk: 'Відповіді та книги савораїв' },
      },
    ],
  },
  {
    w: 56,
    l: { ru: 'Гаоны', en: 'The Geonim', de: 'Die Geonim', uk: 'Ґаони' },
    nodes: [
      { id: 'geonim', he: 'תְּשׁוּבוֹת וְסִפְרֵי הַגְּאוֹנִים', t: { ru: 'Ответы и книги гаонов', en: 'Responsa and works of the Geonim', de: 'Responsen und Werke der Geonim', uk: 'Відповіді та книги ґаонів' } },
    ],
  },
  {
    w: 90,
    l: { ru: 'Ришоним — своды закона', en: 'The Rishonim — the codes', de: 'Die Rischonim — die Kodizes', uk: 'Рішонім — зводи закону' },
    nodes: [
      { id: 'rif', he: 'אַלְפַּ״ס', t: { ru: 'Риф', en: 'The Rif', de: 'Der Rif', uk: 'Ріф' }, sub: { ru: 'рабейну Ицхак Альфаси', en: 'Rabbeinu Yitzchak Alfasi', de: 'Rabbejnu Jizchak Alfassi', uk: 'рабейну Іцхак Альфасі' } },
      { id: 'mishneh-torah', he: 'רַמְבַּ״ם', t: { ru: 'Рамбам — Мишне Тора', en: 'Rambam — Mishneh Torah', de: 'Rambam — Mischne Tora', uk: 'Рамбам — Мішне Тора' }, sub: { ru: 'рабейну Моше бен Маймон', en: 'Rabbeinu Moshe ben Maimon', de: 'Rabbejnu Mosche ben Maimon', uk: 'рабейну Моше бен Маймон' } },
      { id: 'rosh', he: 'רֹא״שׁ', t: { ru: 'Рош', en: 'The Rosh', de: 'Der Rosch', uk: 'Рош' }, sub: { ru: 'рабейну Ашер', en: 'Rabbeinu Asher', de: 'Rabbejnu Ascher', uk: 'рабейну Ашер' } },
    ],
  },
  {
    w: 90,
    l: { ru: 'Тур — «четыре ряда»', en: 'The Tur — “four rows”', de: 'Der Tur — „vier Reihen“', uk: 'Тур — «чотири ряди»' },
    nodes: [
      {
        id: 'tur',
        he: 'טוּרִים',
        t: { ru: 'Арбаа турим', en: "Arba'ah Turim", de: 'Arbaa Turim', uk: 'Арбаа турім' },
        sub: { ru: 'рабейну Яаков бен Ашер', en: 'Rabbeinu Yaakov ben Asher', de: 'Rabbejnu Jaakow ben Ascher', uk: 'рабейну Яаков бен Ашер' },
        parts: FOUR,
      },
    ],
  },
  {
    w: 94,
    l: { ru: 'Шульхан арух и Рамо', en: 'The Shulchan Aruch and the Rema', de: 'Der Schulchan Aruch und der Rema', uk: 'Шульхан арух і Рамо' },
    nodes: [
      {
        id: 'shulchan-aruch',
        he: 'שֻׁלְחָן עָרוּךְ',
        t: { ru: 'Шульхан арух', en: 'Shulchan Aruch', de: 'Schulchan Aruch', uk: 'Шульхан арух' },
        sub: { ru: 'рабби Йосеф Каро', en: 'Rabbi Yosef Karo', de: 'Rabbi Josef Karo', uk: 'рабі Йосеф Каро' },
        parts: FOUR,
        inner: { id: 'mapa', he: 'רַמָ״א', t: { ru: 'Рамо — Мапа', en: 'The Rema — Mapah', de: 'Der Rema — Mapa', uk: 'Рамо — Мапа' } },
      },
    ],
  },
  {
    w: 100,
    l: { ru: 'Ахароним — комментарии к Шульхан аруху', en: 'The Acharonim — commentaries on the Shulchan Aruch', de: 'Die Acharonim — Kommentare zum Schulchan Aruch', uk: 'Ахаронім — коментарі до Шульхан аруху' },
    nodes: [],
    groups: [
      {
        t: FOUR[0].t,
        nodes: [
          { id: 'magen-avraham', he: 'מָגֵן אַבְרָהָם', t: { ru: 'Маген Авраґам', en: 'Magen Avraham', de: 'Magen Awraham', uk: 'Маген Аврагам' } },
          { id: 'taz', he: 'מָגֵן דָּוִד', t: { ru: 'Маген Давид (Таз)', en: 'Magen David (Taz)', de: 'Magen David (Tas)', uk: 'Маген Давид (Таз)' } },
        ],
      },
      {
        t: FOUR[1].t,
        nodes: [{ id: 'taz', he: 'טוּרֵי זָהָב', t: { ru: 'Турей заґав (Таз)', en: 'Turei Zahav (Taz)', de: 'Turej Sahaw (Tas)', uk: 'Турей загав (Таз)' } }, SHACH],
      },
      {
        t: FOUR[2].t,
        nodes: [
          { id: 'chelkat-mechokek', he: 'חֶלְקַת מְחוֹקֵק', t: { ru: 'Хелкат мехокек', en: 'Chelkat Mechokek', de: 'Chelkat Mechokek', uk: 'Хелкат мехокек' } },
          { id: 'beit-shmuel', he: 'בֵּית שְׁמוּאֵל', t: { ru: 'Бейт Шмуэль', en: 'Beit Shmuel', de: 'Bejt Schmuel', uk: 'Бейт Шмуель' } },
        ],
      },
      {
        t: FOUR[3].t,
        nodes: [{ id: 'sma', he: 'מְאִירַת עֵינַיִם', t: { ru: 'Меират эйнаим (Сма)', en: "Me'irat Einayim (Sma)", de: 'Meirat Ejnajim (Sma)', uk: 'Меїрат ейнаїм (Сма)' } }, SHACH],
      },
    ],
  },
];

/** все узлы схемы (с Рамо и комментариями) */
export const treeNodes = (): TreeNode[] =>
  TREE.flatMap((tier) => [...tier.nodes.flatMap((n) => (n.inner ? [n, n.inner] : [n])), ...(tier.groups ?? []).flatMap((g) => g.nodes)]);
