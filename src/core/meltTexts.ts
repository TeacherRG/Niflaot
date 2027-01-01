/**
 * «Тающий стих» — the texts to learn by heart (src/core/melt.ts, MeltPage.tsx). One verse (or line) — one unit.
 * The Hebrew — from the Leningrad codex of the Torah (public/reading/torah/text/), the Tehillim (public/reading/tehillim/)
 * and the siddur (public/reading/siddur/shacharit-he.json), without the cantillation; scripts/check-melt.ts compares it.
 * The translation — the project's (Names: Г-сподь, Б-г; the L-rd, G-d; der Ewige, G-tt).
 */
export type MeltLang = 'ru' | 'en' | 'de';

export interface MeltUnit {
  he: string;
  /** where it is: `Deuteronomy 6:4`, `Psalms 16:8`, `siddur` (a line of the Chabad siddur) */
  src: string;
  tr: Record<MeltLang, string>;
}

export interface MeltText {
  id: string;
  title: Record<MeltLang, string>;
  ref: Record<MeltLang, string>;
  /** what the name means — beside a name that is only a transliteration («Сур ме-ра» — «Отвернись от зла») */
  gist?: Record<MeltLang, string>;
  units: MeltUnit[];
}

/** where a text comes from — the heading of its tiles */
export type MeltSource = 'torah' | 'tehillim' | 'siddur';
export const MELT_SOURCE_LABEL = { torah: 'bp.torah', tehillim: 'reading.book', siddur: 'home.siddurT' } as const;
export const meltSource = (x: MeltText): MeltSource => (x.units[0].src === 'siddur' ? 'siddur' : x.units[0].src.startsWith('Psalms') ? 'tehillim' : 'torah');

const u = (src: string, he: string, ru: string, en: string, de: string): MeltUnit => ({ src, he, tr: { ru, en, de } });
const tx = (id: string, title: [string, string, string], ref: [string, string, string], units: MeltUnit[]): MeltText => ({
  id,
  title: { ru: title[0], en: title[1], de: title[2] },
  ref: { ru: ref[0], en: ref[1], de: ref[2] },
  units,
});

export const MELT_TEXTS: MeltText[] = [
  tx('modeh', ['Модэ ани', 'Modeh Ani', 'Mode ani'], ['Сидур, при пробуждении', 'Siddur, upon arising', 'Siddur, beim Aufstehen'], [
    u(
      'siddur',
      'מוֹדֶה אֲנִי לְפָנֶיךָ מֶלֶךְ חַי וְקַיָּם שֶׁהֶחֱזַרְתָּ בִּי נִשְׁמָתִי בְּחֶמְלָה רַבָּה אֱמוּנָתֶךָ',
      'Благодарю Тебя, Царь живой и вечный, что Ты с милосердием вернул мне душу. Велика Твоя верность!',
      'I thank You, living and eternal King, for You have returned my soul within me with compassion. Great is Your faithfulness!',
      'Ich danke Dir, lebendiger und ewiger König, dass Du mir meine Seele mit Erbarmen zurückgegeben hast. Groß ist Deine Treue!',
    ),
  ]),
  tx('torah-tziva', ['Тора цива', 'Torah Tziva', 'Tora ziwa'], ['Дварим 33:4', 'Devarim 33:4', 'Dewarim 33,4'], [
    u(
      'Deuteronomy 33:4',
      'תּוֹרָה צִוָּה־לָנוּ מֹשֶׁה מוֹרָשָׁה קְהִלַּת יַעֲקֹב',
      'Тору заповедал нам Моше — наследие общины Яакова.',
      'Moshe commanded us the Torah, the heritage of the congregation of Yaakov.',
      'Die Tora hat uns Mosche geboten, ein Erbe der Gemeinde Jaakows.',
    ),
  ]),
  tx('shema', ['Шма Исраэль', 'Shema Yisrael', 'Schma Jisrael'], ['Дварим 6:4 и сидур', 'Devarim 6:4 and the siddur', 'Dewarim 6,4 und Siddur'], [
    u(
      'Deuteronomy 6:4',
      'שְׁמַע יִשְׂרָאֵל יְהוָה אֱלֹהֵינוּ יְהוָה אֶחָד',
      'Слушай, Израиль: Г-сподь — Б-г наш, Г-сподь один.',
      'Hear, Israel: the L-rd is our G-d, the L-rd is One.',
      'Höre, Israel: Der Ewige ist unser G-tt, der Ewige ist einer.',
    ),
    u(
      'siddur',
      'בָּרוּךְ שֵׁם כְּבוֹד מַלְכוּתוֹ לְעוֹלָם וָעֶד',
      'Благословенно имя славы Царства Его во веки веков.',
      'Blessed be the name of the glory of His kingdom for ever and ever.',
      'Gesegnet sei der Name der Herrlichkeit Seines Reiches für immer und ewig.',
    ),
  ]),
  tx('veahavta', ['Ве-аґавта', "Ve'ahavta", "We'ahawta"], ['Дварим 6:5', 'Devarim 6:5', 'Dewarim 6,5'], [
    u(
      'Deuteronomy 6:5',
      'וְאָהַבְתָּ אֵת יְהוָה אֱלֹהֶיךָ בְּכָל־לְבָבְךָ וּבְכָל־נַפְשְׁךָ וּבְכָל־מְאֹדֶךָ',
      'Люби Г-спода, Б-га твоего, всем сердцем твоим, всей душой твоей и всем достоянием твоим.',
      'You shall love the L-rd your G-d with all your heart, with all your soul and with all your might.',
      'Liebe den Ewigen, deinen G-tt, mit deinem ganzen Herzen, mit deiner ganzen Seele und mit deiner ganzen Kraft.',
    ),
  ]),
  tx('veshinantam', ['Ве-шинантам', 'Veshinantam', 'Weschinantam'], ['Дварим 6:7', 'Devarim 6:7', 'Dewarim 6,7'], [
    u(
      'Deuteronomy 6:7',
      'וְשִׁנַּנְתָּם לְבָנֶיךָ וְדִבַּרְתָּ בָּם בְּשִׁבְתְּךָ בְּבֵיתֶךָ וּבְלֶכְתְּךָ בַדֶּרֶךְ וּבְשָׁכְבְּךָ וּבְקוּמֶךָ',
      'И повторяй их сыновьям твоим, и говори о них, сидя в доме твоём, идя дорогой, ложась и вставая.',
      'Teach them to your children and speak of them when you sit in your house, when you walk on the way, when you lie down and when you rise.',
      'Lehre sie deine Kinder und sprich von ihnen, wenn du in deinem Haus sitzt, wenn du unterwegs bist, wenn du dich hinlegst und wenn du aufstehst.',
    ),
  ]),
  tx('bereshit', ['Берешит бара', 'Bereishit Bara', 'Bereschit bara'], ['Берешит 1:1', 'Bereishit 1:1', 'Bereschit 1,1'], [
    u(
      'Genesis 1:1',
      'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ',
      'В начале сотворил Б-г небо и землю.',
      'In the beginning G-d created the heavens and the earth.',
      'Am Anfang erschuf G-tt den Himmel und die Erde.',
    ),
  ]),
  tx('ki-karov', ['Ки карув', 'Ki Karov', 'Ki karow'], ['Дварим 30:14', 'Devarim 30:14', 'Dewarim 30,14'], [
    u(
      'Deuteronomy 30:14',
      'כִּי־קָרוֹב אֵלֶיךָ הַדָּבָר מְאֹד בְּפִיךָ וּבִלְבָבְךָ לַעֲשֹׂתוֹ',
      'Ведь очень близко к тебе это слово — в устах твоих и в сердце твоём, чтобы исполнять его.',
      'For the thing is very close to you — in your mouth and in your heart, to do it.',
      'Denn das Wort ist dir ganz nah — in deinem Mund und in deinem Herzen, damit du es tust.',
    ),
  ]),
  tx('reacha', ['Ве-аґавта ле-рэаха', "Ve'ahavta Lere'acha", "We'ahawta lere'acha"], ['Ваикра 19:18', 'Vayikra 19:18', 'Wajikra 19,18'], [
    u(
      'Leviticus 19:18',
      'לֹא־תִקֹּם וְלֹא־תִטֹּר אֶת־בְּנֵי עַמֶּךָ וְאָהַבְתָּ לְרֵעֲךָ כָּמוֹךָ אֲנִי יְהוָה',
      'Не мсти и не держи зла на сынов твоего народа; люби ближнего твоего, как самого себя. Я — Г-сподь.',
      'Do not take revenge and do not bear a grudge against the children of your people; love your fellow as yourself. I am the L-rd.',
      'Räche dich nicht und trage nichts nach gegen die Kinder deines Volkes; liebe deinen Nächsten wie dich selbst. Ich bin der Ewige.',
    ),
  ]),
  tx('birkat-kohanim', ['Биркат коаним', 'Birkat Kohanim', 'Birkat Kohanim'], ['Бемидбар 6:24–26', 'Bamidbar 6:24–26', 'Bemidbar 6,24–26'], [
    u(
      'Numbers 6:24',
      'יְבָרֶכְךָ יְהוָה וְיִשְׁמְרֶךָ',
      'Да благословит тебя Г-сподь и охранит тебя.',
      'May the L-rd bless you and guard you.',
      'Der Ewige segne dich und behüte dich.',
    ),
    u(
      'Numbers 6:25',
      'יָאֵר יְהוָה פָּנָיו אֵלֶיךָ וִיחֻנֶּךָּ',
      'Да озарит тебя Г-сподь светом лица Своего и помилует тебя.',
      'May the L-rd make His face shine upon you and be gracious to you.',
      'Der Ewige lasse Sein Angesicht über dir leuchten und sei dir gnädig.',
    ),
    u(
      'Numbers 6:26',
      'יִשָּׂא יְהוָה פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם',
      'Да обратит Г-сподь лицо Своё к тебе и даст тебе мир.',
      'May the L-rd turn His face to you and grant you peace.',
      'Der Ewige wende Sein Angesicht dir zu und gebe dir Frieden.',
    ),
  ]),
  tx('hamalach', ['Ґа-малах ґа-гоэль', 'Hamalach Hagoel', 'Hamalach hagoel'], ['Берешит 48:16', 'Bereishit 48:16', 'Bereschit 48,16'], [
    u(
      'Genesis 48:16',
      'הַמַּלְאָךְ הַגֹּאֵל אֹתִי מִכָּל־רָע יְבָרֵךְ אֶת־הַנְּעָרִים וְיִקָּרֵא בָהֶם שְׁמִי וְשֵׁם אֲבֹתַי אַבְרָהָם וְיִצְחָק וְיִדְגּוּ לָרֹב בְּקֶרֶב הָאָרֶץ',
      'Ангел, избавлявший меня от всякого зла, да благословит этих отроков, и пусть зовутся они моим именем и именем моих отцов, Авраґама и Ицхака, и пусть умножатся, как рыбы, посреди земли.',
      'May the angel who redeemed me from all evil bless the lads, and may my name be called on them, and the name of my fathers Avraham and Yitzchak, and may they multiply like fish in the midst of the land.',
      'Der Engel, der mich von allem Bösen erlöst hat, segne die Knaben; mein Name werde in ihnen genannt und der Name meiner Väter Awraham und Jizchak, und sie sollen sich wie Fische mehren inmitten des Landes.',
    ),
  ]),
  tx('shiviti', ['Шивити', 'Shiviti', 'Schiwiti'], ['Теґилим 16:8', 'Tehillim 16:8', 'Tehillim 16,8'], [
    u(
      'Psalms 16:8',
      'שִׁוִּיתִי יְהוָה לְנֶגְדִּי תָמִיד כִּי מִימִינִי בַּל־אֶמּוֹט',
      'Ставлю Г-спода перед собой всегда; Он — по правую руку мою, не пошатнусь.',
      'I have set the L-rd before me always; because He is at my right hand, I shall not falter.',
      'Ich stelle mir den Ewigen immer vor Augen; weil Er zu meiner Rechten ist, wanke ich nicht.',
    ),
  ]),
  tx('sur-mera', ['Сур ме-ра', 'Sur Mera', 'Sur mera'], ['Теґилим 34:15', 'Tehillim 34:15', 'Tehillim 34,15'], [
    u(
      'Psalms 34:15',
      'סוּר מֵרָע וַעֲשֵׂה־טוֹב בַּקֵּשׁ שָׁלוֹם וְרָדְפֵהוּ',
      'Отвернись от зла и делай добро, ищи мира и стремись к нему.',
      'Turn from evil and do good; seek peace and pursue it.',
      'Wende dich ab vom Bösen und tu Gutes; suche Frieden und jage ihm nach.',
    ),
  ]),
  tx('yegia', ['Йегиа капеха', 'Yegia Kapecha', 'Jegia kapecha'], ['Теґилим 128:2', 'Tehillim 128:2', 'Tehillim 128,2'], [
    u(
      'Psalms 128:2',
      'יְגִיעַ כַּפֶּיךָ כִּי תֹאכֵל אַשְׁרֶיךָ וְטוֹב לָךְ',
      'Когда ешь от труда рук своих — счастлив ты, и хорошо тебе.',
      'When you eat the labor of your hands, you are fortunate, and it is good for you.',
      'Wenn du von der Arbeit deiner Hände isst, wohl dir, und es geht dir gut.',
    ),
  ]),
  tx('ach-tzadikim', ['Ах цадиким', 'Ach Tzaddikim', 'Ach zaddikim'], ['Теґилим 140:14', 'Tehillim 140:14', 'Tehillim 140,14'], [
    u(
      'Psalms 140:14',
      'אַךְ צַדִּיקִים יוֹדוּ לִשְׁמֶךָ יֵשְׁבוּ יְשָׁרִים אֶת־פָּנֶיךָ',
      'Только праведники будут благодарить Имя Твоё, прямые будут пребывать пред Тобой.',
      'Only the righteous will give thanks to Your Name; the upright will dwell in Your presence.',
      'Nur die Gerechten werden Deinem Namen danken, die Aufrichtigen werden vor Dir wohnen.',
    ),
  ]),
  tx('shir-lamaalot', ['Шир ла-маалот', 'Shir Lamaalot', 'Schir lamaalot'], ['Теґилим 121:1–2', 'Tehillim 121:1–2', 'Tehillim 121,1–2'], [
    u(
      'Psalms 121:1',
      'שִׁיר לַמַּעֲלוֹת אֶשָּׂא עֵינַי אֶל־הֶהָרִים מֵאַיִן יָבֹא עֶזְרִי',
      'Песнь ступеней. Подниму глаза к горам: откуда придёт мне помощь?',
      'A song of ascents. I lift my eyes to the mountains: from where will my help come?',
      'Ein Stufenlied. Ich erhebe meine Augen zu den Bergen: Woher kommt mir Hilfe?',
    ),
    u(
      'Psalms 121:2',
      'עֶזְרִי מֵעִם יְהוָה עֹשֵׂה שָׁמַיִם וָאָרֶץ',
      'Помощь моя — от Г-спода, Творца неба и земли.',
      'My help is from the L-rd, Maker of heaven and earth.',
      'Meine Hilfe kommt vom Ewigen, der Himmel und Erde gemacht hat.',
    ),
  ]),
  tx('kol-haneshama', ['Коль ґа-нешама', 'Kol Haneshamah', 'Kol haneschama'], ['Теґилим 150:6', 'Tehillim 150:6', 'Tehillim 150,6'], [
    u(
      'Psalms 150:6',
      'כֹּל הַנְּשָׁמָה תְּהַלֵּל יָהּ הַלְלוּיָהּ',
      'Всё, что дышит, да славит Б-га! Ґалелуя!',
      'Let every soul praise G-d! Halleluyah!',
      'Alles, was atmet, lobe G-tt! Halleluja!',
    ),
  ]),
];

/** what each name means (`gist`) */
const GIST: Record<string, [string, string, string]> = {
  'modeh': ['«Благодарю Тебя»', '“I thank You”', '„Ich danke Dir“'],
  'torah-tziva': ['«Тору заповедал нам Моше»', '“Moshe commanded us the Torah”', '„Die Tora hat uns Mosche geboten“'],
  'shema': ['«Слушай, Израиль»', '“Hear, Israel”', '„Höre, Israel“'],
  'veahavta': ['«Люби Г-спода, Б-га твоего»', '“Love the L-rd your G-d”', '„Liebe den Ewigen, deinen G-tt“'],
  'veshinantam': ['«Повторяй их сыновьям твоим»', '“Teach them to your children”', '„Lehre sie deine Kinder“'],
  'bereshit': ['«В начале сотворил»', '“In the beginning He created”', '„Am Anfang erschuf“'],
  'ki-karov': ['«Ведь близко к тебе»', '“For it is close to you”', '„Denn es ist dir nah“'],
  'reacha': ['«Люби ближнего твоего»', '“Love your fellow”', '„Liebe deinen Nächsten“'],
  'birkat-kohanim': ['Благословение коэнов', 'The priestly blessing', 'Der Segen der Kohanim'],
  'hamalach': ['«Ангел-избавитель»', '“The redeeming angel”', '„Der erlösende Engel“'],
  'shiviti': ['«Ставлю Г-спода перед собой»', '“I have set the L-rd before me”', '„Ich stelle mir den Ewigen vor Augen“'],
  'sur-mera': ['«Отвернись от зла»', '“Turn from evil”', '„Wende dich ab vom Bösen“'],
  'yegia': ['«Труд рук твоих»', '“The labor of your hands”', '„Die Arbeit deiner Hände“'],
  'ach-tzadikim': ['«Только праведники»', '“Only the righteous”', '„Nur die Gerechten“'],
  'shir-lamaalot': ['«Песнь ступеней»', '“A song of ascents”', '„Ein Stufenlied“'],
  'kol-haneshama': ['«Всё, что дышит»', '“Every soul”', '„Alles, was atmet“'],
};
for (const x of MELT_TEXTS) {
  const g = GIST[x.id];
  if (g) x.gist = { ru: g[0], en: g[1], de: g[2] };
}

export const meltText = (id: string) => MELT_TEXTS.find((t) => t.id === id);
