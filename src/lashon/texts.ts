/**
 * «Святой язык» → «Тексты сидура» (владелец, 01.12.2026: курс «стих → корень → форма»; «сосредоточиться на сидуре — не случайно
 * мудрецы ставят алеф-бет в начале сидура, а не Торы; в нём и так большая часть — Танах»). Порядок — утренняя молитва для учёбы:
 * Модэ ани → формула благословения → утренние благословения → благословения Торы → Шма (дальше — Амида, Ашрей, Алейну: ≈ 530 слов,
 * 70 % текста Танаха). Здесь — то, что пишется руками: название, темы грамматики юнита (ключи «Форм»: `pf:` приставка, `sf:` окончание,
 * `vb:` глагол, `nm:` имя), перевод проекта каждой строки (Г-сподь, Б-г, the L-rd, G-d, der Ewige, G-tt) и перевод слов, которых нет
 * в словаре. Иврит и разбор — public/lashon/texts.json (scripts/lashon-texts.py).
 */
type L = { ru: string; en: string; de: string };

export interface TextInfo {
  id: string;
  title: L;
  /** что это за текст */
  src: L;
  /** темы грамматики юнита — по порядку */
  grammar: string[];
  /** перевод строки: ключ — id строки в разметке (`shachar-4`, `veahavta-2`) */
  tr: Record<string, L>;
  /** где строка в Танахе (Шма) — для подписи */
  place?: Record<string, L>;
}

/** «Благословен Ты, Г-сподь, Б-г наш, Царь вселенной, …» — начало каждого благословения */
const F: L = { ru: 'Благословен Ты, Г-сподь, Б-г наш, Царь вселенной, ', en: 'Blessed are You, L-rd our G-d, King of the universe, ', de: 'Gepriesen bist Du, Ewiger, unser G-tt, König der Welt, ' };
const bless = (ru: string, en: string, de: string): L => ({ ru: F.ru + ru, en: F.en + en, de: F.de + de });

export const TEXTS: TextInfo[] = [
  {
    id: 'modeh',
    title: { ru: 'Модэ ани', en: 'Modeh Ani', de: 'Mode Ani' },
    src: { ru: 'первые слова утра', en: 'the first words of the morning', de: 'die ersten Worte des Morgens' },
    grammar: ['sf:1cs', 'sf:2ms', 'pf:l'],
    tr: {
      modeh: {
        ru: 'Благодарю Тебя, Царь живой и вечный, за то, что Ты по милосердию вернул мне мою душу, — велика Твоя верность.',
        en: 'I thank You, living and eternal King, for You have mercifully returned my soul within me — great is Your faithfulness.',
        de: 'Ich danke Dir, lebendiger und ewiger König, dass Du mir meine Seele in Erbarmen zurückgegeben hast — groß ist Deine Treue.',
      },
    },
  },
  {
    id: 'netilat',
    title: { ru: 'Благословение', en: 'A blessing', de: 'Ein Segensspruch' },
    src: { ru: 'формула благословения · омовение рук', en: 'the words of a blessing · washing the hands', de: 'die Worte eines Segens · Händewaschen' },
    grammar: ['sf:1cp', 'pf:d', 'nm:nc'],
    tr: {
      netilat: bless(
        'Который освятил нас Своими заповедями и повелел нам омовение рук.',
        'who has sanctified us with His commandments and commanded us concerning the washing of the hands.',
        'der uns durch Seine Gebote geheiligt und uns das Händewaschen geboten hat.',
      ),
    },
  },
  {
    id: 'shachar-1',
    title: { ru: 'Утренние благословения · 1', en: 'Morning blessings · 1', de: 'Morgensegen · 1' },
    src: { ru: 'что Всевышний делает каждое утро', en: 'what G-d does every morning', de: 'was G-tt jeden Morgen tut' },
    grammar: ['vb:pt', 'nm:npm'],
    tr: {
      'shachar-3': bless('дающий петуху разум различать между днём и ночью.', 'who gives the rooster understanding to distinguish between day and night.', 'der dem Hahn Verstand gibt, zwischen Tag und Nacht zu unterscheiden.'),
      'shachar-4': bless('открывающий глаза слепым.', 'who opens the eyes of the blind.', 'der die Augen der Blinden öffnet.'),
      'shachar-5': bless('освобождающий узников.', 'who releases the bound.', 'der die Gefesselten befreit.'),
      'shachar-6': bless('выпрямляющий согбенных.', 'who straightens the bent.', 'der die Gebeugten aufrichtet.'),
      'shachar-7': bless('одевающий нагих.', 'who clothes the naked.', 'der die Nackten kleidet.'),
      'shachar-8': bless('дающий усталому силу.', 'who gives strength to the weary.', 'der dem Müden Kraft gibt.'),
      'shachar-9': bless('простирающий землю над водами.', 'who spreads the earth above the waters.', 'der die Erde über den Wassern ausbreitet.'),
      'shachar-10': bless('направляющий шаги человека.', 'who directs the steps of man.', 'der die Schritte des Menschen lenkt.'),
    },
  },
  {
    id: 'shachar-2',
    title: { ru: 'Утренние благословения · 2', en: 'Morning blessings · 2', de: 'Morgensegen · 2' },
    src: { ru: 'одеться, подпоясаться, проснуться', en: 'getting dressed, girded, awake', de: 'anziehen, gürten, aufwachen' },
    grammar: ['pf:b', 'pf:m'],
    tr: {
      'shachar-11': bless('Который дал мне всё, что мне нужно.', 'who has provided me with all my needs.', 'der mir alles gegeben hat, was ich brauche.'),
      'shachar-12': bless('опоясывающий Израиль мужеством.', 'who girds Israel with might.', 'der Israel mit Kraft umgürtet.'),
      'shachar-13': bless('венчающий Израиль великолепием.', 'who crowns Israel with glory.', 'der Israel mit Herrlichkeit krönt.'),
      'shachar-17': bless(
        'снимающий сон с моих глаз и дремоту с моих век.',
        'who removes sleep from my eyes and slumber from my eyelids.',
        'der den Schlaf von meinen Augen und den Schlummer von meinen Lidern nimmt.',
      ),
    },
  },
  {
    id: 'torah',
    title: { ru: 'Благословения Торы', en: 'The blessings of the Torah', de: 'Die Segenssprüche über die Tora' },
    src: { ru: 'перед учёбой', en: 'before learning', de: 'vor dem Lernen' },
    grammar: ['sf:3ms', 'pf:c'],
    tr: {
      'torah-1': bless(
        'Который освятил нас Своими заповедями и повелел нам заниматься словами Торы.',
        'who has sanctified us with His commandments and commanded us to engage in the words of Torah.',
        'der uns durch Seine Gebote geheiligt und uns geboten hat, uns mit den Worten der Tora zu befassen.',
      ),
      'torah-2': bless(
        'Который избрал нас из всех народов и дал нам Свою Тору. Благословен Ты, Г-сподь, дающий Тору.',
        'who has chosen us from all the nations and given us His Torah. Blessed are You, L-rd, who gives the Torah.',
        'der uns aus allen Völkern erwählt und uns Seine Tora gegeben hat. Gepriesen bist Du, Ewiger, der die Tora gibt.',
      ),
    },
  },
  {
    id: 'shema',
    title: { ru: 'Шма Исраэль', en: 'Shema Yisrael', de: 'Schma Jisrael' },
    src: { ru: 'Дварим 6:4–9', en: 'Devarim 6:4–9', de: 'Dewarim 6,4–9' },
    grammar: ['sf:2ms', 'sf:3mp'],
    tr: {
      shema: { ru: 'Слушай, Израиль: Г-сподь — Б-г наш, Г-сподь один.', en: 'Hear, O Israel: the L-rd is our G-d, the L-rd is One.', de: 'Höre, Israel: Der Ewige ist unser G-tt, der Ewige ist einer.' },
      'baruch-shem': {
        ru: 'Благословенно имя славы Его царства вовеки веков.',
        en: 'Blessed be the name of the glory of His kingdom for ever and ever.',
        de: 'Gepriesen sei der Name der Herrlichkeit Seines Reiches für immer und ewig.',
      },
      'veahavta-1': {
        ru: 'Люби Г-спода, Б-га твоего, всем своим сердцем, и всей своей душой, и всем своим достоянием.',
        en: 'You shall love the L-rd your G-d with all your heart, with all your soul and with all your might.',
        de: 'Du sollst den Ewigen, deinen G-tt, lieben mit deinem ganzen Herzen, mit deiner ganzen Seele und mit deinem ganzen Vermögen.',
      },
      'veahavta-2': {
        ru: 'И будут эти слова, которые Я заповедую тебе сегодня, на твоём сердце.',
        en: 'These words that I command you today shall be upon your heart.',
        de: 'Diese Worte, die Ich dir heute gebiete, sollen auf deinem Herzen sein.',
      },
      'veahavta-3': {
        ru: 'Повторяй их своим сыновьям и говори о них, когда сидишь в своём доме и когда идёшь в пути, когда ложишься и когда встаёшь.',
        en: 'Teach them thoroughly to your children and speak of them when you sit in your house and when you walk on the way, when you lie down and when you rise.',
        de: 'Schärfe sie deinen Kindern ein und sprich von ihnen, wenn du in deinem Haus sitzt und wenn du auf dem Weg gehst, wenn du dich hinlegst und wenn du aufstehst.',
      },
      'veahavta-4': {
        ru: 'Повяжи их знаком на своей руке, и будут они тотафот (тфилин) между твоими глазами.',
        en: 'Bind them as a sign upon your hand, and they shall be totafot (tefillin) between your eyes.',
        de: 'Binde sie als Zeichen an deine Hand, und sie sollen Totafot (Tefillin) zwischen deinen Augen sein.',
      },
      'veahavta-5': {
        ru: 'И напиши их на дверных косяках своего дома и на своих воротах.',
        en: 'Write them on the doorposts of your house and on your gates.',
        de: 'Schreibe sie auf die Pfosten deines Hauses und an deine Tore.',
      },
    },
    place: {
      shema: { ru: 'Дварим 6:4', en: 'Devarim 6:4', de: 'Dewarim 6,4' },
      'baruch-shem': { ru: 'ответ на «Шма», Псахим 56а', en: 'the answer to the Shema, Pesachim 56a', de: 'die Antwort auf das Schma, Pessachim 56a' },
      'veahavta-1': { ru: 'Дварим 6:5', en: 'Devarim 6:5', de: 'Dewarim 6,5' },
      'veahavta-2': { ru: 'Дварим 6:6', en: 'Devarim 6:6', de: 'Dewarim 6,6' },
      'veahavta-3': { ru: 'Дварим 6:7', en: 'Devarim 6:7', de: 'Dewarim 6,7' },
      'veahavta-4': { ru: 'Дварим 6:8', en: 'Devarim 6:8', de: 'Dewarim 6,8' },
      'veahavta-5': { ru: 'Дварим 6:9', en: 'Devarim 6:9', de: 'Dewarim 6,9' },
    },
  },
];

/** слова сидура в «Тексте целиком»: нет в словаре (язык мудрецов, предлог с окончанием, имена) или по частям не перевести — перевод по смыслу в этом месте */
export const GLOSS: Record<string, L> = {
  'שֶׁהֶחֱזַרְתָּ': { ru: 'что Ты вернул', en: 'that You returned', de: 'dass Du zurückgegeben hast' },
  'בִּי': { ru: 'во мне', en: 'in me', de: 'in mir' },
  'לְהַבְחִין': { ru: 'различать', en: 'to distinguish', de: 'zu unterscheiden' },
  'לִּי': { ru: 'мне', en: 'to me', de: 'mir' },
  'צָרְכִּי': { ru: 'мои нужды', en: 'my needs', de: 'was ich brauche' },
  'יִשְׂרָאֵל': { ru: 'Израиль', en: 'Israel', de: 'Israel' },
  'בָּנוּ': { ru: 'нас', en: 'us', de: 'uns' },
  'לָנוּ': { ru: 'нам', en: 'to us', de: 'uns' },
  'בָּם': { ru: 'о них', en: 'of them', de: 'von ihnen' },
  'לְטֹטָפֹת': { ru: 'тотафот (тфилин)', en: 'totafot (tefillin)', de: 'Totafot (Tefillin)' },
  // слова в форме, которую по частям не перевести (причастие, глагол с окончанием, смихут): перевод в этом месте молитвы
  "לַשֶּׂכְוִי": { ru: "петуху", en: "to the rooster", de: "dem Hahn" },
  "נְטִילַת": { ru: "омовение (рук)", en: "the washing of", de: "das Waschen" },
  "הָעוֹלָם": { ru: "мира, вселенной", en: "of the universe", de: "der Welt" },
  "לְעוֹלָם": { ru: "навеки", en: "forever", de: "für immer" },
  "בָּרוּךְ": { ru: "благословен", en: "blessed", de: "gepriesen" },
  "שְׁמַע": { ru: "слушай", en: "hear", de: "höre" },
  "מוֹדֶה": { ru: "благодарю", en: "thank", de: "danke" },
  "נִשְׁמָתִי": { ru: "мою душу", en: "my soul", de: "meine Seele" },
  "מְאֹדֶךָ": { ru: "твоё достояние (сила)", en: "your might", de: "dein Vermögen" },
  "קִדְּשָׁנוּ": { ru: "освятил нас", en: "sanctified us", de: "hat uns geheiligt" },
  "בְּמִצְוֹתָיו": { ru: "Своими заповедями", en: "with His commandments", de: "durch Seine Gebote" },
  "וְצִוָּנוּ": { ru: "и повелел нам", en: "and commanded us", de: "und hat uns geboten" },
  "הַנּוֹתֵן": { ru: "дающий", en: "who gives", de: "der gibt" },
  "נוֹתֵן": { ru: "дающий", en: "who gives", de: "der gibt" },
  "פּוֹקֵחַ": { ru: "открывающий (глаза)", en: "who opens (the eyes)", de: "der öffnet" },
  "עִוְרִים": { ru: "слепым", en: "the blind", de: "der Blinden" },
  "מַתִּיר": { ru: "освобождающий", en: "who releases", de: "der befreit" },
  "אֲסוּרִים": { ru: "узников (связанных)", en: "the bound", de: "die Gefesselten" },
  "זוֹקֵף": { ru: "выпрямляющий", en: "who straightens", de: "der aufrichtet" },
  "כְּפוּפִים": { ru: "согбенных", en: "the bent", de: "die Gebeugten" },
  "מַלְבִּישׁ": { ru: "одевающий", en: "who clothes", de: "der kleidet" },
  "עֲרֻמִּים": { ru: "нагих", en: "the naked", de: "die Nackten" },
  "לַיָּעֵף": { ru: "усталому", en: "to the weary", de: "dem Müden" },
  "רוֹקַע": { ru: "простирающий", en: "who spreads", de: "der ausbreitet" },
  "הַמֵּכִין": { ru: "направляющий (утверждающий)", en: "who directs", de: "der lenkt" },
  "מִצְעֲדֵי": { ru: "шаги", en: "the steps of", de: "die Schritte" },
  "גָבֶר": { ru: "человека", en: "of man", de: "des Menschen" },
  "שֶׁעָשָׂה": { ru: "Который сделал", en: "who made", de: "der gemacht hat" },
  "אוֹזֵר": { ru: "опоясывающий", en: "who girds", de: "der umgürtet" },
  "עוֹטֵר": { ru: "венчающий", en: "who crowns", de: "der krönt" },
  "הַמַּעֲבִיר": { ru: "снимающий (уводящий)", en: "who removes", de: "der wegnimmt" },
  "שֵׁנָה": { ru: "сон", en: "sleep", de: "den Schlaf" },
  "יָדָיִם": { ru: "рук", en: "of the hands", de: "der Hände" },
  "דִּבְרֵי": { ru: "слова (чего)", en: "the words of", de: "die Worte" },
  "וְאָהַבְתָּ": { ru: "и люби", en: "you shall love", de: "du sollst lieben" },
  "וְהָיוּ": { ru: "и будут", en: "and shall be", de: "und sollen sein" },
  "מְצַוְּךָ": { ru: "повелеваю тебе", en: "command you", de: "gebiete dir" },
  "וְשִׁנַּנְתָּם": { ru: "и повторяй их", en: "teach them thoroughly", de: "schärfe sie ein" },
  "וְדִבַּרְתָּ": { ru: "и говори", en: "and speak", de: "und sprich" },
  "בְּשִׁבְתְּךָ": { ru: "когда ты сидишь", en: "when you sit", de: "wenn du sitzt" },
  "וּבְלֶכְתְּךָ": { ru: "и когда ты идёшь", en: "and when you walk", de: "und wenn du gehst" },
  "וּבְשָׁכְבְּךָ": { ru: "и когда ты ложишься", en: "and when you lie down", de: "und wenn du dich hinlegst" },
  "וּבְקוּמֶךָ": { ru: "и когда ты встаёшь", en: "and when you rise", de: "und wenn du aufstehst" },
  "וּקְשַׁרְתָּם": { ru: "и повяжи их", en: "bind them", de: "binde sie" },
  "וּכְתַבְתָּם": { ru: "и напиши их", en: "write them", de: "schreibe sie" },
  "מְזֻזוֹת": { ru: "дверные косяки", en: "the doorposts of", de: "die Pfosten" },
  "רַבָּה": { ru: "велика", en: "great", de: "groß" },
  "וְקַיָּם": { ru: "и вечный (существующий)", en: "and enduring", de: "und beständig" },
};
