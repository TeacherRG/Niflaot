/**
 * «Аналогии» курса «Хохма плиа» (src/core/chochma.ts): «A относится к B, как C — к ?». Связи — из Торы, Танаха и календаря;
 * у каждой связи — пары и подпись; ответ в паре один (в обе стороны: «месяц → праздник» тоже однозначно).
 * Термин — его имя на ru / en / de и на иврите (`he`; у числа — само число).
 */
export interface Term {
  id: string;
  he: string;
  ru: string;
  en: string;
  de: string;
}

export interface Relation {
  id: string;
  /** с какого уровня связь входит в задания (1 — с самого начала) */
  from: number;
  /** подпись связи: «праздник → месяц» */
  t: { ru: string; en: string; de: string };
  pairs: [Term, Term][];
}

const T = (id: string, he: string, ru: string, en: string, de: string): Term => ({ id, he, ru, en, de });
const N = (n: number): Term => T(`n${n}`, String(n), String(n), String(n), String(n));
const L = (he: string): Term => T(`l-${he}`, he, he, he, he);

// люди
const avraham = T('avraham', 'אַבְרָהָם', 'Авраґам', 'Avraham', 'Awraham');
const yitzchak = T('yitzchak', 'יִצְחָק', 'Ицхак', 'Yitzchak', 'Jizchak');
const yaakov = T('yaakov', 'יַעֲקֹב', 'Яаков', 'Yaakov', 'Jaakow');
const yosef = T('yosef', 'יוֹסֵף', 'Йосеф', 'Yosef', 'Josef');
const amram = T('amram', 'עַמְרָם', 'Амрам', 'Amram', 'Amram');
const moshe = T('moshe', 'מֹשֶׁה', 'Моше', 'Moshe', 'Mosche');
const yishai = T('yishai', 'יִשַׁי', 'Ишай', 'Yishai', 'Jischai');
const david = T('david', 'דָּוִד', 'Давид', 'David', 'David');
const shlomo = T('shlomo', 'שְׁלֹמֹה', 'Шломо', 'Shlomo', 'Schlomo');
const sarah = T('sarah', 'שָׂרָה', 'Сара', 'Sarah', 'Sara');
const rivkah = T('rivkah', 'רִבְקָה', 'Ривка', 'Rivkah', 'Riwka');
const rachel = T('rachel', 'רָחֵל', 'Рахель', 'Rachel', 'Rachel');
const tzipporah = T('tzipporah', 'צִפֹּרָה', 'Ципора', 'Tzipporah', 'Zippora');
const boaz = T('boaz', 'בֹּעַז', 'Боаз', 'Boaz', 'Boas');
const ruth = T('ruth', 'רוּת', 'Рут', 'Ruth', 'Rut');
const adam = T('adam', 'אָדָם', 'Адам', 'Adam', 'Adam');
const chavah = T('chavah', 'חַוָּה', 'Хава', 'Chavah', 'Chawa');
const yehoshua = T('yehoshua', 'יְהוֹשֻׁעַ', 'Йеґошуа', 'Yehoshua', 'Jehoschua');
const eliyahu = T('eliyahu', 'אֵלִיָּהוּ', 'Элияґу', 'Eliyahu', 'Elijahu');
const elisha = T('elisha', 'אֱלִישָׁע', 'Элиша', 'Elisha', 'Elischa');
const eli = T('eli', 'עֵלִי', 'Эли', 'Eli', 'Eli');
const shmuel = T('shmuel', 'שְׁמוּאֵל', 'Шмуэль', 'Shmuel', 'Schmuel');
const yirmeyahu = T('yirmeyahu', 'יִרְמְיָהוּ', 'Ирмеяґу', 'Yirmeyahu', 'Jirmejahu');
const baruch = T('baruch', 'בָּרוּךְ בֶּן נֵרִיָּה', 'Барух бен Нерия', 'Baruch ben Neriyah', 'Baruch ben Nerija');

export const RELATIONS: Relation[] = [
  {
    id: 'month',
    from: 1,
    t: { ru: 'особый день → его месяц', en: 'special day → its month', de: 'besonderer Tag → sein Monat' },
    pairs: [
      [T('pesach', 'פֶּסַח', 'Песах', 'Pesach', 'Pessach'), T('nisan', 'נִיסָן', 'Нисан', 'Nissan', 'Nissan')],
      [T('shavuot', 'שָׁבוּעוֹת', 'Шавуот', 'Shavuot', 'Schawuot'), T('sivan', 'סִיוָן', 'Сиван', 'Sivan', 'Siwan')],
      [T('sukkot', 'סֻכּוֹת', 'Суккот', 'Sukkot', 'Sukkot'), T('tishrei', 'תִּשְׁרֵי', 'Тишрей', 'Tishrei', 'Tischri')],
      [T('chanukah', 'חֲנֻכָּה', 'Ханука', 'Chanukah', 'Chanukka'), T('kislev', 'כִּסְלֵו', 'Кислев', 'Kislev', 'Kislew')],
      [T('purim', 'פּוּרִים', 'Пурим', 'Purim', 'Purim'), T('adar', 'אֲדָר', 'Адар', 'Adar', 'Adar')],
      [T('tubishvat', 'ט״ו בִּשְׁבָט', 'Ту би-Шват', 'Tu BiShvat', 'Tu biSchwat'), T('shvat', 'שְׁבָט', 'Шват', 'Shvat', 'Schwat')],
      [T('tishabeav', 'תִּשְׁעָה בְּאָב', 'Тиша бе-Ав', 'Tishah BeAv', 'Tischa beAw'), T('av', 'אָב', 'Ав', 'Av', 'Aw')],
    ],
  },
  {
    id: 'value',
    from: 1,
    t: { ru: 'буква → её гематрия', en: 'letter → its gematria', de: 'Buchstabe → seine Gematria' },
    pairs: [
      [L('א'), N(1)],
      [L('ב'), N(2)],
      [L('ה'), N(5)],
      [L('י'), N(10)],
      [L('כ'), N(20)],
      [L('ל'), N(30)],
      [L('מ'), N(40)],
      [L('ק'), N(100)],
      [L('ר'), N(200)],
      [L('ש'), N(300)],
      [L('ת'), N(400)],
    ],
  },
  {
    id: 'creation',
    from: 1,
    t: { ru: 'день творения → что создано', en: 'day of Creation → what was created', de: 'Schöpfungstag → was erschaffen wurde' },
    pairs: [
      [T('day1', 'יוֹם אֶחָד', 'день 1', 'day 1', 'Tag 1'), T('light', 'אוֹר', 'свет', 'light', 'Licht')],
      [T('day2', 'יוֹם שֵׁנִי', 'день 2', 'day 2', 'Tag 2'), T('rakia', 'רָקִיעַ', 'небосвод', 'the firmament', 'das Himmelsgewölbe')],
      [T('day3', 'יוֹם שְׁלִישִׁי', 'день 3', 'day 3', 'Tag 3'), T('land', 'יַבָּשָׁה וּצְמָחִים', 'суша и растения', 'dry land and plants', 'Festland und Pflanzen')],
      [T('day4', 'יוֹם רְבִיעִי', 'день 4', 'day 4', 'Tag 4'), T('lights', 'מְאוֹרֹת', 'светила', 'the luminaries', 'die Himmelslichter')],
      [T('day5', 'יוֹם חֲמִישִׁי', 'день 5', 'day 5', 'Tag 5'), T('fish', 'דָּגִים וְעוֹפוֹת', 'рыбы и птицы', 'fish and birds', 'Fische und Vögel')],
      [T('day6', 'יוֹם שִׁשִּׁי', 'день 6', 'day 6', 'Tag 6'), T('man', 'חַיּוֹת וְאָדָם', 'животные и человек', 'animals and man', 'Tiere und der Mensch')],
      [T('day7', 'יוֹם שְׁבִיעִי', 'день 7', 'day 7', 'Tag 7'), T('shabbat', 'שַׁבָּת', 'Шабат — покой', 'Shabbat — rest', 'Schabbat — Ruhe')],
    ],
  },
  {
    id: 'count',
    from: 1,
    t: { ru: 'что → сколько', en: 'what → how many', de: 'was → wie viele' },
    pairs: [
      [T('avot', 'אָבוֹת', 'праотцы', 'the Patriarchs', 'die Erzväter'), N(3)],
      [T('imahot', 'אִמָּהוֹת', 'праматери', 'the Matriarchs', 'die Erzmütter'), N(4)],
      [T('chumash', 'חֻמְשֵׁי תּוֹרָה', 'книги Торы', 'books of the Torah', 'Bücher der Tora'), N(5)],
      [T('chanukahdays', 'יְמֵי חֲנֻכָּה', 'дни Хануки', 'days of Chanukah', 'Tage von Chanukka'), N(8)],
      [T('makot', 'מַכּוֹת מִצְרַיִם', 'казни египетские', 'plagues of Egypt', 'Plagen Ägyptens'), N(10)],
      [T('shvatim', 'שִׁבְטֵי יִשְׂרָאֵל', 'колена Израиля', 'tribes of Israel', 'Stämme Israels'), N(12)],
      [T('mitzvot', 'תַּרְיַ״ג מִצְוֹת', 'заповеди Торы', 'mitzvot of the Torah', 'Gebote der Tora'), N(613)],
    ],
  },
  {
    id: 'symbol',
    from: 3,
    t: { ru: 'праздник → его заповедь, знак или событие', en: 'festival → its mitzvah, sign or event', de: 'Fest → sein Gebot, Zeichen oder Ereignis' },
    pairs: [
      [T('pesach', 'פֶּסַח', 'Песах', 'Pesach', 'Pessach'), T('matzah', 'מַצָּה', 'маца', 'matzah', 'Mazza')],
      [T('sukkot', 'סֻכּוֹת', 'Суккот', 'Sukkot', 'Sukkot'), T('sukkah', 'סֻכָּה', 'сукка', 'the sukkah', 'die Sukka')],
      [T('chanukah', 'חֲנֻכָּה', 'Ханука', 'Chanukah', 'Chanukka'), T('menorah', 'חֲנֻכִּיָּה', 'ханукия', 'the Chanukah menorah', 'der Chanukkaleuchter')],
      [T('purim', 'פּוּרִים', 'Пурим', 'Purim', 'Purim'), T('megillah', 'מְגִלַּת אֶסְתֵּר', 'Мегилат Эстер', 'the Megillah of Esther', 'die Megilla Esther')],
      [T('roshhashanah', 'רֹאשׁ הַשָּׁנָה', 'Рош ґа-Шана', 'Rosh Hashanah', 'Rosch Haschana'), T('shofar', 'שׁוֹפָר', 'шофар', 'the shofar', 'der Schofar')],
      [T('shavuot', 'שָׁבוּעוֹת', 'Шавуот', 'Shavuot', 'Schawuot'), T('matantorah', 'מַתַּן תּוֹרָה', 'дарование Торы', 'the giving of the Torah', 'die Gabe der Tora')],
    ],
  },
  {
    id: 'opposite',
    from: 3,
    t: { ru: 'противоположности', en: 'opposites', de: 'Gegensätze' },
    pairs: [
      [T('or', 'אוֹר', 'свет', 'light', 'Licht'), T('choshech', 'חֹשֶׁךְ', 'тьма', 'darkness', 'Finsternis')],
      [T('yom', 'יוֹם', 'день', 'day', 'Tag'), T('laylah', 'לַיְלָה', 'ночь', 'night', 'Nacht')],
      [T('shamayim', 'שָׁמַיִם', 'небо', 'heaven', 'Himmel'), T('aretz', 'אֶרֶץ', 'земля', 'earth', 'Erde')],
      [T('chaim', 'חַיִּים', 'жизнь', 'life', 'Leben'), T('mavet', 'מָוֶת', 'смерть', 'death', 'Tod')],
      [T('brachah', 'בְּרָכָה', 'благословение', 'blessing', 'Segen'), T('klalah', 'קְלָלָה', 'проклятие', 'curse', 'Fluch')],
      [T('tov', 'טוֹב', 'добро', 'good', 'Gutes'), T('ra', 'רָע', 'зло', 'evil', 'Böses')],
    ],
  },
  {
    id: 'place',
    from: 3,
    t: { ru: 'место → что там было', en: 'place → what happened there', de: 'Ort → was dort geschah' },
    pairs: [
      [T('sinai', 'הַר סִינַי', 'гора Синай', 'Mount Sinai', 'der Berg Sinai'), T('matantorah', 'מַתַּן תּוֹרָה', 'дарование Торы', 'the giving of the Torah', 'die Gabe der Tora')],
      [T('yericho', 'יְרִיחוֹ', 'Йерихо', 'Jericho', 'Jericho'), T('walls', 'נָפְלָה הַחוֹמָה', 'пала стена', 'the wall fell', 'die Mauer fiel')],
      [T('yamsuf', 'יַם סוּף', 'Ям Суф', 'the Sea of Reeds', 'Jam Suf'), T('split', 'קְרִיעַת הַיָּם', 'расступилось море', 'the sea split', 'das Meer teilte sich')],
      [T('moriah', 'הַר הַמּוֹרִיָּה', 'гора Мория', 'Mount Moriah', 'der Berg Morija'), T('akedah', 'עֲקֵדַת יִצְחָק', 'Акедат Ицхак', 'the binding of Yitzchak', 'die Bindung Jizchaks')],
      [T('shiloh', 'שִׁילֹה', 'Шило', 'Shiloh', 'Schilo'), T('mishkan', 'הַמִּשְׁכָּן עָמַד', 'стоял Мишкан', 'the Mishkan stood', 'der Mischkan stand')],
      [T('carmel', 'הַר הַכַּרְמֶל', 'гора Кармель', 'Mount Carmel', 'der Berg Karmel'), T('fire', 'אֵשׁ מִן הַשָּׁמַיִם', 'огонь с неба', 'fire from heaven', 'Feuer vom Himmel')],
    ],
  },
  {
    id: 'son',
    from: 5,
    t: { ru: 'отец → сын', en: 'father → son', de: 'Vater → Sohn' },
    pairs: [
      [avraham, yitzchak],
      [yitzchak, yaakov],
      [yaakov, yosef],
      [amram, moshe],
      [yishai, david],
      [david, shlomo],
    ],
  },
  {
    id: 'wife',
    from: 5,
    t: { ru: 'муж → жена', en: 'husband → wife', de: 'Mann → Frau' },
    pairs: [
      [adam, chavah],
      [avraham, sarah],
      [yitzchak, rivkah],
      [moshe, tzipporah],
      [boaz, ruth],
    ],
  },
  {
    id: 'student',
    from: 5,
    t: { ru: 'учитель → ученик', en: 'teacher → disciple', de: 'Lehrer → Schüler' },
    pairs: [
      [moshe, yehoshua],
      [eliyahu, elisha],
      [eli, shmuel],
      [yirmeyahu, baruch],
    ],
  },
];

/**
 * «Найди лишнее» (src/core/chochma.ts): группы, у каждой — что их объединяет. Три слова из одной группы и одно из другой;
 * группы, которые легко спутать (пророки и цари: Давид и Шломо пророчествовали; книги Торы и первые стихи: «Берешит» — первое слово Торы), вместе не ставятся — `avoid`.
 */
export interface Category {
  id: string;
  t: { ru: string; en: string; de: string };
  terms: Term[];
  avoid?: string[];
  /** с какого уровня */
  from: number;
}
const C = (id: string, from: number, t: Category['t'], terms: Term[], avoid?: string[]): Category => ({ id, from, t, terms, avoid });
export const CATEGORIES: Category[] = [
  C('festivals', 1, { ru: 'праздники', en: 'festivals', de: 'Feste' }, [
    T('pesach', 'פֶּסַח', 'Песах', 'Pesach', 'Pessach'),
    T('shavuot', 'שָׁבוּעוֹת', 'Шавуот', 'Shavuot', 'Schawuot'),
    T('sukkot', 'סֻכּוֹת', 'Суккот', 'Sukkot', 'Sukkot'),
    T('chanukah', 'חֲנֻכָּה', 'Ханука', 'Chanukah', 'Chanukka'),
    T('purim', 'פּוּרִים', 'Пурим', 'Purim', 'Purim'),
    T('roshhashanah', 'רֹאשׁ הַשָּׁנָה', 'Рош ґа-Шана', 'Rosh Hashanah', 'Rosch Haschana'),
  ]),
  C('months', 1, { ru: 'месяцы', en: 'months', de: 'Monate' }, [
    T('nisan', 'נִיסָן', 'Нисан', 'Nissan', 'Nissan'),
    T('iyar', 'אִיָּר', 'Ияр', 'Iyar', 'Ijar'),
    T('sivan', 'סִיוָן', 'Сиван', 'Sivan', 'Siwan'),
    T('tammuz', 'תַּמּוּז', 'Тамуз', 'Tammuz', 'Tammus'),
    T('elul', 'אֱלוּל', 'Элуль', 'Elul', 'Elul'),
    T('tishrei', 'תִּשְׁרֵי', 'Тишрей', 'Tishrei', 'Tischri'),
    T('kislev', 'כִּסְלֵו', 'Кислев', 'Kislev', 'Kislew'),
    T('adar', 'אֲדָר', 'Адар', 'Adar', 'Adar'),
  ]),
  C('avot', 1, { ru: 'праотцы', en: 'the Patriarchs', de: 'die Erzväter' }, [avraham, yitzchak, yaakov], ['prophets']),
  C('imahot', 1, { ru: 'праматери', en: 'the Matriarchs', de: 'die Erzmütter' }, [sarah, rivkah, rachel, T('leah', 'לֵאָה', 'Лея', 'Leah', 'Lea')], ['prophets']),
  C('chumash', 3, { ru: 'книги Торы', en: 'books of the Torah', de: 'Bücher der Tora' }, [
    T('bereshit', 'בְּרֵאשִׁית', 'Берешит', 'Bereshit', 'Bereschit'),
    T('shemot', 'שְׁמוֹת', 'Шмот', 'Shemot', 'Schemot'),
    T('vayikra', 'וַיִּקְרָא', 'Ваикра', 'Vayikra', 'Wajikra'),
    T('bamidbar', 'בְּמִדְבַּר', 'Бемидбар', 'Bamidbar', 'Bamidbar'),
    T('devarim', 'דְּבָרִים', 'Дварим', 'Devarim', 'Dewarim'),
  ], ['bereshit']),
  C('sons', 3, { ru: 'сыновья Яакова — колена', en: 'sons of Yaakov — the tribes', de: 'Söhne Jaakows — die Stämme' }, [
    T('reuven', 'רְאוּבֵן', 'Реувен', 'Reuven', 'Reuwen'),
    T('shimon', 'שִׁמְעוֹן', 'Шимон', 'Shimon', 'Schimon'),
    T('levi', 'לֵוִי', 'Леви', 'Levi', 'Levi'),
    T('yehudah', 'יְהוּדָה', 'Йеґуда', 'Yehudah', 'Jehuda'),
    T('yissachar', 'יִשָּׂשכָר', 'Иссахар', 'Yissachar', 'Jissachar'),
    T('zevulun', 'זְבוּלֻן', 'Звулун', 'Zevulun', 'Sewulun'),
    T('dan', 'דָּן', 'Дан', 'Dan', 'Dan'),
    T('naftali', 'נַפְתָּלִי', 'Нафтали', 'Naftali', 'Naftali'),
    T('binyamin', 'בִּנְיָמִין', 'Биньямин', 'Binyamin', 'Binjamin'),
  ]),
  C('prophets', 5, { ru: 'пророки', en: 'prophets', de: 'Propheten' }, [
    eliyahu,
    elisha,
    yirmeyahu,
    T('yeshayahu', 'יְשַׁעְיָהוּ', 'Йешаяґу', 'Yeshayahu', 'Jeschajahu'),
    T('yechezkel', 'יְחֶזְקֵאל', 'Йехезкель', 'Yechezkel', 'Jecheskel'),
    T('yonah', 'יוֹנָה', 'Йона', 'Yonah', 'Jona'),
  ], ['kings', 'avot', 'imahot']),
  C('kings', 5, { ru: 'цари', en: 'kings', de: 'Könige' }, [
    T('shaul', 'שָׁאוּל', 'Шауль', 'Shaul', 'Schaul'),
    david,
    shlomo,
    T('chizkiyahu', 'חִזְקִיָּהוּ', 'Хизкияґу', 'Chizkiyahu', 'Chiskijahu'),
    T('yoshiyahu', 'יֹאשִׁיָּהוּ', 'Йошияґу', 'Yoshiyahu', 'Joschijahu'),
  ], ['prophets']),
  C('bereshit', 7, { ru: 'названо в первых трёх стихах Торы', en: 'named in the first three verses of the Torah', de: 'in den ersten drei Versen der Tora genannt' }, [
    T('or', 'אוֹר', 'свет', 'light', 'Licht'),
    T('shamayim', 'שָׁמַיִם', 'небо', 'heaven', 'Himmel'),
    T('aretz', 'אֶרֶץ', 'земля', 'earth', 'Erde'),
    T('mayim', 'מַיִם', 'вода', 'water', 'Wasser'),
  ], ['chumash']),
  C('mishkan', 7, { ru: 'утварь Мишкана', en: 'vessels of the Mishkan', de: 'Geräte des Mischkan' }, [
    T('aron', 'אֲרוֹן הַבְּרִית', 'Ковчег Завета', 'the Ark of the Covenant', 'die Lade des Bundes'),
    T('menorahm', 'מְנוֹרָה', 'менора', 'the menorah', 'die Menora'),
    T('shulchan', 'שֻׁלְחָן', 'стол', 'the table', 'der Tisch'),
    T('mizbeach', 'מִזְבֵּחַ', 'жертвенник', 'the altar', 'der Altar'),
  ]),
];

/** украинский: интерфейс uk показывает русский контент, но названия курса — свои (ה — «г», без «э»); нет — по-русски */
/** иврит интерфейса: подписи связей и групп (сами слова — на иврите, перевода под ними нет) */
export const HE: Record<string, string> = {
  'rel:month': 'יום מיוחד ← החודש שלו',
  'rel:value': 'אות ← הגימטריה שלה',
  'rel:creation': 'יום בבריאה ← מה נברא בו',
  'rel:count': 'מה ← כמה',
  'rel:symbol': 'חג ← המצווה, הסמל או המאורע שלו',
  'rel:opposite': 'הפכים',
  'rel:place': 'מקום ← מה קרה בו',
  'rel:son': 'אב ← בן',
  'rel:wife': 'איש ← אשתו',
  'rel:student': 'רב ← תלמיד',
  'cat:festivals': 'חגים',
  'cat:months': 'חודשים',
  'cat:avot': 'האבות',
  'cat:imahot': 'האמהות',
  'cat:chumash': 'חומשי התורה',
  'cat:sons': 'בני יעקב — השבטים',
  'cat:prophets': 'נביאים',
  'cat:kings': 'מלכים',
  'cat:bereshit': 'נזכר בשלושת הפסוקים הראשונים של התורה',
  'cat:mishkan': 'כלי המשכן',
};

export const UK: Record<string, string> = {
  cheshvan: 'Хешван', tevet: 'Тевет',
  'rel:month': 'особливий день → його місяць', pesach: 'Песах', nisan: 'Нісан', shavuot: 'Шавуот', sivan: 'Сіван', sukkot: 'Сукот', tishrei: 'Тішрей',
  chanukah: 'Ханука', kislev: 'Кіслев', purim: 'Пурім', adar: 'Адар', tubishvat: 'Ту бі-Шват', shvat: 'Шват', tishabeav: 'Тиша бе-Ав', av: 'Ав',
  'rel:value': 'літера → її гематрія', 'rel:creation': 'день творіння → що створено', day1: 'день 1', light: 'світло', day2: 'день 2',
  rakia: 'небозвід', day3: 'день 3', land: 'суходіл і рослини', day4: 'день 4', lights: 'світила', day5: 'день 5', fish: 'риби й птахи',
  day6: 'день 6', man: 'тварини й людина', day7: 'день 7', shabbat: 'Шабат — спокій', 'rel:count': 'що → скільки', avot: 'праотці',
  imahot: 'праматері', chumash: 'книги Тори', chanukahdays: 'дні Хануки', makot: 'кари єгипетські', shvatim: 'коліна Ізраїлю',
  mitzvot: 'заповіді Тори', 'rel:symbol': 'свято → його заповідь, знак чи подія', matzah: 'маца', sukkah: 'сукка', menorah: 'ханукія',
  megillah: 'Мегілат Естер', roshhashanah: 'Рош га-Шана', shofar: 'шофар', matantorah: 'дарування Тори', 'rel:opposite': 'протилежності',
  or: 'світло', choshech: 'темрява', yom: 'день', laylah: 'ніч', shamayim: 'небо', aretz: 'земля', chaim: 'життя', mavet: 'смерть',
  brachah: 'благословення', klalah: 'прокляття', tov: 'добро', ra: 'зло', 'rel:place': 'місце → що там було', sinai: 'гора Синай',
  yericho: 'Єрихо', walls: 'упала стіна', yamsuf: 'Ям Суф', split: 'розступилося море', moriah: 'гора Морія', akedah: 'Акедат Іцхак',
  shiloh: 'Шило', mishkan: 'стояв Мішкан', carmel: 'гора Кармель', fire: 'вогонь з неба', 'rel:son': 'батько → син', avraham: 'Аврагам',
  yitzchak: 'Іцхак', yaakov: 'Яаков', yosef: 'Йосеф', amram: 'Амрам', moshe: 'Моше', yishai: 'Ішай', david: 'Давид', shlomo: 'Шломо',
  'rel:wife': 'чоловік → дружина', adam: 'Адам', chavah: 'Хава', sarah: 'Сара', rivkah: 'Рівка', tzipporah: 'Ципора', boaz: 'Боаз',
  ruth: 'Рут', 'rel:student': 'учитель → учень', yehoshua: 'Єгошуа', eliyahu: 'Еліягу', elisha: 'Еліша', eli: 'Елі', shmuel: 'Шмуель',
  yirmeyahu: 'Ірмеягу', baruch: 'Барух бен Нерія', 'cat:festivals': 'свята', 'cat:months': 'місяці', iyar: 'Іяр', tammuz: 'Тамуз',
  elul: 'Елуль', 'cat:avot': 'праотці', 'cat:imahot': 'праматері', rachel: 'Рахель', leah: 'Лея', 'cat:chumash': 'книги Тори',
  bereshit: 'Берешит', shemot: 'Шмот', vayikra: 'Ваікра', bamidbar: 'Бемідбар', devarim: 'Дварим', 'cat:sons': 'сини Яакова — коліна',
  reuven: 'Реувен', shimon: 'Шимон', levi: 'Леві', yehudah: 'Єгуда', yissachar: 'Іссахар', zevulun: 'Звулун', dan: 'Дан',
  naftali: 'Нафталі', binyamin: 'Біньямін', 'cat:prophets': 'пророки', yeshayahu: 'Єшаягу', yechezkel: 'Єхезкель', yonah: 'Йона',
  'cat:kings': 'царі', shaul: 'Шауль', chizkiyahu: 'Хізкіягу', yoshiyahu: 'Йошіягу', 'cat:bereshit': 'назване в перших трьох віршах Тори',
  mayim: 'вода', 'cat:mishkan': 'начиння Мішкану', aron: 'Ковчег Заповіту', menorahm: 'менора', shulchan: 'стіл', mizbeach: 'жертовник',
};
