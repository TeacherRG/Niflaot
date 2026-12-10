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
const elkanah = T('elkanah', 'אֶלְקָנָה', 'Элькана', 'Elkanah', 'Elkana');
const chanah = T('chanah', 'חַנָּה', 'Хана', 'Chanah', 'Chana');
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
    t: { ru: 'праздник → его месяц', en: 'festival → its month', de: 'Fest → sein Monat' },
    pairs: [
      [T('pesach', 'פֶּסַח', 'Песах', 'Pesach', 'Pessach'), T('nisan', 'נִיסָן', 'Нисан', 'Nissan', 'Nissan')],
      [T('shavuot', 'שָׁבוּעוֹת', 'Шавуот', 'Shavuot', 'Schawuot'), T('sivan', 'סִיוָן', 'Сиван', 'Sivan', 'Siwan')],
      [T('sukkot', 'סֻכּוֹת', 'Суккот', 'Sukkot', 'Sukkot'), T('tishrei', 'תִּשְׁרֵי', 'Тишрей', 'Tishrei', 'Tischri')],
      [T('chanukah', 'חֲנֻכָּה', 'Ханука', 'Chanukah', 'Chanukka'), T('kislev', 'כִּסְלֵו', 'Кислев', 'Kislev', 'Kislew')],
      [T('purim', 'פּוּרִים', 'Пурим', 'Purim', 'Purim'), T('adar', 'אֲדָר', 'Адар', 'Adar', 'Adar')],
      [T('tubishvat', 'ט״וּ בִּשְׁבָט', 'Ту би-Шват', 'Tu BiShvat', 'Tu biSchwat'), T('shvat', 'שְׁבָט', 'Шват', 'Shvat', 'Schwat')],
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
      [T('day1', 'יוֹם רִאשׁוֹן', 'день 1', 'day 1', 'Tag 1'), T('light', 'אוֹר', 'свет', 'light', 'Licht')],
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
      [T('mitzvot', 'מִצְווֹת', 'заповеди Торы', 'mitzvot of the Torah', 'Gebote der Tora'), N(613)],
    ],
  },
  {
    id: 'symbol',
    from: 3,
    t: { ru: 'праздник → его заповедь или знак', en: 'festival → its mitzvah or sign', de: 'Fest → sein Gebot oder Zeichen' },
    pairs: [
      [T('pesach', 'פֶּסַח', 'Песах', 'Pesach', 'Pessach'), T('matzah', 'מַצָּה', 'маца', 'matzah', 'Mazza')],
      [T('sukkot', 'סֻכּוֹת', 'Суккот', 'Sukkot', 'Sukkot'), T('sukkah', 'סֻכָּה', 'сукка', 'the sukkah', 'die Sukka')],
      [T('chanukah', 'חֲנֻכָּה', 'Ханука', 'Chanukah', 'Chanukka'), T('menorah', 'חֲנֻכִּיָּה', 'ханукия', 'the menorah', 'der Chanukkaleuchter')],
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
      [T('yericho', 'יְרִיחוֹ', 'Йерихо', 'Jericho', 'Jericho'), T('walls', 'נָפְלוּ הַחוֹמוֹת', 'пали стены', 'the walls fell', 'die Mauern fielen')],
      [T('yamsuf', 'יַם סוּף', 'Ям Суф', 'the Sea of Reeds', 'das Schilfmeer'), T('split', 'קְרִיעַת הַיָּם', 'расступилось море', 'the sea split', 'das Meer teilte sich')],
      [T('moriah', 'הַר הַמּוֹרִיָּה', 'гора Мория', 'Mount Moriah', 'der Berg Morija'), T('akedah', 'עֲקֵדַת יִצְחָק', 'Акедат Ицхак', 'the binding of Yitzchak', 'die Bindung Jizchaks')],
      [T('betel', 'בֵּית אֵל', 'Бейт-Эль', 'Beit El', 'Beit El'), T('ladder', 'חֲלוֹם הַסֻּלָּם', 'сон о лестнице', 'the dream of the ladder', 'der Traum von der Leiter')],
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
      [yaakov, rachel],
      [moshe, tzipporah],
      [elkanah, chanah],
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
