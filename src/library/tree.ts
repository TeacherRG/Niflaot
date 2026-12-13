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
  { he: 'אֹרַח חַיִּים', t: { ru: 'Орах хаим', en: 'Orach Chaim', de: 'Orach Chajim' } },
  { he: 'יוֹרֶה דֵעָה', t: { ru: 'Йоре деа', en: "Yoreh De'ah", de: 'Jore Dea' } },
  { he: 'אֶבֶן הָעֵזֶר', t: { ru: 'Эвен ґа-эзер', en: 'Even HaEzer', de: 'Ewen Haeser' } },
  { he: 'חֹשֶׁן מִשְׁפָּט', t: { ru: 'Хошен мишпат', en: 'Choshen Mishpat', de: 'Choschen Mischpat' } },
];

const SHACH: TreeNode = { id: 'shach', he: 'שִׂפְתֵי כֹהֵן', t: { ru: 'Сифтей коэн (Шах)', en: 'Siftei Kohen (Shach)', de: 'Siftej Kohen (Schach)' } };

export const TREE_TOP = {
  he: 'תּוֹרָה צִוָּה לָנוּ מֹשֶׁה',
  t: { ru: 'Тору заповедал нам Моше', en: 'Moshe commanded us the Torah', de: 'Die Tora hat uns Mosche geboten' },
  ref: { ru: 'Дварим 33:4', en: 'Devarim 33:4', de: 'Dewarim 33,4' },
};

export const TREE_FOOT = [
  {
    he: 'וְזֹאת הַתּוֹרָה אֲשֶׁר שָׂם מֹשֶׁה לִפְנֵי בְּנֵי יִשְׂרָאֵל',
    t: {
      ru: 'И вот Тора, которую Моше положил перед сынами Израиля',
      en: 'And this is the Torah which Moshe set before the Children of Israel',
      de: 'Und dies ist die Tora, die Mosche den Kindern Israels vorlegte',
    },
    ref: { ru: 'Дварим 4:44', en: 'Devarim 4:44', de: 'Dewarim 4,44' },
  },
  {
    he: 'מִקְרָא, מִשְׁנָה, תַּלְמוּד וְאַגָּדָה — אֲפִילוּ מַה שֶּׁתַּלְמִיד וָתִיק עָתִיד לְהוֹרוֹת לִפְנֵי רַבּוֹ, כְּבָר נֶאֱמַר לְמֹשֶׁה בְּסִינַי',
    t: {
      ru: 'Писание, Мишна, Талмуд и Агада — даже то, что опытный ученик однажды скажет перед своим учителем, уже было сказано Моше на Синае',
      en: 'Scripture, Mishnah, Talmud and Aggadah — even what an experienced student will one day teach before his teacher was already said to Moshe at Sinai',
      de: 'Schrift, Mischna, Talmud und Aggada — sogar was ein erfahrener Schüler einmal vor seinem Lehrer lehren wird, wurde schon Mosche am Sinai gesagt',
    },
    ref: { ru: 'Иерусалимский Талмуд, Пеа 2:4', en: "Jerusalem Talmud, Pe'ah 2:4", de: 'Jerusalemer Talmud, Pea 2,4' },
  },
];

export const TREE: TreeTier[] = [
  {
    w: 100,
    l: { ru: 'Письменная Тора — Танах', en: 'The Written Torah — Tanakh', de: 'Die schriftliche Tora — Tanach' },
    nodes: [
      {
        id: 'torah',
        he: 'תּוֹרָה',
        t: { ru: 'Тора', en: 'The Torah', de: 'Die Tora' },
        parts: [
          { he: 'בְּרֵאשִׁית', t: { ru: 'Берешит', en: 'Bereishit', de: 'Bereschit' } },
          { he: 'שְׁמוֹת', t: { ru: 'Шмот', en: 'Shemot', de: 'Schemot' } },
          { he: 'וַיִּקְרָא', t: { ru: 'Ваикра', en: 'Vayikra', de: 'Wajikra' } },
          { he: 'בְּמִדְבַּר', t: { ru: 'Бемидбар', en: 'Bamidbar', de: 'Bamidbar' } },
          { he: 'דְּבָרִים', t: { ru: 'Дварим', en: 'Devarim', de: 'Dewarim' } },
        ],
      },
      { id: 'neviim', he: 'נְבִיאִים', t: { ru: 'Невиим — Пророки', en: "Nevi'im — Prophets", de: 'Newiim — Propheten' } },
      { id: 'ketuvim', he: 'כְּתוּבִים', t: { ru: 'Ктувим — Писания', en: 'Ketuvim — Writings', de: 'Ketuwim — Schriften' } },
    ],
  },
  {
    w: 72,
    l: { ru: 'Мидраши мудрецов и Зоґар', en: 'The Midrashim of the Sages and the Zohar', de: 'Die Midraschim der Weisen und der Sohar' },
    nodes: [
      { id: 'mechilta', he: 'מְכִילְתָּא', t: { ru: 'Мехильта', en: 'Mechilta', de: 'Mechilta' }, sub: { ru: 'на Шмот', en: 'on Shemot', de: 'zu Schemot' } },
      { id: 'sifra', he: 'סִפְרָא', t: { ru: 'Сифра', en: 'Sifra', de: 'Sifra' }, sub: { ru: 'на Ваикра', en: 'on Vayikra', de: 'zu Wajikra' } },
      { id: 'sifrei', he: 'סִפְרֵי', t: { ru: 'Сифрей', en: 'Sifrei', de: 'Sifrej' }, sub: { ru: 'на Бемидбар и Дварим', en: 'on Bamidbar and Devarim', de: 'zu Bamidbar und Dewarim' } },
      { id: 'zohar', he: 'זֹהַר', t: { ru: 'Зоґар', en: 'The Zohar', de: 'Der Sohar' } },
      { id: 'midrash-rabbah', he: 'מִדְרָשׁ רַבָּה', t: { ru: 'Мидраш Раба', en: 'Midrash Rabbah', de: 'Midrasch Rabba' } },
      { id: 'tanchuma', he: 'מִדְרָשׁ תַּנְחוּמָא', t: { ru: 'Мидраш Танхума', en: 'Midrash Tanchuma', de: 'Midrasch Tanchuma' } },
      { id: 'yalkut-shimoni', he: 'יַלְקוּט שִׁמְעוֹנִי', t: { ru: 'Ялкут Шимони', en: 'Yalkut Shimoni', de: 'Jalkut Schimoni' } },
    ],
  },
  {
    w: 92,
    l: { ru: 'Устная Тора — Мишна', en: 'The Oral Torah — the Mishnah', de: 'Die mündliche Tora — die Mischna' },
    nodes: [
      {
        id: 'mishnah',
        he: 'שִׁשָּׁה סִדְרֵי מִשְׁנָה',
        t: { ru: 'Шесть разделов Мишны', en: 'The six orders of the Mishnah', de: 'Die sechs Ordnungen der Mischna' },
        parts: [
          { he: 'זְרָעִים', t: { ru: 'Зраим', en: "Zera'im", de: 'Seraim' } },
          { he: 'מוֹעֵד', t: { ru: 'Моэд', en: "Mo'ed", de: 'Moed' } },
          { he: 'נָשִׁים', t: { ru: 'Нашим', en: 'Nashim', de: 'Naschim' } },
          { he: 'נְזִיקִין', t: { ru: 'Незикин', en: 'Nezikin', de: 'Nesikin' } },
          { he: 'קָדָשִׁים', t: { ru: 'Кодашим', en: 'Kodashim', de: 'Kodaschim' } },
          { he: 'טְהָרוֹת', t: { ru: 'Тоґорот', en: 'Tohorot', de: 'Tohorot' } },
        ],
      },
    ],
  },
  {
    w: 48,
    l: { ru: 'Учение таннаев вне Мишны', en: 'Teachings of the Tannaim outside the Mishnah', de: 'Lehren der Tannaim außerhalb der Mischna' },
    nodes: [
      { id: 'baraita', he: 'בָּרַיְתָא', t: { ru: 'Барайта', en: 'Baraita', de: 'Baraita' } },
      { id: 'tosefta', he: 'תּוֹסֶפְתָּא', t: { ru: 'Тосефта', en: 'Tosefta', de: 'Tossefta' } },
    ],
  },
  {
    w: 76,
    l: { ru: 'Талмуд', en: 'The Talmud', de: 'Der Talmud' },
    nodes: [
      { id: 'bavli', he: 'תַּלְמוּד בַּבְלִי', t: { ru: 'Талмуд Вавилонский', en: 'The Babylonian Talmud', de: 'Der Babylonische Talmud' } },
      { id: 'yerushalmi', he: 'תַּלְמוּד יְרוּשַׁלְמִי', t: { ru: 'Талмуд Иерусалимский', en: 'The Jerusalem Talmud', de: 'Der Jerusalemer Talmud' } },
    ],
  },
  {
    w: 46,
    l: { ru: 'Савораи', en: 'The Savoraim', de: 'Die Savoraim' },
    nodes: [
      {
        id: 'savoraim',
        he: 'תְּשׁוּבוֹת וְסִפְרֵי רַבָּנַן סָבוֹרָאֵי',
        t: { ru: 'Ответы и книги савораев', en: 'Responsa and works of the Savoraim', de: 'Responsen und Werke der Savoraim' },
      },
    ],
  },
  {
    w: 56,
    l: { ru: 'Гаоны', en: 'The Geonim', de: 'Die Geonim' },
    nodes: [
      { id: 'geonim', he: 'תְּשׁוּבוֹת וְסִפְרֵי הַגְּאוֹנִים', t: { ru: 'Ответы и книги гаонов', en: 'Responsa and works of the Geonim', de: 'Responsen und Werke der Geonim' } },
    ],
  },
  {
    w: 90,
    l: { ru: 'Ришоним — своды закона', en: 'The Rishonim — the codes', de: 'Die Rischonim — die Kodizes' },
    nodes: [
      { id: 'rif', he: 'אַלְפַּ״ס', t: { ru: 'Риф', en: 'The Rif', de: 'Der Rif' }, sub: { ru: 'рабейну Ицхак Альфаси', en: 'Rabbeinu Yitzchak Alfasi', de: 'Rabbejnu Jizchak Alfassi' } },
      { id: 'mishneh-torah', he: 'רַמְבַּ״ם', t: { ru: 'Рамбам — Мишне Тора', en: 'Rambam — Mishneh Torah', de: 'Rambam — Mischne Tora' }, sub: { ru: 'рабейну Моше бен Маймон', en: 'Rabbeinu Moshe ben Maimon', de: 'Rabbejnu Mosche ben Maimon' } },
      { id: 'rosh', he: 'רֹא״שׁ', t: { ru: 'Рош', en: 'The Rosh', de: 'Der Rosch' }, sub: { ru: 'рабейну Ашер', en: 'Rabbeinu Asher', de: 'Rabbejnu Ascher' } },
    ],
  },
  {
    w: 90,
    l: { ru: 'Тур — «четыре ряда»', en: 'The Tur — “four rows”', de: 'Der Tur — „vier Reihen“' },
    nodes: [
      {
        id: 'tur',
        he: 'טוּרִים',
        t: { ru: 'Арбаа турим', en: "Arba'ah Turim", de: 'Arbaa Turim' },
        sub: { ru: 'рабейну Яаков бен Ашер', en: 'Rabbeinu Yaakov ben Asher', de: 'Rabbejnu Jaakow ben Ascher' },
        parts: FOUR,
      },
    ],
  },
  {
    w: 94,
    l: { ru: 'Шульхан арух и Рамо', en: 'The Shulchan Aruch and the Rema', de: 'Der Schulchan Aruch und der Rema' },
    nodes: [
      {
        id: 'shulchan-aruch',
        he: 'שֻׁלְחָן עָרוּךְ',
        t: { ru: 'Шульхан арух', en: 'Shulchan Aruch', de: 'Schulchan Aruch' },
        sub: { ru: 'рабби Йосеф Каро', en: 'Rabbi Yosef Karo', de: 'Rabbi Josef Karo' },
        parts: FOUR,
        inner: { id: 'mapa', he: 'רַמָ״א', t: { ru: 'Рамо — Мапа', en: 'The Rema — Mapah', de: 'Der Rema — Mapa' } },
      },
    ],
  },
  {
    w: 100,
    l: { ru: 'Ахароним — комментарии к Шульхан аруху', en: 'The Acharonim — commentaries on the Shulchan Aruch', de: 'Die Acharonim — Kommentare zum Schulchan Aruch' },
    nodes: [],
    groups: [
      {
        t: FOUR[0].t,
        nodes: [
          { id: 'magen-avraham', he: 'מָגֵן אַבְרָהָם', t: { ru: 'Маген Авраґам', en: 'Magen Avraham', de: 'Magen Awraham' } },
          { id: 'taz', he: 'מָגֵן דָּוִד', t: { ru: 'Маген Давид (Таз)', en: 'Magen David (Taz)', de: 'Magen David (Tas)' } },
        ],
      },
      {
        t: FOUR[1].t,
        nodes: [{ id: 'taz', he: 'טוּרֵי זָהָב', t: { ru: 'Турей заґав (Таз)', en: 'Turei Zahav (Taz)', de: 'Turej Sahaw (Tas)' } }, SHACH],
      },
      {
        t: FOUR[2].t,
        nodes: [
          { id: 'chelkat-mechokek', he: 'חֶלְקַת מְחוֹקֵק', t: { ru: 'Хелкат мехокек', en: 'Chelkat Mechokek', de: 'Chelkat Mechokek' } },
          { id: 'beit-shmuel', he: 'בֵּית שְׁמוּאֵל', t: { ru: 'Бейт Шмуэль', en: 'Beit Shmuel', de: 'Bejt Schmuel' } },
        ],
      },
      {
        t: FOUR[3].t,
        nodes: [{ id: 'sma', he: 'מְאִירַת עֵינַיִם', t: { ru: 'Меират эйнаим (Сма)', en: "Me'irat Einayim (Sma)", de: 'Meirat Ejnajim (Sma)' } }, SHACH],
      },
    ],
  },
];

/** все узлы схемы (с Рамо и комментариями) */
export const treeNodes = (): TreeNode[] =>
  TREE.flatMap((tier) => [...tier.nodes.flatMap((n) => (n.inner ? [n, n.inner] : [n])), ...(tier.groups ?? []).flatMap((g) => g.nodes)]);
