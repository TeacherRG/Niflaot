/**
 * «Библиотека Хабада» — последний раздел курса «Еврейская библиотека» (`#/books`), пять полок после «Мусар и каббала»:
 * истоки и Алтер Ребе · Мителер Ребе · Цемах Цедек · Маґараш и Рашаб · Раяц и Ребе. Наполнение — материалы владельца
 * (09.12.2026, «03 Наполнение · Библиотека Хабада · 40 произведений»); владелец, 09.12.2026: «не нужен отдельный курс —
 * ещё один раздел в курсе еврейских книг, последний».
 *
 * Как просит наполнение: Бааль Шем Тов и Магид — предыстория, не Ребе Хабада; учение, записанное учениками, и собрание,
 * изданное после смерти, так и названы (`at: 'teaching'`, «издано посмертно»); время создания и первое издание — раздельно;
 * книги, которые уже стоят на полках курса («Тания», «Шулхан арух Ґарав», «Тора ор», «Ликутей Тора», «Ликутей сихот»),
 * здесь не повторяются. Где наполнение даёт только век, диапазон больше 60 лет — на экране век, не выдуманные годы.
 * Сверить (наполнение само это просит): «Амира ле-нохри» — какое издание, «Кунтрес ґа-авода» — годы, «Сидур им Дах» —
 * первое издание. Id — с `c-`.
 */
import type { AuthorType, DateKind, L3, LibBook, Shelf } from '../core/library';

/** номер первой полки раздела в курсе */
const FIRST = 5;

interface Author {
  a: L3;
  af: L3;
  ah: string;
}
const AU: Record<string, Author> = {
  besht: {
    a: { ru: 'Бааль Шем Тов', en: 'the Baal Shem Tov', de: 'der Baal Schem Tow' },
    af: {
      ru: 'Учение рабби Исраэля Бааль Шем Това (≈ 1698–1760); собрали ученики и последователи',
      en: 'the teachings of Rabbi Yisrael Baal Shem Tov (≈ 1698–1760); collected by his disciples and followers',
      de: 'Die Lehre von Rabbi Jisrael Baal Schem Tow (≈ 1698–1760); gesammelt von seinen Schülern',
    },
    ah: 'רבי ישראל בעל שם טוב',
  },
  maggid: {
    a: { ru: 'Магид из Межерича', en: 'the Maggid of Mezritch', de: 'der Maggid von Mesritsch' },
    af: {
      ru: 'Учение рабби Дов-Бера, Великого Магида из Межерича (≈ 1704–1772); записали и издали ученики',
      en: 'the teachings of Rabbi DovBer, the Maggid of Mezritch (≈ 1704–1772); written down and printed by his disciples',
      de: 'Die Lehre von Rabbi Dow-Ber, dem Maggid von Mesritsch (≈ 1704–1772); aufgeschrieben und gedruckt von seinen Schülern',
    },
    ah: 'רבי דוב בער ממזריטש',
  },
  'alter-rebbe': {
    a: { ru: 'Алтер Ребе', en: 'the Alter Rebbe', de: 'der Alter Rebbe' },
    af: {
      ru: 'Рабби Шнеур-Залман из Ляд, Алтер Ребе (1745–1812), основатель Хабада — первое поколение',
      en: 'Rabbi Schneur Zalman of Liadi, the Alter Rebbe (1745–1812), founder of Chabad — the first generation',
      de: 'Rabbi Schneur Salman von Ljadi, der Alter Rebbe (1745–1812), Gründer von Chabad — die erste Generation',
    },
    ah: 'רבי שניאור זלמן מליאדי',
  },
  mitteler: {
    a: { ru: 'Мителер Ребе', en: 'the Mitteler Rebbe', de: 'der Mitteler Rebbe' },
    af: {
      ru: 'Рабби Дов-Бер Шнеури, Мителер Ребе (1773–1827) — второе поколение',
      en: 'Rabbi DovBer Schneuri, the Mitteler Rebbe (1773–1827) — the second generation',
      de: 'Rabbi Dow-Ber Schneuri, der Mitteler Rebbe (1773–1827) — die zweite Generation',
    },
    ah: 'רבי דובער שניאורי',
  },
  tzemach: {
    a: { ru: 'Цемах Цедек', en: 'the Tzemach Tzedek', de: 'der Zemach Zedek' },
    af: {
      ru: 'Рабби Менахем-Мендл Шнеерсон, Цемах Цедек (1789–1866) — третье поколение',
      en: 'Rabbi Menachem Mendel Schneersohn, the Tzemach Tzedek (1789–1866) — the third generation',
      de: 'Rabbi Menachem Mendel Schneersohn, der Zemach Zedek (1789–1866) — die dritte Generation',
    },
    ah: 'רבי מנחם מענדל שניאורסאהן',
  },
  maharash: {
    a: { ru: 'Маґараш', en: 'the Maharash', de: 'der Maharasch' },
    af: {
      ru: 'Рабби Шмуэль Шнеерсон, Маґараш (1834–1882) — четвёртое поколение',
      en: 'Rabbi Shmuel Schneersohn, the Maharash (1834–1882) — the fourth generation',
      de: 'Rabbi Schmuel Schneersohn, der Maharasch (1834–1882) — die vierte Generation',
    },
    ah: 'רבי שמואל שניאורסאהן',
  },
  rashab: {
    a: { ru: 'Рашаб', en: 'the Rashab', de: 'der Raschab' },
    af: {
      ru: 'Рабби Шолом-Дов-Бер Шнеерсон, Рашаб (1860–1920) — пятое поколение',
      en: 'Rabbi Sholom DovBer Schneersohn, the Rashab (1860–1920) — the fifth generation',
      de: 'Rabbi Scholom Dow-Ber Schneersohn, der Raschab (1860–1920) — die fünfte Generation',
    },
    ah: 'רבי שלום דובער שניאורסאהן',
  },
  rayatz: {
    a: { ru: 'Раяц', en: 'the Rayatz', de: 'der Rajaz' },
    af: {
      ru: 'Рабби Йосеф-Ицхак Шнеерсон, Раяц (1880–1950) — шестое поколение',
      en: 'Rabbi Yosef Yitzchak Schneersohn, the Rayatz (1880–1950) — the sixth generation',
      de: 'Rabbi Josef Jizchak Schneersohn, der Rajaz (1880–1950) — die sechste Generation',
    },
    ah: 'רבי יוסף יצחק שניאורסאהן',
  },
  rebbe: {
    a: { ru: 'Любавичский Ребе', en: 'the Lubavitcher Rebbe', de: 'der Lubawitscher Rebbe' },
    af: {
      ru: 'Рабби Менахем-Мендл Шнеерсон, Любавичский Ребе (1902–1994) — седьмое поколение',
      en: 'Rabbi Menachem Mendel Schneerson, the Lubavitcher Rebbe (1902–1994) — the seventh generation',
      de: 'Rabbi Menachem Mendel Schneerson, der Lubawitscher Rebbe (1902–1994) — die siebte Generation',
    },
    ah: 'רבי מנחם מענדל שניאורסאהן',
  },
};

const RU = { ru: 'Российская империя', en: 'The Russian Empire', de: 'Das Russische Reich' };
const NY = { ru: 'Нью-Йорк', en: 'New York', de: 'New York' };

interface Row {
  id: string;
  shelf: number;
  kid?: boolean;
  he: string;
  t: L3;
  mean: L3;
  ak: keyof typeof AU;
  at?: AuthorType;
  /** автор полностью, если не как у автора (составители, записи учеников) */
  af?: L3;
  d: [DateKind, number, number];
  dn: L3;
  pl: L3;
  s: L3;
  m: L3;
  f: L3;
  href?: string;
}
const book = (r: Row): LibBook => {
  const au = AU[r.ak];
  return {
    id: r.id,
    shelf: r.shelf + FIRST,
    ...(r.kid ? { kid: true } : {}),
    he: r.he,
    t: r.t,
    mean: r.mean,
    ak: r.ak,
    a: au.a,
    af: r.af ?? au.af,
    ah: au.ah,
    at: r.at ?? 'author',
    d: { k: r.d[0], from: r.d[1], to: r.d[2] },
    dn: r.dn,
    pl: r.pl,
    era: 'acharonim',
    s: r.s,
    m: r.m,
    f: r.f,
    ...(r.href ? { href: r.href } : {}),
  };
};

const ROWS: Row[] = [
  // ── Полка 1. Истоки и Алтер Ребе ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'c-keter-shem-tov',
    shelf: 0,
    kid: true,
    he: 'כתר שם טוב',
    t: { ru: 'Кетер Шем Тов', en: 'Keter Shem Tov', de: 'Keter Schem Tow' },
    mean: { ru: '«Венец доброго имени»', en: '"The Crown of a Good Name"', de: '„Die Krone des guten Namens"' },
    ak: 'besht',
    at: 'teaching',
    d: ['range', 1701, 1794],
    dn: {
      ru: 'Учение — первая половина XVIII века; сборник издан в 1794 году',
      en: 'The teachings — first half of the 18th century; the collection printed in 1794',
      de: 'Die Lehre — erste Hälfte des 18. Jahrhunderts; die Sammlung gedruckt 1794',
    },
    pl: { ru: 'Восточная Европа', en: 'Eastern Europe', de: 'Osteuropa' },
    s: {
      ru: 'Высказывания и наставления основателя хасидизма: любовь к каждому еврею, радость в служении, Б-жественное провидение',
      en: 'Sayings and teachings of the founder of Chassidut: love for every Jew, joy in serving G-d, Divine providence',
      de: 'Worte und Lehren des Gründers der Chassidut: Liebe zu jedem Juden, Freude im Dienst für G-tt, g-ttliche Vorsehung',
    },
    m: {
      ru: 'Предыстория Хабада: на этих основах выросло всё движение',
      en: 'The prehistory of Chabad: the whole movement grew on these foundations',
      de: 'Die Vorgeschichte von Chabad: Auf diesen Grundlagen wuchs die ganze Bewegung',
    },
    f: {
      ru: 'Это собрание учений, записанных учениками, — не книга, которую написал сам Бааль Шем Тов',
      en: 'It is a collection of teachings written down by disciples — not a book the Baal Shem Tov wrote himself',
      de: 'Es ist eine Sammlung von Lehren, die Schüler aufschrieben — kein Buch, das der Baal Schem Tow selbst schrieb',
    },
  },
  {
    id: 'c-maggid',
    shelf: 0,
    kid: true,
    he: 'מגיד דבריו ליעקב',
    t: { ru: 'Магид дварав ле-Яаков', en: "Maggid Devarav LeYa'akov", de: 'Maggid Dewaraw leJaakow' },
    mean: { ru: '«Говорит слова Свои Яакову» (Теґилим 147:19)', en: '"He tells His words to Yaakov" (Tehillim 147:19)', de: '„Er verkündet Seine Worte Jaakow" (Tehillim 147,19)' },
    ak: 'maggid',
    at: 'teaching',
    d: ['range', 1720, 1781],
    dn: {
      ru: 'Учение — XVIII век; первое издание — 1781 год, Корец',
      en: 'The teachings — 18th century; first printed in 1781 in Korets',
      de: 'Die Lehre — 18. Jahrhundert; erstmals gedruckt 1781 in Korez',
    },
    pl: { ru: 'Межерич; первое издание — Корец', en: 'Mezritch; first printed in Korets', de: 'Mesritsch; erstmals gedruckt in Korez' },
    s: {
      ru: 'Учения о Б-жественном присутствии, молитве, душе и праведнике — от учителя, у которого учился Алтер Ребе',
      en: 'Teachings on the Divine presence, prayer, the soul and the tzaddik — from the teacher of the Alter Rebbe',
      de: 'Lehren über die g-ttliche Gegenwart, das Gebet, die Seele und den Zaddik — vom Lehrer des Alter Rebbe',
    },
    m: {
      ru: 'Вокруг Магида выросли ученики, основавшие хасидские направления, и среди них — Алтер Ребе',
      en: 'Around the Maggid grew the disciples who founded the Chassidic paths — among them the Alter Rebbe',
      de: 'Um den Maggid wuchsen die Schüler, die chassidische Wege gründeten — unter ihnen der Alter Rebbe',
    },
    f: {
      ru: 'Это собрание переданных учений, а не единый трактат, написанный автором',
      en: 'It is a collection of transmitted teachings, not a single treatise written by its author',
      de: 'Es ist eine Sammlung überlieferter Lehren, kein einheitliches Werk des Autors',
    },
  },
  {
    id: 'c-siddur',
    shelf: 0,
    kid: true,
    he: 'סידור עם דא״ח',
    t: { ru: 'Сидур им Дах', en: 'Siddur im Dach', de: 'Siddur im Dach' },
    mean: { ru: '«Сидур с хасидутом»: Дах — «Диврей Элоким хаим», «слова Б-га живого»', en: '"The siddur with Chassidut": Dach — "Divrei Elokim Chaim", "words of the living G-d"', de: '„Der Siddur mit Chassidut": Dach — „Diwrej Elokim Chajim", „Worte des lebendigen G-ttes"' },
    ak: 'alter-rebbe',
    d: ['range', 1751, 1812],
    dn: {
      ru: 'Конец XVIII — начало XIX века; издания и редакции выходили позднее',
      en: 'Late 18th – early 19th century; editions appeared later',
      de: 'Ende 18. – Anfang 19. Jahrhundert; Ausgaben erschienen später',
    },
    pl: { ru: 'Восточная Европа', en: 'Eastern Europe', de: 'Osteuropa' },
    s: {
      ru: 'Порядок молитв Алтер Ребе вместе с хасидскими объяснениями: смысл слов молитвы и работа души',
      en: "The Alter Rebbe's order of prayers together with Chassidic explanations: the meaning of the words and the work of the soul",
      de: 'Die Gebetsordnung des Alter Rebbe mit chassidischen Erklärungen: der Sinn der Worte und die Arbeit der Seele',
    },
    m: { ru: 'Помогает понять, что внутри слов молитвы', en: 'It helps to understand what lies within the words of prayer', de: 'Es hilft zu verstehen, was in den Worten des Gebets liegt' },
    f: {
      ru: 'Нусах Алтер Ребе — тот, по которому молятся в Хабаде и сегодня',
      en: 'The Alter Rebbe\'s nusach is the one Chabad prays by to this day',
      de: 'Der Nussach des Alter Rebbe ist der, nach dem Chabad bis heute betet',
    },
    href: '#/reading/siddur',
  },
  {
    id: 'c-maamarei-azk',
    shelf: 0,
    he: 'מאמרי אדמו״ר הזקן',
    t: { ru: 'Маамарей Адмур ґа-Закен', en: 'Maamarei Admur HaZaken', de: 'Maamarej Admur Hasaken' },
    mean: { ru: '«Маамарим Старого Ребе»', en: '"The Maamarim of the Elder Rebbe"', de: '„Die Maamarim des alten Rebbe"' },
    ak: 'alter-rebbe',
    d: ['range', 1770, 1812],
    dn: {
      ru: 'Маамарим ≈ 1770–1812; собрания выходили в XIX–XX веках',
      en: 'The maamarim ≈ 1770–1812; collections appeared in the 19th–20th centuries',
      de: 'Die Maamarim ≈ 1770–1812; Sammlungen erschienen im 19.–20. Jahrhundert',
    },
    pl: RU,
    s: {
      ru: 'Многотомное собрание маамарим первого Ребе Хабада, и тех, что не вошли в «Тора ор» и «Ликутей Тора»',
      en: 'A multi-volume collection of the first Chabad Rebbe\'s maamarim, including those not in Torah Ohr and Likkutei Torah',
      de: 'Eine vielbändige Sammlung der Maamarim des ersten Chabad-Rebbe, auch derer, die nicht in Tora Or und Likkutej Tora stehen',
    },
    m: { ru: 'Расширяет знакомство с учением Алтер Ребе', en: "It widens one's knowledge of the Alter Rebbe's teaching", de: 'Es erweitert das Wissen über die Lehre des Alter Rebbe' },
    f: {
      ru: 'Маамар — хасидская беседа, в которой одна мысль развивается шаг за шагом',
      en: 'A maamar is a Chassidic discourse in which one idea unfolds step by step',
      de: 'Ein Maamar ist ein chassidischer Vortrag, in dem sich ein Gedanke Schritt für Schritt entfaltet',
    },
  },
  {
    id: 'c-igeret-hakodesh',
    shelf: 0,
    kid: true,
    he: 'אגרת הקודש',
    t: { ru: 'Игерет ґа-кодеш', en: 'Iggeret HaKodesh', de: 'Iggeret Hakodesch' },
    mean: { ru: '«Святое послание»', en: '"The Holy Epistle"', de: '„Der heilige Brief"' },
    ak: 'alter-rebbe',
    d: ['range', 1751, 1812],
    dn: {
      ru: 'Письма — конец XVIII — начало XIX века; вошли в Тания (четвёртая часть) в XIX веке',
      en: 'The letters — late 18th – early 19th century; included in the Tanya (its fourth part) in the 19th century',
      de: 'Die Briefe — Ende 18. – Anfang 19. Jahrhundert; im 19. Jahrhundert als vierter Teil ins Tanja aufgenommen',
    },
    pl: RU,
    s: {
      ru: 'Письма хасидам: о цдаке, об учёбе Торы, о молитве и внутреннем служении',
      en: 'Letters to the Chassidim: on tzedakah, on Torah study, on prayer and inner service',
      de: 'Briefe an die Chassidim: über Zedaka, das Lernen der Tora, das Gebet und den inneren Dienst',
    },
    m: { ru: 'Практическая сторона учения Хабада', en: 'The practical side of Chabad teaching', de: 'Die praktische Seite der Chabad-Lehre' },
    f: {
      ru: 'Это часть Тании, а не отдельная книга',
      en: 'It is a part of the Tanya, not a separate book',
      de: 'Es ist ein Teil des Tanja, kein eigenes Buch',
    },
    href: '#/tanya',
  },
  {
    id: 'c-amira',
    shelf: 0,
    he: 'אמירה לנכרי',
    t: { ru: 'Амира ле-нохри', en: 'Amirah LeNochri', de: 'Amira leNochri' },
    mean: { ru: '«Просьба к нееврею»', en: '"Asking a non-Jew"', de: '„Die Bitte an einen Nichtjuden"' },
    ak: 'alter-rebbe',
    d: ['range', 1751, 1812],
    dn: {
      ru: 'Конец XVIII — начало XIX века; год отдельного издания нужно проверить',
      en: 'Late 18th – early 19th century; the year of the separate edition still to be checked',
      de: 'Ende 18. – Anfang 19. Jahrhundert; das Jahr der Einzelausgabe ist noch zu prüfen',
    },
    pl: RU,
    s: {
      ru: 'Ґалахическая тема: можно ли просить нееврея сделать работу, запрещённую еврею в Шабат',
      en: 'A halachic topic: may one ask a non-Jew to do work forbidden to a Jew on Shabbat',
      de: 'Ein halachisches Thema: darf man einen Nichtjuden um Arbeit bitten, die einem Juden am Schabbat verboten ist',
    },
    m: {
      ru: 'Пример того, как в Алтер Ребе соединились хасидут и ґалахический авторитет',
      en: 'An example of how Chassidut and halachic authority came together in the Alter Rebbe',
      de: 'Ein Beispiel, wie sich im Alter Rebbe Chassidut und halachische Autorität verbanden',
    },
    f: {
      ru: 'Закон этот — у мудрецов: «просьба к нееврею — запрет мудрецов» (Шабат 150а)',
      en: 'The law comes from the Sages: "asking a non-Jew is a Rabbinic prohibition" (Shabbat 150a)',
      de: 'Das Gesetz stammt von den Weisen: „Die Bitte an einen Nichtjuden ist ein rabbinisches Verbot" (Schabbat 150a)',
    },
  },

  // ── Полка 2. Мителер Ребе ────────────────────────────────────────────────────────────────────────────────────
  {
    id: 'c-shaarei-teshuvah',
    shelf: 1,
    kid: true,
    he: 'שערי תשובה',
    t: { ru: 'Шаарей тшува', en: "Sha'arei Teshuvah", de: 'Schaarej Teschuwa' },
    mean: { ru: '«Врата тшувы»', en: '"Gates of Teshuvah"', de: '„Tore der Teschuwa"' },
    ak: 'mitteler',
    d: ['range', 1817, 1819],
    dn: {
      ru: '≈ 1817–1819; две части вышли при жизни автора',
      en: '≈ 1817–1819; two parts appeared in the author\'s lifetime',
      de: '≈ 1817–1819; zwei Teile erschienen zu Lebzeiten des Autors',
    },
    pl: RU,
    s: {
      ru: 'Исследование тшувы и молитвы: любовь и трепет перед Всевышним, внутреннее пробуждение',
      en: 'A study of teshuvah and prayer: love and awe of G-d, inner awakening',
      de: 'Eine Untersuchung von Teschuwa und Gebet: Liebe und Ehrfurcht vor G-tt, inneres Erwachen',
    },
    m: { ru: 'Учение Хабада — о внутреннем мире человека', en: "Chabad teaching applied to a person's inner world", de: 'Die Chabad-Lehre über die Innenwelt des Menschen' },
    f: {
      ru: 'Начало цикла книг о служении, который продолжает «Дерех хаим»',
      en: 'The beginning of a cycle of works on divine service, continued by Derech Chaim',
      de: 'Der Anfang einer Reihe über den Dienst für G-tt, die Derech Chajim fortsetzt',
    },
  },
  {
    id: 'c-derech-chaim',
    shelf: 1,
    he: 'דרך חיים',
    t: { ru: 'Дерех хаим', en: 'Derech Chaim', de: 'Derech Chajim' },
    mean: { ru: '«Путь жизни»', en: '"The Way of Life"', de: '„Der Weg des Lebens"' },
    ak: 'mitteler',
    d: ['exact', 1819, 1819],
    dn: { ru: 'Первое издание — 1819 год', en: 'First printed in 1819', de: 'Erstmals gedruckt 1819' },
    pl: RU,
    s: {
      ru: 'О тшуве и молитве: как исправлять характер и сосредоточиться в служении',
      en: 'On teshuvah and prayer: how to correct one\'s character and focus in divine service',
      de: 'Über Teschuwa und Gebet: wie man den Charakter bessert und sich im Dienst sammelt',
    },
    m: { ru: 'Практическая сторона хасидского служения', en: 'The practical side of Chassidic service', de: 'Die praktische Seite des chassidischen Dienstes' },
    f: {
      ru: 'Сначала был частью цикла «Шаарей тшува», потом стал отдельной книгой',
      en: "At first it was part of the Sha'arei Teshuvah cycle, then it became a book of its own",
      de: 'Zuerst war es Teil der Reihe Schaarej Teschuwa, dann wurde es ein eigenes Buch',
    },
  },
  {
    id: 'c-ner-mitzvah',
    shelf: 1,
    he: 'נר מצוה ותורה אור',
    t: { ru: 'Нер мицва ве-Тора ор', en: 'Ner Mitzvah VeTorah Ohr', de: 'Ner Mizwa weTora Or' },
    mean: { ru: '«Заповедь — светильник, и Тора — свет» (Мишлей 6:23)', en: '"A mitzvah is a lamp and the Torah is light" (Mishlei 6:23)', de: '„Ein Gebot ist eine Leuchte und die Tora ist Licht" (Mischlej 6,23)' },
    ak: 'mitteler',
    d: ['range', 1819, 1820],
    dn: { ru: '≈ 1819–1820', en: '≈ 1819–1820', de: '≈ 1819–1820' },
    pl: RU,
    s: {
      ru: 'О вере и о Песахе: единство Всевышнего, освобождение, свет — и как разбирать это по-хасидски',
      en: 'On faith and on Pesach: the unity of G-d, freedom, light — and how to analyse them the Chassidic way',
      de: 'Über den Glauben und Pessach: die Einheit G-ttes, Befreiung, Licht — und wie man sie chassidisch untersucht',
    },
    m: { ru: 'Знакомит с методом хасидского разбора', en: 'It introduces the method of Chassidic analysis', de: 'Es führt in die Methode der chassidischen Untersuchung ein' },
    f: {
      ru: 'Название — те же слова стиха, что у «Тора ор» Алтер Ребе, только целиком',
      en: "The title uses the same verse as the Alter Rebbe's Torah Ohr — in full",
      de: 'Der Titel nimmt denselben Vers wie Tora Or des Alter Rebbe — vollständig',
    },
  },
  {
    id: 'c-imrei-binah',
    shelf: 1,
    kid: true,
    he: 'אמרי בינה',
    t: { ru: 'Имрей бина', en: 'Imrei Binah', de: 'Imrej Bina' },
    mean: { ru: '«Слова понимания»', en: '"Words of Understanding"', de: '„Worte des Verstehens"' },
    ak: 'mitteler',
    d: ['exact', 1821, 1821],
    dn: { ru: 'Первое издание — 1821 год', en: 'First printed in 1821', de: 'Erstmals gedruckt 1821' },
    pl: RU,
    s: {
      ru: 'О «Шма», тфилин и цицит: единство Всевышнего — от понимания умом к чувству',
      en: 'On the Shema, tefillin and tzitzit: the unity of G-d — from understanding to feeling',
      de: 'Über das Schma, Tefillin und Zizit: die Einheit G-ttes — vom Verstehen zum Gefühl',
    },
    m: { ru: 'Показывает путь от понимания к служению сердцем', en: 'It shows the way from understanding to the service of the heart', de: 'Es zeigt den Weg vom Verstehen zum Dienst des Herzens' },
    f: {
      ru: 'Раскрывает глубину заповедей, которые исполняют каждый день',
      en: 'It reveals the depth of mitzvot that are kept every day',
      de: 'Es zeigt die Tiefe der Mizwot, die man jeden Tag erfüllt',
    },
  },
  {
    id: 'c-ateret-rosh',
    shelf: 1,
    kid: true,
    he: 'עטרת ראש',
    t: { ru: 'Атерет рош', en: 'Ateret Rosh', de: 'Ateret Rosch' },
    mean: { ru: '«Венец головы»', en: '"Crown of the Head"', de: '„Krone des Hauptes"' },
    ak: 'mitteler',
    d: ['exact', 1821, 1821],
    dn: { ru: 'Первое издание — 1821 год', en: 'First printed in 1821', de: 'Erstmals gedruckt 1821' },
    pl: RU,
    s: {
      ru: 'Маамарим о Рош ґа-Шана, Йом Кипуре и Десяти днях раскаяния: царство Всевышнего, тшува, обновление',
      en: 'Maamarim on Rosh Hashanah, Yom Kippur and the Ten Days of Teshuvah: G-d\'s kingship, teshuvah, renewal',
      de: 'Maamarim zu Rosch Haschana, Jom Kippur und den Zehn Tagen der Umkehr: G-ttes Königtum, Teschuwa, Erneuerung',
    },
    m: { ru: 'Внутреннее содержание Грозных дней', en: 'The inner content of the High Holidays', de: 'Der innere Gehalt der Hohen Feiertage' },
    f: {
      ru: 'Рош ґа-Шана — «голова» года, отсюда и название',
      en: 'Rosh Hashanah is the "head" of the year — hence the name',
      de: 'Rosch Haschana ist der „Kopf" des Jahres — daher der Name',
    },
  },
  {
    id: 'c-shaarei-orah',
    shelf: 1,
    kid: true,
    he: 'שערי אורה',
    t: { ru: 'Шаарей ора', en: "Sha'arei Orah", de: 'Schaarej Ora' },
    mean: { ru: '«Врата света»', en: '"Gates of Light"', de: '„Tore des Lichts"' },
    ak: 'mitteler',
    d: ['exact', 1822, 1822],
    dn: { ru: 'Первое издание — 1822 год', en: 'First printed in 1822', de: 'Erstmals gedruckt 1822' },
    pl: RU,
    s: {
      ru: 'Хасидские объяснения Хануки и Пурима: свет, чудо, скрытое управление Всевышнего',
      en: 'Chassidic explanations of Chanukah and Purim: light, miracle, G-d\'s hidden guidance',
      de: 'Chassidische Erklärungen zu Chanukka und Purim: Licht, Wunder, G-ttes verborgene Führung',
    },
    m: { ru: 'Связывает события истории с жизнью души', en: 'It connects historical events with the life of the soul', de: 'Es verbindet Ereignisse der Geschichte mit dem Leben der Seele' },
    f: {
      ru: 'Ханука — праздник света, Пурим — чудо, скрытое в природе: оба в одной книге',
      en: 'Chanukah is the festival of light, Purim a miracle hidden in nature — both in one book',
      de: 'Chanukka ist das Fest des Lichts, Purim ein in der Natur verborgenes Wunder — beide in einem Buch',
    },
  },
  {
    id: 'c-torat-chaim',
    shelf: 1,
    he: 'תורת חיים',
    t: { ru: 'Торат хаим', en: 'Torat Chaim', de: 'Torat Chajim' },
    mean: { ru: '«Тора жизни»', en: '"Torah of Life"', de: '„Tora des Lebens"' },
    ak: 'mitteler',
    d: ['range', 1826, 1827],
    dn: {
      ru: 'Первый том — 1826 год, при жизни автора; остальные — позднее',
      en: 'The first volume — 1826, in the author\'s lifetime; the rest later',
      de: 'Der erste Band — 1826, zu Lebzeiten des Autors; die übrigen später',
    },
    pl: RU,
    s: {
      ru: 'Большая серия маамарим по главам Берешит и Шмот: сотворение мира, праотцы, исход из Египта',
      en: 'A large series of maamarim on Bereishit and Shemot: Creation, the Patriarchs, the Exodus',
      de: 'Eine große Reihe von Maamarim zu Bereschit und Schemot: Schöpfung, Erzväter, Auszug',
    },
    m: { ru: 'Объёмное и стройное объяснение Торы по-хасидски', en: 'A broad, systematic Chassidic explanation of the Torah', de: 'Eine umfassende, geordnete chassidische Erklärung der Tora' },
    f: {
      ru: 'Часть маамарим издали сын автора и следующие поколения',
      en: "Some of the maamarim were published by the author's son and later generations",
      de: 'Einen Teil der Maamarim gaben der Sohn des Autors und spätere Generationen heraus',
    },
  },
  {
    id: 'c-hitpaalut',
    shelf: 1,
    he: 'קונטרס ההתפעלות',
    t: { ru: 'Кунтрес ґа-итпаалут', en: "Kuntres HaHitpa'alut", de: 'Kuntres Hahitpaalut' },
    mean: { ru: '«Трактат о переживании»', en: '"Tract on Ecstasy"', de: '„Abhandlung über die Ergriffenheit"' },
    ak: 'mitteler',
    d: ['range', 1801, 1827],
    dn: {
      ru: 'Начало XIX века; издан в позднейших изданиях наследия автора',
      en: 'Early 19th century; printed in later editions of the author\'s works',
      de: 'Anfang 19. Jahrhundert; in späteren Ausgaben der Werke des Autors gedruckt',
    },
    pl: RU,
    s: {
      ru: 'Чувства человека в молитве: чем подлинное переживание отличается от поверхностного возбуждения',
      en: 'Feelings in prayer: how true inner emotion differs from shallow excitement',
      de: 'Gefühle im Gebet: wie echte innere Bewegung sich von oberflächlicher Erregung unterscheidet',
    },
    m: { ru: 'Учит отличать искреннее чувство от показного', en: 'It teaches to tell sincere feeling from show', de: 'Es lehrt, echtes Gefühl vom Schein zu unterscheiden' },
    f: {
      ru: '«Итпаалут» — внутреннее впечатление, переживание',
      en: '"Hitpa\'alut" means inner impression, emotion',
      de: '„Hitpaalut" heißt innerer Eindruck, Ergriffenheit',
    },
  },

  // ── Полка 3. Цемах Цедек ─────────────────────────────────────────────────────────────────────────────────────
  {
    id: 'c-derech-mitzvotecha',
    shelf: 2,
    kid: true,
    he: 'דרך מצותיך',
    t: { ru: 'Дерех мицвотеха', en: 'Derech Mitzvotecha', de: 'Derech Mizwotecha' },
    mean: { ru: '«Путь Твоих заповедей» (Теґилим 119:32)', en: '"The Way of Your Commandments" (Tehillim 119:32)', de: '„Der Weg Deiner Gebote" (Tehillim 119,32)' },
    ak: 'tzemach',
    d: ['range', 1801, 1866],
    dn: {
      ru: 'Первая половина XIX века; первое издание — Полтава, 1911 год, посмертно',
      en: 'First half of the 19th century; first printed in Poltava in 1911, after the author\'s passing',
      de: 'Erste Hälfte des 19. Jahrhunderts; erstmals gedruckt 1911 in Poltawa, nach dem Tod des Autors',
    },
    pl: RU,
    s: {
      ru: 'Причины и внутренний смысл заповедей с точки зрения хасидута: душа, качества Всевышнего, духовные миры',
      en: 'The reasons and inner meaning of the mitzvot through Chassidut: the soul, G-d\'s attributes, the spiritual worlds',
      de: 'Gründe und innerer Sinn der Mizwot aus Sicht der Chassidut: Seele, g-ttliche Eigenschaften, geistige Welten',
    },
    m: { ru: 'Хасидское понимание смысла заповедей', en: 'The Chassidic understanding of the mitzvot', de: 'Das chassidische Verständnis der Mizwot' },
    f: {
      ru: 'Написан в первой половине XIX века, а напечатан почти через сто лет',
      en: 'Written in the first half of the 19th century, printed almost a century later',
      de: 'In der ersten Hälfte des 19. Jahrhunderts geschrieben, fast hundert Jahre später gedruckt',
    },
  },
  {
    id: 'c-or-hatorah',
    shelf: 2,
    kid: true,
    he: 'אור התורה',
    t: { ru: 'Ор ґа-Тора', en: 'Ohr HaTorah', de: 'Or Hatora' },
    mean: { ru: '«Свет Торы»', en: '"Light of the Torah"', de: '„Licht der Tora"' },
    ak: 'tzemach',
    d: ['range', 1801, 1866],
    dn: {
      ru: 'Материалы — первая половина XIX века; многотомное издание сложилось в XIX–XX веках',
      en: 'The material — first half of the 19th century; the multi-volume edition took shape in the 19th–20th centuries',
      de: 'Das Material — erste Hälfte des 19. Jahrhunderts; die vielbändige Ausgabe entstand im 19.–20. Jahrhundert',
    },
    pl: RU,
    s: {
      ru: 'Хасидские толкования Торы, Пророков, Писаний и праздников — десятки томов',
      en: 'Chassidic explanations of the Torah, Prophets, Writings and festivals — dozens of volumes',
      de: 'Chassidische Erklärungen zu Tora, Propheten, Schriften und Feiertagen — Dutzende Bände',
    },
    m: { ru: 'Энциклопедия учения третьего Ребе', en: "The encyclopaedia of the third Rebbe's teaching", de: 'Die Enzyklopädie der Lehre des dritten Rebbe' },
    f: { ru: 'Собрание насчитывает десятки томов', en: 'The collection runs to dozens of volumes', de: 'Die Sammlung umfasst Dutzende Bände' },
  },
  {
    id: 'c-derech-emunah',
    shelf: 2,
    he: 'דרך אמונה',
    t: { ru: 'Дерех эмуна (Сефер ґа-хакира)', en: 'Derech Emunah (Sefer HaChakirah)', de: 'Derech Emuna (Sefer Hachakira)' },
    mean: { ru: '«Путь веры»; «Книга исследования»', en: '"The Way of Faith"; "The Book of Inquiry"', de: '„Der Weg des Glaubens"; „Das Buch der Untersuchung"' },
    ak: 'tzemach',
    d: ['approx', 1843, 1843],
    dn: {
      ru: '≈ 1843; издана посмертно',
      en: '≈ 1843; printed after the author\'s passing',
      de: '≈ 1843; nach dem Tod des Autors gedruckt',
    },
    pl: RU,
    s: {
      ru: 'Философское исследование веры: как познать Всевышнего, сотворение мира, вера и разум',
      en: 'A philosophical inquiry into faith: knowing G-d, Creation, faith and reason',
      de: 'Eine philosophische Untersuchung des Glaubens: G-tt erkennen, die Schöpfung, Glaube und Vernunft',
    },
    m: { ru: 'Философская сторона наследия Цемах Цедека', en: "The philosophical side of the Tzemach Tzedek's legacy", de: 'Die philosophische Seite des Erbes des Zemach Zedek' },
    f: {
      ru: 'У книги два названия — по смыслу и по методу',
      en: 'The book has two names — one for its aim, one for its method',
      de: 'Das Buch hat zwei Namen — einen für sein Ziel, einen für seine Methode',
    },
  },
  {
    id: 'c-biurei-hazohar',
    shelf: 2,
    he: 'ביאורי הזהר',
    t: { ru: 'Биурей ґа-Зоґар', en: 'Biurei HaZohar', de: 'Biurej Hasohar' },
    mean: { ru: '«Объяснения Зоґара»', en: '"Explanations of the Zohar"', de: '„Erklärungen zum Sohar"' },
    ak: 'tzemach',
    d: ['range', 1801, 1866],
    dn: {
      ru: 'Первая половина XIX века; издана позднее',
      en: 'First half of the 19th century; printed later',
      de: 'Erste Hälfte des 19. Jahrhunderts; später gedruckt',
    },
    pl: RU,
    s: {
      ru: 'Хасидские объяснения отрывков главной книги каббалы: сфирот, Б-жественный свет, душа',
      en: 'Chassidic explanations of passages from the main book of Kabbalah: sefirot, Divine light, the soul',
      de: 'Chassidische Erklärungen zu Stellen aus dem Hauptbuch der Kabbala: Sefirot, g-ttliches Licht, Seele',
    },
    m: {
      ru: 'Показывает, как Хабад делает каббалу понятной уму',
      en: 'It shows how Chabad makes Kabbalah understandable to the mind',
      de: 'Es zeigt, wie Chabad die Kabbala für den Verstand begreifbar macht',
    },
    f: {
      ru: 'Каббалистические идеи здесь — основа работы человека над собой',
      en: "Kabbalistic ideas here are the basis of a person's inner work",
      de: 'Kabbalistische Gedanken sind hier die Grundlage der Arbeit an sich selbst',
    },
  },
  {
    id: 'c-likutim',
    shelf: 2,
    he: 'ספר הליקוטים',
    t: { ru: 'Сефер ґа-ликутим', en: 'Sefer HaLikkutim', de: 'Sefer Halikkutim' },
    mean: { ru: '«Книга собраний»', en: '"The Book of Collections"', de: '„Das Buch der Sammlungen"' },
    ak: 'tzemach',
    at: 'compiler',
    af: {
      ru: 'Учение Цемах Цедека (1789–1866), позднее собранное по темам',
      en: 'The teachings of the Tzemach Tzedek (1789–1866), later collected by subject',
      de: 'Die Lehre des Zemach Zedek (1789–1866), später nach Themen gesammelt',
    },
    d: ['range', 1801, 1866],
    dn: {
      ru: 'XIX век; многотомные издания — позднее',
      en: '19th century; the multi-volume editions came later',
      de: '19. Jahrhundert; die vielbändigen Ausgaben kamen später',
    },
    pl: RU,
    s: {
      ru: 'Хасидские объяснения, собранные по темам и расставленные по алфавиту: вера, заповеди, душа, молитва',
      en: 'Chassidic explanations gathered by subject and arranged alphabetically: faith, mitzvot, the soul, prayer',
      de: 'Chassidische Erklärungen nach Themen gesammelt und alphabetisch geordnet: Glaube, Mizwot, Seele, Gebet',
    },
    m: { ru: 'Удобно найти всё, что сказано на одну тему', en: 'It makes it easy to find everything said on one subject', de: 'Man findet leicht alles, was zu einem Thema gesagt wurde' },
    f: { ru: '«Ликутим» — «собрания», «избранное»', en: '"Likkutim" means "collections", "selections"', de: '„Likkutim" heißt „Sammlungen", „Auswahl"' },
  },
  {
    id: 'c-yahel-or',
    shelf: 2,
    kid: true,
    he: 'יהל אור',
    t: { ru: 'Яґель ор', en: 'Yahel Ohr', de: 'Jahel Or' },
    mean: { ru: '«Засияет светом»', en: '"Shall shine with light"', de: '„Wird mit Licht leuchten"' },
    ak: 'tzemach',
    d: ['range', 1801, 1866],
    dn: {
      ru: 'Заметки Цемах Цедека — XIX век; впервые напечатаны в Полтаве в 5678 году (1917–1918)',
      en: 'The Tzemach Tzedek’s notes — 19th century; first printed in Poltava in 5678 (1917–1918)',
      de: 'Notizen des Zemach Zedek — 19. Jahrhundert; erstmals gedruckt in Poltawa im Jahr 5678 (1917–1918)',
    },
    pl: RU,
    s: {
      ru: 'Объяснение Теґилим путём хасидута — по записям автора к Теґилим',
      en: 'An explanation of Tehillim in the way of Chassidut, from the author’s notes on Tehillim',
      de: 'Eine Erklärung der Tehillim auf dem Weg der Chassidut, nach den Notizen des Autors zu Tehillim',
    },
    m: { ru: 'Теґилим глазами хасидута', en: 'Tehillim through the eyes of Chassidut', de: 'Tehillim mit den Augen der Chassidut' },
    f: {
      ru: 'Название дал не автор, а печатник; первое издание вышло совсем небольшим тиражом',
      en: 'The name was given not by the author but by the printer; the first edition was printed in very few copies',
      de: 'Den Namen gab nicht der Autor, sondern der Drucker; die Erstausgabe erschien in sehr kleiner Auflage',
    },
    href: '#/reading',
  },
  {
    id: 'c-tzemach-tzedek-responsa',
    shelf: 2,
    kid: true,
    he: 'שו״ת צמח צדק',
    t: { ru: 'Шу"т Цемах Цедек', en: "She'elot uTeshuvot Tzemach Tzedek", de: 'Scheelot uTeschuwot Zemach Zedek' },
    mean: { ru: '«Вопросы и ответы» автора', en: 'The author\'s "Questions and Answers"', de: 'Die „Fragen und Antworten" des Autors' },
    ak: 'tzemach',
    d: ['range', 1801, 1866],
    dn: {
      ru: 'Первая половина — середина XIX века; части изданы посмертно',
      en: 'First half to middle of the 19th century; parts printed after the author\'s passing',
      de: 'Erste Hälfte bis Mitte des 19. Jahrhunderts; Teile nach dem Tod des Autors gedruckt',
    },
    pl: RU,
    s: {
      ru: 'Ґалахические вопросы и ответы и исследования по Талмуду: как жить по закону в своём поколении',
      en: 'Halachic questions and answers and Talmudic studies: how to live by the law in one\'s generation',
      de: 'Halachische Fragen und Antworten und Talmudstudien: wie man in seiner Generation nach dem Gesetz lebt',
    },
    m: { ru: 'Показывает широту знаний третьего Ребе', en: "It shows the breadth of the third Rebbe's knowledge", de: 'Es zeigt die Weite des Wissens des dritten Rebbe' },
    f: {
      ru: 'Ребе так и прозвали по этой книге: «Цемах Цедек» — её название',
      en: 'The Rebbe is called after this book: "Tzemach Tzedek" is its title',
      de: 'Der Rebbe wird nach diesem Buch genannt: „Zemach Zedek" ist sein Titel',
    },
  },

  // ── Полка 4. Маґараш и Рашаб ─────────────────────────────────────────────────────────────────────────────────
  {
    id: 'c-torat-shmuel',
    shelf: 3,
    kid: true,
    he: 'תורת שמואל',
    t: { ru: 'Торат Шмуэль', en: 'Torat Shmuel', de: 'Torat Schmuel' },
    mean: { ru: '«Тора Шмуэля»', en: '"The Torah of Shmuel"', de: '„Die Tora Schmuels"' },
    ak: 'maharash',
    d: ['range', 1860, 1882],
    dn: {
      ru: '1860–1880-е годы; собрания изданы позднее',
      en: 'The 1860s–1880s; the collections printed later',
      de: '1860er–1880er-Jahre; die Sammlungen später gedruckt',
    },
    pl: { ru: 'Любавичи, Российская империя', en: 'Lubavitch, the Russian Empire', de: 'Lubawitsch, Russisches Reich' },
    s: {
      ru: 'Собрание маамарим четвёртого Ребе — по недельным главам и праздникам',
      en: "A collection of the fourth Rebbe's maamarim — on the weekly portions and the festivals",
      de: 'Eine Sammlung der Maamarim des vierten Rebbe — zu den Wochenabschnitten und Feiertagen',
    },
    m: { ru: 'Показывает стиль четвёртого Ребе', en: "It shows the style of the fourth Rebbe", de: 'Es zeigt den Stil des vierten Rebbe' },
    f: {
      ru: 'Не путать с «Ликутей Тора» Алтер Ребе — это другое собрание',
      en: "Not to be confused with the Alter Rebbe's Likkutei Torah — it is a different collection",
      de: 'Nicht zu verwechseln mit Likkutej Tora des Alter Rebbe — es ist eine andere Sammlung',
    },
  },
  {
    id: 'c-vehecherim',
    shelf: 3,
    he: 'והחרים',
    t: { ru: 'Ве-ґехерим (маамар 5631)', en: 'VeHecherim (the maamar of 5631)', de: 'WeHecherim (der Maamar 5631)' },
    mean: { ru: '«И иссушит» — первые слова стиха (Йешаяґу 11:15)', en: '"And He will dry up" — the opening words (Yeshayahu 11:15)', de: '„Und Er wird austrocknen" — die ersten Worte (Jeschajahu 11,15)' },
    ak: 'maharash',
    d: ['exact', 1871, 1871],
    dn: { ru: '5631 год (1871); издан позднее', en: '5631 (1871); printed later', de: '5631 (1871); später gedruckt' },
    pl: { ru: 'Любавичи', en: 'Lubavitch', de: 'Lubawitsch' },
    s: {
      ru: 'Маамар о том, как Б-жественный свет связан с миром и что делает в этом человек',
      en: 'A maamar on how the Divine light is bound up with the world and what a person does in it',
      de: 'Ein Maamar darüber, wie das g-ttliche Licht mit der Welt verbunden ist und was der Mensch dabei tut',
    },
    m: { ru: 'Знакомит с философскими маамарим Маґараша', en: "It introduces the Maharash's philosophical maamarim", de: 'Es führt in die philosophischen Maamarim des Maharasch ein' },
    f: {
      ru: 'Маамар называют по первым словам и году — так их и различают',
      en: 'A maamar is named by its opening words and its year — that is how they are told apart',
      de: 'Ein Maamar heißt nach seinen ersten Worten und dem Jahr — so unterscheidet man sie',
    },
  },
  {
    id: 'c-vekachah',
    shelf: 3,
    he: 'וככה',
    t: { ru: 'Ве-каха (маамар 5637)', en: 'VeKachah (the maamar of 5637)', de: 'WeKacha (der Maamar 5637)' },
    mean: { ru: '«И так» — первые слова маамара', en: '"And so" — the opening words', de: '„Und so" — die ersten Worte' },
    ak: 'maharash',
    d: ['exact', 1877, 1877],
    dn: { ru: '5637 год (1877); издан позднее', en: '5637 (1877); printed later', de: '5637 (1877); später gedruckt' },
    pl: { ru: 'Любавичи', en: 'Lubavitch', de: 'Lubawitsch' },
    s: {
      ru: 'Большой цикл маамарим о духовных уровнях, свете, душе и единстве Всевышнего',
      en: 'A large cycle of maamarim on spiritual levels, light, the soul and the unity of G-d',
      de: 'Ein großer Zyklus von Maamarim über geistige Stufen, Licht, Seele und die Einheit G-ttes',
    },
    m: { ru: 'Образец философского стиля Маґараша', en: "A model of the Maharash's philosophical style", de: 'Ein Beispiel für den philosophischen Stil des Maharasch' },
    f: {
      ru: 'Самый известный цикл четвёртого Ребе — его учат и сегодня',
      en: "The best-known cycle of the fourth Rebbe — still studied today",
      de: 'Der bekannteste Zyklus des vierten Rebbe — man lernt ihn bis heute',
    },
  },
  {
    id: 'c-etz-hachaim',
    shelf: 3,
    kid: true,
    he: 'קונטרס עץ החיים',
    t: { ru: 'Кунтрес Эц ґа-хаим', en: 'Kuntres Etz HaChaim', de: 'Kuntres Ez Hachajim' },
    mean: { ru: '«Трактат „Древо жизни“»', en: '"Tract: The Tree of Life"', de: '„Abhandlung: Der Baum des Lebens"' },
    ak: 'rashab',
    d: ['exact', 1904, 1904],
    dn: { ru: '1904 год; издан в начале XX века', en: '1904; printed early in the 20th century', de: '1904; Anfang des 20. Jahrhunderts gedruckt' },
    pl: { ru: 'Любавичи', en: 'Lubavitch', de: 'Lubawitsch' },
    s: {
      ru: 'Как учиться в ешиве: учёба Торы и хасидута, дисциплина ума, воспитание ученика',
      en: 'How to learn in a yeshivah: studying Torah and Chassidut, discipline of the mind, raising a student',
      de: 'Wie man in einer Jeschiwa lernt: Tora und Chassidut, Disziplin des Geistes, Erziehung des Schülers',
    },
    m: { ru: 'Основа хасидского образования', en: 'The basis of Chassidic education', de: 'Die Grundlage chassidischer Bildung' },
    f: {
      ru: 'Написан для ешивы «Томхей тмимим», которую Рашаб основал в 1897 году',
      en: 'Written for the Tomchei Temimim yeshivah, which the Rashab founded in 1897',
      de: 'Geschrieben für die Jeschiwa Tomchej Tmimim, die der Raschab 1897 gründete',
    },
  },
  {
    id: 'c-hemshech-5666',
    shelf: 3,
    kid: true,
    he: 'המשך תרס״ו',
    t: { ru: 'Ґемшех 5666', en: 'Hemshech 5666', de: 'Hemschech 5666' },
    mean: { ru: '«Продолжение» 5666 года', en: '"The Continuation" of 5666', de: '„Die Fortsetzung" von 5666' },
    ak: 'rashab',
    d: ['range', 1905, 1908],
    dn: {
      ru: 'Начат в Рош ґа-Шана 5666 (1905), продолжался до 5668 (1908); издан позднее',
      en: 'Begun on Rosh Hashanah 5666 (1905), continued until 5668 (1908); published later',
      de: 'Begonnen an Rosch Haschana 5666 (1905), fortgesetzt bis 5668 (1908); später herausgegeben',
    },
    pl: { ru: 'Любавичи', en: 'Lubavitch', de: 'Lubawitsch' },
    s: {
      ru: 'Длинная цепочка связанных маамарим, сказанных за год: свет, сотворение мира, духовные уровни',
      en: 'A long chain of connected maamarim delivered over a year: light, Creation, spiritual levels',
      de: 'Eine lange Kette zusammenhängender Maamarim aus einem Jahr: Licht, Schöpfung, geistige Stufen',
    },
    m: { ru: 'Важнейший текст для глубокой учёбы хасидута', en: 'A key text for advanced study of Chassidut', de: 'Ein Schlüsseltext für vertieftes Lernen der Chassidut' },
    f: {
      ru: '«Ґемшех» — «продолжение»: каждый маамар продолжает предыдущий',
      en: '"Hemshech" means "continuation": each maamar continues the one before',
      de: '„Hemschech" heißt „Fortsetzung": jeder Maamar setzt den vorigen fort',
    },
    href: '#/hemshech',
  },
  {
    id: 'c-kuntres-haavodah',
    shelf: 3,
    he: 'קונטרס העבודה',
    t: { ru: 'Кунтрес ґа-авода', en: 'Kuntres HaAvodah', de: 'Kuntres Haawoda' },
    mean: { ru: '«Трактат о служении»', en: '"Tract on Divine Service"', de: '„Abhandlung über den Dienst"' },
    ak: 'rashab',
    d: ['range', 1901, 1920],
    dn: {
      ru: 'Начало XX века; издан в 1910-х годах (годы нужно сверить)',
      en: 'Early 20th century; printed in the 1910s (the years still to be checked)',
      de: 'Anfang 20. Jahrhundert; in den 1910er-Jahren gedruckt (die Jahre sind noch zu prüfen)',
    },
    pl: RU,
    s: {
      ru: 'Как работать над собой в молитве: размышление, чувства, внутренняя перемена',
      en: 'How to work on oneself in prayer: contemplation, emotions, inner change',
      de: 'Wie man im Gebet an sich arbeitet: Betrachtung, Gefühle, innere Wandlung',
    },
    m: { ru: 'Показывает, как учёба хасидута становится служением', en: 'It shows how studying Chassidut becomes divine service', de: 'Es zeigt, wie das Lernen der Chassidut zum Dienst wird' },
    f: {
      ru: 'Внутренняя работа важна наравне со знанием — главная мысль трактата',
      en: 'Inner work matters as much as knowledge — the main idea of the tract',
      de: 'Innere Arbeit ist so wichtig wie Wissen — der Hauptgedanke der Abhandlung',
    },
  },
  {
    id: 'c-umaayan',
    shelf: 3,
    kid: true,
    he: 'קונטרס ומעין',
    t: { ru: 'Кунтрес у-мааян', en: "Kuntres UMa'ayan", de: 'Kuntres uMaajan' },
    mean: { ru: '«И источник»', en: '"And a spring"', de: '„Und eine Quelle"' },
    ak: 'rashab',
    d: ['exact', 1917, 1917],
    dn: { ru: '1917 год; издан в 1918 году (сверить)', en: '1917; printed in 1918 (to be checked)', de: '1917; 1918 gedruckt (noch zu prüfen)' },
    pl: { ru: 'Ростов-на-Дону', en: 'Rostov-on-Don', de: 'Rostow am Don' },
    s: {
      ru: 'Святость и материальный мир, Б-жественная и животная душа, внутренняя борьба и самоотверженность',
      en: 'Holiness and the material world, the G-dly and the animal soul, inner struggle and self-sacrifice',
      de: 'Heiligkeit und materielle Welt, g-ttliche und tierische Seele, innerer Kampf und Selbsthingabe',
    },
    m: { ru: 'Для углублённого изучения мировоззрения хасидута', en: 'For in-depth study of the Chassidic outlook', de: 'Für das vertiefte Lernen der chassidischen Weltsicht' },
    f: {
      ru: 'Написан в Ростове в годы революции, когда Рашаб жил там после переезда из Любавичей',
      en: 'Written in Rostov during the revolution, after the Rashab had moved there from Lubavitch',
      de: 'In Rostow während der Revolution geschrieben, nachdem der Raschab aus Lubawitsch dorthin gezogen war',
    },
  },

  // ── Полка 5. Раяц и Ребе ─────────────────────────────────────────────────────────────────────────────────────
  {
    id: 'c-sefer-hamaamarim',
    shelf: 4,
    he: 'ספר המאמרים',
    t: { ru: 'Сефер ґа-маамарим (Раяц)', en: 'Sefer HaMaamarim (the Rayatz)', de: 'Sefer Hamaamarim (der Rajaz)' },
    mean: { ru: '«Книга маамарим»', en: '"The Book of Maamarim"', de: '„Das Buch der Maamarim"' },
    ak: 'rayatz',
    d: ['range', 1920, 1950],
    dn: {
      ru: '1920–1950; многотомная серия по годам, издана позднее',
      en: '1920–1950; a multi-volume series by year, printed later',
      de: '1920–1950; eine vielbändige Reihe nach Jahren, später gedruckt',
    },
    pl: { ru: 'Россия, Латвия, Польша, США', en: 'Russia, Latvia, Poland, the USA', de: 'Russland, Lettland, Polen, USA' },
    s: {
      ru: 'Маамарим шестого Ребе о Торе, душе и служении: вера, самоотверженность, молитва',
      en: "The sixth Rebbe's maamarim on the Torah, the soul and divine service: faith, self-sacrifice, prayer",
      de: 'Die Maamarim des sechsten Rebbe über Tora, Seele und Dienst: Glaube, Selbsthingabe, Gebet',
    },
    m: { ru: 'Главный источник учения шестого Ребе', en: "The main source of the sixth Rebbe's teaching", de: 'Die Hauptquelle der Lehre des sechsten Rebbe' },
    f: { ru: 'Тома распределены по годам', en: 'The volumes are arranged by year', de: 'Die Bände sind nach Jahren geordnet' },
  },
  {
    id: 'c-sefer-hasichot',
    shelf: 4,
    kid: true,
    he: 'ספר השיחות',
    t: { ru: 'Сефер ґа-сихот (Раяц)', en: 'Sefer HaSichot (the Rayatz)', de: 'Sefer Hassichot (der Rajaz)' },
    mean: { ru: '«Книга бесед»', en: '"The Book of Talks"', de: '„Das Buch der Gespräche"' },
    ak: 'rayatz',
    d: ['range', 1920, 1950],
    dn: { ru: '1920–1950; тома изданы позднее', en: '1920–1950; the volumes printed later', de: '1920–1950; die Bände später gedruckt' },
    pl: { ru: 'Россия, Латвия, Польша, США', en: 'Russia, Latvia, Poland, the USA', de: 'Russland, Lettland, Polen, USA' },
    s: {
      ru: 'Беседы на фарбренгенах и наставления хасидам: история Хабада, воспитание, верность Торе',
      en: 'Talks at farbrengens and guidance to the Chassidim: the history of Chabad, education, devotion to the Torah',
      de: 'Gespräche bei Farbrengen und Anleitungen für die Chassidim: Geschichte von Chabad, Erziehung, Treue zur Tora',
    },
    m: { ru: 'Знакомит с устной традицией и историей движения', en: 'It opens the oral tradition and the history of the movement', de: 'Es öffnet die mündliche Überlieferung und die Geschichte der Bewegung' },
    f: {
      ru: 'Во многих беседах — рассказы о прежних Ребе Хабада',
      en: 'Many talks contain stories about the earlier Chabad Rebbes',
      de: 'Viele Gespräche enthalten Geschichten über die früheren Chabad-Rebbes',
    },
  },
  {
    id: 'c-likutei-dibburim',
    shelf: 4,
    he: 'ליקוטי דיבורים',
    t: { ru: 'Ликутей дибурим', en: 'Likkutei Dibburim', de: 'Likkutej Dibburim' },
    mean: { ru: '«Собрание речей»', en: '"Collected Talks"', de: '„Gesammelte Reden"' },
    ak: 'rayatz',
    at: 'teaching',
    af: {
      ru: 'Беседы и рассказы Раяца (1880–1950); к печати их готовили ученики',
      en: 'Talks and stories of the Rayatz (1880–1950); prepared for print by his disciples',
      de: 'Gespräche und Geschichten des Rajaz (1880–1950); von seinen Schülern für den Druck vorbereitet',
    },
    d: ['range', 1930, 1939],
    dn: {
      ru: 'В основном 1930-е годы; многотомные издания — позднее',
      en: 'Mostly the 1930s; the multi-volume editions came later',
      de: 'Vor allem die 1930er-Jahre; die vielbändigen Ausgaben kamen später',
    },
    pl: { ru: 'Латвия, Польша, США', en: 'Latvia, Poland, the USA', de: 'Lettland, Polen, USA' },
    s: {
      ru: 'Беседы, рассказы и воспоминания: жизнь хасидов прежних поколений, история Хабада, преданность Ребе',
      en: 'Talks, stories and memories: the life of Chassidim of earlier generations, the history of Chabad, devotion to the Rebbe',
      de: 'Gespräche, Geschichten und Erinnerungen: das Leben früherer Chassidim, die Geschichte von Chabad, Hingabe an den Rebbe',
    },
    m: { ru: 'Источник по истории и духовному наследию Хабада', en: 'A source for the history and spiritual heritage of Chabad', de: 'Eine Quelle zur Geschichte und zum geistigen Erbe von Chabad' },
    f: {
      ru: 'Здесь много историй о хасидах и Ребе прежних поколений',
      en: 'It holds many stories about the Chassidim and Rebbes of earlier generations',
      de: 'Es enthält viele Geschichten über Chassidim und Rebbes früherer Generationen',
    },
  },
  {
    id: 'c-hayom-yom',
    shelf: 4,
    kid: true,
    he: 'היום יום',
    t: { ru: 'ґа-Йом йом', en: 'Hayom Yom', de: 'Hajom Jom' },
    mean: { ru: '«День за днём»', en: '"Day by Day"', de: '„Tag für Tag"' },
    ak: 'rebbe',
    at: 'compiler',
    af: {
      ru: 'Составил Любавичский Ребе (1902–1994) — по поручению своего тестя, Раяца',
      en: 'Compiled by the Lubavitcher Rebbe (1902–1994) — at the request of his father-in-law, the Rayatz',
      de: 'Zusammengestellt vom Lubawitscher Rebbe (1902–1994) — im Auftrag seines Schwiegervaters, des Rajaz',
    },
    d: ['exact', 1943, 1943],
    dn: { ru: 'Подготовлена в 1942–1943; первое издание — 1943 (5703)', en: 'Prepared in 1942–1943; first printed in 1943 (5703)', de: 'Vorbereitet 1942–1943; erstmals gedruckt 1943 (5703)' },
    pl: NY,
    s: {
      ru: 'Календарь на каждый день года: короткое наставление, рассказ или хасидский обычай',
      en: 'A calendar for every day of the year: a short teaching, story or Chassidic custom',
      de: 'Ein Kalender für jeden Tag des Jahres: eine kurze Lehre, Geschichte oder ein chassidischer Brauch',
    },
    m: { ru: 'Одна из самых известных книг Хабада для учёбы каждый день', en: 'One of the best-known Chabad books for daily study', de: 'Eines der bekanntesten Chabad-Bücher für das tägliche Lernen' },
    f: {
      ru: 'Первая книга, которую составил седьмой Ребе',
      en: 'The first book compiled by the seventh Rebbe',
      de: 'Das erste Buch, das der siebte Rebbe zusammenstellte',
    },
  },
  {
    id: 'c-torat-menachem',
    shelf: 4,
    kid: true,
    he: 'תורת מנחם',
    t: { ru: 'Торат Менахем', en: 'Torat Menachem', de: 'Torat Menachem' },
    mean: { ru: '«Тора Менахема»', en: '"The Torah of Menachem"', de: '„Die Tora Menachems"' },
    ak: 'rebbe',
    d: ['range', 1950, 1992],
    dn: {
      ru: 'Выступления 1950–1992; многотомная серия — с конца XX века',
      en: 'Addresses of 1950–1992; a multi-volume series since the late 20th century',
      de: 'Ansprachen von 1950–1992; eine vielbändige Reihe seit dem späten 20. Jahrhundert',
    },
    pl: NY,
    s: {
      ru: 'Записи фарбренгенов, бесед и маамарим по порядку: недельные главы, праздники, события еврейской жизни',
      en: 'Transcripts of farbrengens, talks and maamarim in order: weekly portions, festivals, events of Jewish life',
      de: 'Mitschriften von Farbrengen, Gesprächen und Maamarim der Reihe nach: Wochenabschnitte, Feiertage, Ereignisse des jüdischen Lebens',
    },
    m: { ru: 'Выступления Ребе — в полном контексте', en: "The Rebbe's addresses in their full context", de: 'Die Ansprachen des Rebbe im vollen Zusammenhang' },
    f: {
      ru: 'Охватывает больше выступлений, чем отредактированные беседы',
      en: 'It covers more addresses than the edited talks do',
      de: 'Es umfasst mehr Ansprachen als die bearbeiteten Gespräche',
    },
  },
  {
    id: 'c-igrot-kodesh',
    shelf: 4,
    kid: true,
    he: 'אגרות קודש',
    t: { ru: 'Игрот кодеш (Любавичский Ребе)', en: 'Igrot Kodesh (the Lubavitcher Rebbe)', de: 'Igrot Kodesch (der Lubawitscher Rebbe)' },
    mean: { ru: '«Святые письма»', en: '"Holy Letters"', de: '„Heilige Briefe"' },
    ak: 'rebbe',
    d: ['range', 1950, 1994],
    dn: { ru: 'Письма 1950–1994; многотомная серия', en: 'Letters of 1950–1994; a multi-volume series', de: 'Briefe von 1950–1994; eine vielbändige Reihe' },
    pl: { ru: 'Нью-Йорк — и всюду, куда шли письма', en: 'New York — and wherever the letters went', de: 'New York — und überall, wohin die Briefe gingen' },
    s: {
      ru: 'Письма людям, семьям, раввинам и общинам: воспитание, семья, учёба, цдака, общественная работа',
      en: 'Letters to individuals, families, rabbis and communities: education, family, study, tzedakah, public work',
      de: 'Briefe an Menschen, Familien, Rabbis und Gemeinden: Erziehung, Familie, Lernen, Zedaka, öffentliche Arbeit',
    },
    m: { ru: 'Подход Ребе к практическим вопросам жизни', en: "The Rebbe's approach to practical questions of life", de: 'Der Zugang des Rebbe zu praktischen Lebensfragen' },
    f: {
      ru: 'Письма написаны людям разных возрастов, профессий и судеб',
      en: 'The letters were written to people of every age, profession and situation',
      de: 'Die Briefe gingen an Menschen jeden Alters, Berufs und Schicksals',
    },
  },
  {
    id: 'c-melukat',
    shelf: 4,
    he: 'ספר המאמרים מלוקט',
    t: { ru: 'Сефер ґа-маамарим мелукат', en: 'Sefer HaMaamarim Melukat', de: 'Sefer Hamaamarim Melukat' },
    mean: { ru: '«Собранная книга маамарим»', en: '"The Collected Book of Maamarim"', de: '„Das gesammelte Buch der Maamarim"' },
    ak: 'rebbe',
    d: ['range', 1950, 1992],
    dn: {
      ru: 'Маамарим разных лет; многотомная серия',
      en: 'Maamarim of different years; a multi-volume series',
      de: 'Maamarim aus verschiedenen Jahren; eine vielbändige Reihe',
    },
    pl: NY,
    s: {
      ru: 'Избранные маамарим седьмого Ребе, которые он сам подготовил и отредактировал: душа, единство Всевышнего, Геула',
      en: 'Selected maamarim of the seventh Rebbe, prepared and edited by himself: the soul, the unity of G-d, Redemption',
      de: 'Ausgewählte Maamarim des siebten Rebbe, von ihm selbst vorbereitet und bearbeitet: Seele, Einheit G-ttes, Erlösung',
    },
    m: { ru: 'Для углублённого изучения маамарим Ребе', en: "For in-depth study of the Rebbe's maamarim", de: 'Für das vertiefte Lernen der Maamarim des Rebbe' },
    f: { ru: '«Мелукат» — «собранный», отобранный для печати', en: '"Melukat" means "collected" — selected for print', de: '„Melukat" heißt „gesammelt" — für den Druck ausgewählt' },
  },
];


export const CHABAD_SHELVES: Shelf[] = [
    { he: 'מקורות ואדמו״ר הזקן', t: { ru: 'Истоки и Алтер Ребе', en: 'The sources and the Alter Rebbe', de: 'Die Quellen und der Alter Rebbe' }, color: 'tchelet', section: { ru: 'Библиотека Хабада', en: 'The Chabad Library', de: 'Die Chabad-Bibliothek' } },
    { he: 'אדמו״ר האמצעי', t: { ru: 'Мителер Ребе', en: 'The Mitteler Rebbe', de: 'Der Mitteler Rebbe' }, color: 'gold' },
    { he: 'הצמח צדק', t: { ru: 'Цемах Цедек', en: 'The Tzemach Tzedek', de: 'Der Zemach Zedek' }, color: 'green' },
    { he: 'מהר״ש ורש״ב', t: { ru: 'Маґараш и Рашаб', en: 'The Maharash and the Rashab', de: 'Der Maharasch und der Raschab' }, color: 'plum' },
    { he: 'הריי״צ והרבי', t: { ru: 'Раяц и Ребе', en: 'The Rayatz and the Rebbe', de: 'Der Rajaz und der Rebbe' }, color: 'red' },
];

export const CHABAD_BOOKS: LibBook[] = ROWS.map(book);
