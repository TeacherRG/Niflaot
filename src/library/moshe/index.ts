import { LANGS, type L3, type LibBook, type Library } from '../../core/library';
import { PART_1_2 } from './p1';
import { PART_3_4 } from './p2';
import { PART_5 } from './p3';
import type { Src } from './types';

/**
 * «От Моше до Моше» (`#/moshe`) — курс о мудрецах, передавших Тору: 52 звена, те же, что в игре «Цепочка» (src/core/chainLists.ts,
 * список `moshe`), в том же порядке. Движок — «Еврейской библиотеки» (src/core/library.ts): «книга» здесь — человек, «автор» — его
 * учитель. Источники — введение Рамбама к «Мишне Тора», Танах, Талмуд, «Послание рава Шриры-гаона», «Седер ґа-дорот». Раввином не проверено.
 */
const L = (ru: string, en: string, de: string, uk: string): L3 => ({ ru, en, de, uk });

const PLACES: Record<string, L3> = {
  desert: L('Египет, Синай и пустыня', 'Egypt, Sinai and the desert', 'Ägypten, Sinai und die Wüste', 'Єгипет, Сінай і пустеля'),
  israel: L('Земля Израиля', 'the Land of Israel', 'das Land Israel', 'Земля Ізраїлю'),
  shiloh: L('Шило', 'Shiloh', 'Schilo', 'Шіло'),
  ramah: L('Рама', 'Ramah', 'Rama', 'Рама'),
  jerusalem: L('Йерушалаим', 'Jerusalem', 'Jeruschalajim', 'Єрушалаїм'),
  'israel-kingdom': L('Израильское царство (север)', 'the kingdom of Israel (the north)', 'das Königreich Israel (Norden)', 'Ізраїльське царство (північ)'),
  tekoa: L('Ткоа в Йеґуде и Бейт-Эль', 'Tekoa in Judah, and Beit El', 'Tekoa in Jehuda und Bet-El', 'Ткоа в Єгуді й Бейт-Ель'),
  yehuda: L('Йеґуда', 'Judah', 'Jehuda', 'Єгуда'),
  elkosh: L('Элькош', 'Elkosh', 'Elkosch', 'Елькош'),
  bavel: L('Вавилон', 'Babylon', 'Bawel', 'Вавилон'),
  socho: L('Сохо в Йеґуде', 'Socho in Judah', 'Socho in Jehuda', 'Сохо в Єгуді'),
  yavne: L('Явне', 'Yavneh', 'Jawne', 'Явне'),
  usha: L('Уша, Галиль', 'Usha, the Galilee', 'Uscha, Galil', 'Уша, Ґаліль'),
  galil: L('Бейт-Шеарим и Ципори, Галиль', 'Beit She’arim and Tzippori, the Galilee', 'Bet-Schearim und Zippori, Galil', 'Бейт-Шеарім і Ціпорі, Ґаліль'),
  'israel-bavel': L('Тверия; Сура и Негардея в Вавилоне', 'Tiberias; Sura and Nehardea in Babylon', 'Twerja; Sura und Nehardea in Bawel', 'Тверія; Сура й Негардея у Вавилоні'),
  sura: L('Сура, Вавилон', 'Sura, Babylon', 'Sura, Bawel', 'Сура, Вавилон'),
  pumbedita: L('Пумбедита, Вавилон', 'Pumbedita, Babylon', 'Pumbedita, Bawel', 'Пумбедіта, Вавилон'),
  mechoza: L('Мехоза, Вавилон', 'Mechoza, Babylon', 'Mechosa, Bawel', 'Мехоза, Вавилон'),
  'sura-pumbedita': L('Сура и Пумбедита, потом Багдад', 'Sura and Pumbedita, later Baghdad', 'Sura und Pumbedita, später Bagdad', 'Сура й Пумбедіта, потім Багдад'),
  'egypt-sura': L('Файюм в Египте, потом Сура', 'Fayyum in Egypt, later Sura', 'Fajum in Ägypten, später Sura', 'Фаюм у Єгипті, потім Сура'),
  kairouan: L('Кайруан, Северная Африка', 'Kairouan, North Africa', 'Kairouan, Nordafrika', 'Кайруан, Північна Африка'),
  'fez-lucena': L('Фес в Марокко, потом Лусена в Испании', 'Fez in Morocco, later Lucena in Spain', 'Fes in Marokko, später Lucena in Spanien', 'Фес у Марокко, потім Лусена в Іспанії'),
  lucena: L('Лусена, Испания', 'Lucena, Spain', 'Lucena, Spanien', 'Лусена, Іспанія'),
  'cordoba-fez': L('Кордова, потом Фес', 'Cordoba, later Fez', 'Córdoba, später Fes', 'Кордова, потім Фес'),
  'cordoba-fustat': L('Кордова, Фес, Фустат в Египте', 'Cordoba, Fez, Fustat in Egypt', 'Córdoba, Fes, Fustat in Ägypten', 'Кордова, Фес, Фустат в Єгипті'),
};

const SRC: Src[] = [...PART_1_2, ...PART_3_4, ...PART_5];
const byId = new Map(SRC.map((s) => [s.id, s]));
/** id в общем хранилище курсов-библиотек — с приставкой */
const mid = (id: string) => `m-${id}`;
const field = (s: Src, i: number): L3 => Object.fromEntries(LANGS.map((l) => [l, s[l][i]])) as L3;
const EMPTY = L('', '', '', '');

function person(s: Src, i: number): LibBook {
  const teacher = s.by ? byId.get(s.by) : undefined;
  if (s.by && !teacher) throw new Error(`moshe: ${s.id} ← ${s.by}`);
  const own = s.a ?? (s.noA && s.noA !== true ? { ...s.noA, ak: `${s.id}-none` } : undefined);
  return {
    id: mid(s.id),
    shelf: s.sh,
    kid: s.kid,
    he: s.he,
    t: field(s, 0),
    mean: EMPTY,
    ak: teacher ? mid(teacher.id) : own!.ak,
    a: teacher ? field(teacher, 0) : L(own!.ru, own!.en, own!.de, own!.uk),
    af: field(s, 3),
    ah: teacher?.he ?? '',
    at: 'author',
    d: { k: s.d[0], from: s.d[1], to: s.d[2] },
    dn: field(s, 5),
    pl: PLACES[s.pl],
    era: s.era,
    s: field(s, 1),
    m: EMPTY,
    f: field(s, 4),
    href: s.href,
    seq: i + 1,
    bio: field(s, 2),
    noA: !!s.noA,
    also: s.also?.map((x) => (byId.has(x) ? mid(x) : x)),
  };
}

export const MOSHE: Library = {
  id: 'moshe',
  people: true,
  he: 'מִמֹּשֶׁה עַד מֹשֶׁה',
  title: L('От Моше до Моше', 'From Moshe to Moshe', 'Von Mosche bis Mosche', 'Від Моше до Моше'),
  // те же пять частей, что в игре «Цепочка» (`#/chain/moshe/1…5`)
  shelves: [
    { he: 'מִסִּינַי עַד הַנְּבִיאִים', t: L('От Синая до пророков', 'From Sinai to the prophets', 'Vom Sinai bis zu den Propheten', 'Від Сінаю до пророків'), color: 'tchelet' },
    { he: 'הַנְּבִיאִים', t: L('Пророки — до Эзры', 'The prophets — to Ezra', 'Die Propheten — bis Esra', 'Пророки — до Езри'), color: 'gold' },
    { he: 'הַזּוּגוֹת', t: L('Второй Храм: пары мудрецов', 'The Second Temple: the pairs of sages', 'Der Zweite Tempel: die Paare der Weisen', 'Другий Храм: пари мудреців'), color: 'green' },
    { he: 'תַּנָּאִים וַאֲמוֹרָאִים', t: L('Дом Ґилеля, Мишна и Талмуд', 'The house of Hillel, the Mishnah and the Talmud', 'Das Haus Hillels, Mischna und Talmud', 'Дім Гілеля, Мішна й Талмуд'), color: 'plum' },
    { he: 'גְּאוֹנִים וְרִאשׁוֹנִים', t: L('От рав Аши до Рамбама', 'From Rav Ashi to the Rambam', 'Von Raw Aschi bis zum Rambam', 'Від рав Аші до Рамбама'), color: 'red' },
  ],
  books: SRC.map(person),
};
