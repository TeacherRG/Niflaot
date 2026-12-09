/**
 * «Цепочка» (`#/chain`, ChainPage.tsx): the lists to learn in order — every item [Hebrew with vowels, ru, en, de].
 * The Hebrew is written by the project (the kings — from the chronology, src/tanakh/atlas/timeline.json); checked by scripts/check-chain.ts.
 */
export type ChainLang = 'ru' | 'en' | 'de';
export type Tri = Record<ChainLang, string>;
/** [Hebrew, ru, en, de] */
export type ChainItem = [string, string, string, string];
export interface ChainPart {
  t?: Tri;
  items: ChainItem[];
}
export interface ChainList {
  id: string;
  g: ChainGroup;
  title: Tri;
  he: string;
  note?: Tri;
  parts: ChainPart[];
}
export type ChainGroup = 'tanakh' | 'people' | 'more';
export const CHAIN_GROUPS: ChainGroup[] = ['tanakh', 'people', 'more'];
export const CHAIN_LISTS: ChainList[] = [
  {
    id: 'parshiot',
    g: 'tanakh',
    title: {
      ru: 'Недельные главы Торы',
      en: 'Weekly Torah portions',
      de: 'Die Wochenabschnitte der Tora',
    },
    he: 'פָּרָשׁוֹת הַשָּׁבוּעַ',
    parts: [
      {
        t: {
          ru: 'Книга Берешит',
          en: 'Book of Bereshit',
          de: 'Buch Bereschit',
        },
        items: [
          ['בְּרֵאשִׁית', 'Берешит', 'Bereshit', 'Bereschit'],
          ['נֹחַ', 'Ноах', 'Noach', 'Noach'],
          ['לֶךְ לְךָ', 'Лех леха', 'Lech Lecha', 'Lech Lecha'],
          ['וַיֵּרָא', 'Ваера', 'Vayera', 'Wajera'],
          ['חַיֵּי שָׂרָה', 'Хаей Сара', 'Chayei Sarah', 'Chaje Sara'],
          ['תּוֹלְדֹת', 'Толдот', 'Toldot', 'Toldot'],
          ['וַיֵּצֵא', 'Ваеце', 'Vayetze', 'Wajeze'],
          ['וַיִּשְׁלַח', 'Ваишлах', 'Vayishlach', 'Wajischlach'],
          ['וַיֵּשֶׁב', 'Ваешев', 'Vayeshev', 'Wajeschew'],
          ['מִקֵּץ', 'Микец', 'Miketz', 'Mikez'],
          ['וַיִּגַּשׁ', 'Ваигаш', 'Vayigash', 'Wajigasch'],
          ['וַיְחִי', 'Ваехи', 'Vayechi', 'Wajechi'],
        ],
      },
      {
        t: {
          ru: 'Книга Шмот',
          en: 'Book of Shemot',
          de: 'Buch Schemot',
        },
        items: [
          ['שְׁמוֹת', 'Шмот', 'Shemot', 'Schemot'],
          ['וָאֵרָא', 'Ваэра', 'Va’era', 'Waera'],
          ['בֹּא', 'Бо', 'Bo', 'Bo'],
          ['בְּשַׁלַּח', 'Бешалах', 'Beshalach', 'Beschalach'],
          ['יִתְרוֹ', 'Итро', 'Yitro', 'Jitro'],
          ['מִשְׁפָּטִים', 'Мишпатим', 'Mishpatim', 'Mischpatim'],
          ['תְּרוּמָה', 'Трума', 'Terumah', 'Teruma'],
          ['תְּצַוֶּה', 'Тецаве', 'Tetzaveh', 'Tezawe'],
          ['כִּי תִשָּׂא', 'Ки тиса', 'Ki Tisa', 'Ki Tissa'],
          ['וַיַּקְהֵל', 'Ваякґель', 'Vayakhel', 'Wajakhel'],
          ['פְקוּדֵי', 'Пкудей', 'Pekudei', 'Pekudej'],
        ],
      },
      {
        t: {
          ru: 'Книга Ваикра',
          en: 'Book of Vayikra',
          de: 'Buch Wajikra',
        },
        items: [
          ['וַיִּקְרָא', 'Ваикра', 'Vayikra', 'Wajikra'],
          ['צַו', 'Цав', 'Tzav', 'Zaw'],
          ['שְׁמִינִי', 'Шмини', 'Shemini', 'Schemini'],
          ['תַזְרִיעַ', 'Тазриа', 'Tazria', 'Tasria'],
          ['מְצֹרָע', 'Мецора', 'Metzora', 'Mezora'],
          ['אַחֲרֵי מוֹת', 'Ахарей мот', 'Acharei Mot', 'Acharej Mot'],
          ['קְדֹשִׁים', 'Кдошим', 'Kedoshim', 'Kedoschim'],
          ['אֱמֹר', 'Эмор', 'Emor', 'Emor'],
          ['בְּהַר', 'Беґар', 'Behar', 'Behar'],
          ['בְּחֻקֹּתַי', 'Бехукотай', 'Bechukotai', 'Bechukotaj'],
        ],
      },
      {
        t: {
          ru: 'Книга Бемидбар',
          en: 'Book of Bamidbar',
          de: 'Buch Bamidbar',
        },
        items: [
          ['בְּמִדְבַּר', 'Бемидбар', 'Bamidbar', 'Bamidbar'],
          ['נָשֹׂא', 'Насо', 'Naso', 'Nasso'],
          ['בְּהַעֲלֹתְךָ', 'Беґаалотха', 'Behaalotecha', 'Behaalotcha'],
          ['שְׁלַח', 'Шлах', 'Shelach', 'Schelach'],
          ['קֹרַח', 'Корах', 'Korach', 'Korach'],
          ['חֻקַּת', 'Хукат', 'Chukat', 'Chukat'],
          ['בָּלָק', 'Балак', 'Balak', 'Balak'],
          ['פִּינְחָס', 'Пинхас', 'Pinchas', 'Pinchas'],
          ['מַטּוֹת', 'Матот', 'Matot', 'Matot'],
          ['מַסְעֵי', 'Масэй', 'Masei', 'Masej'],
        ],
      },
      {
        t: {
          ru: 'Книга Дварим',
          en: 'Book of Devarim',
          de: 'Buch Dewarim',
        },
        items: [
          ['דְּבָרִים', 'Дварим', 'Devarim', 'Dewarim'],
          ['וָאֶתְחַנַּן', 'Ваэтханан', 'Va’etchanan', 'Waetchanan'],
          ['עֵקֶב', 'Экев', 'Eikev', 'Ekew'],
          ['רְאֵה', 'Рээ', 'Re’eh', 'Re’e'],
          ['שֹׁפְטִים', 'Шофтим', 'Shoftim', 'Schoftim'],
          ['כִּי תֵצֵא', 'Ки теце', 'Ki Teitzei', 'Ki Teze'],
          ['כִּי תָבוֹא', 'Ки таво', 'Ki Tavo', 'Ki Tawo'],
          ['נִצָּבִים', 'Ницавим', 'Nitzavim', 'Nizawim'],
          ['וַיֵּלֶךְ', 'Ваелех', 'Vayelech', 'Wajelech'],
          ['הַאֲזִינוּ', 'Ґаазину', 'Haazinu', 'Haasinu'],
          ['וְזֹאת הַבְּרָכָה', 'Ве-зот ґа-браха', 'Vezot Haberachah', 'We-sot ha-Bracha'],
        ],
      },
    ],
  },
  {
    id: 'books',
    g: 'tanakh',
    title: {
      ru: 'Книги Танаха',
      en: 'The books of Tanakh',
      de: 'Die Bücher des Tanach',
    },
    he: 'סִפְרֵי הַתַּנַ״ךְ',
    parts: [
      {
        t: {
          ru: 'Тора',
          en: 'Torah',
          de: 'Tora',
        },
        items: [
          ['בְּרֵאשִׁית', 'Берешит', 'Bereshit (Genesis)', 'Bereschit'],
          ['שְׁמוֹת', 'Шмот', 'Shemot (Exodus)', 'Schemot'],
          ['וַיִּקְרָא', 'Ваикра', 'Vayikra (Leviticus)', 'Wajikra'],
          ['בְּמִדְבַּר', 'Бемидбар', 'Bamidbar (Numbers)', 'Bamidbar'],
          ['דְּבָרִים', 'Дварим', 'Devarim (Deuteronomy)', 'Dewarim'],
        ],
      },
      {
        t: {
          ru: 'Пророки',
          en: 'Prophets',
          de: 'Propheten',
        },
        items: [
          ['יְהוֹשֻׁעַ', 'Йеґошуа', 'Joshua', 'Jehoschua'],
          ['שׁוֹפְטִים', 'Шофтим', 'Judges', 'Schoftim'],
          ['שְׁמוּאֵל', 'Шмуэль', 'Samuel', 'Schmuel'],
          ['מְלָכִים', 'Млахим', 'Kings', 'Melachim'],
          ['יְשַׁעְיָהוּ', 'Йешаяґу', 'Isaiah', 'Jeschajahu'],
          ['יִרְמְיָהוּ', 'Йирмеяґу', 'Jeremiah', 'Jirmejahu'],
          ['יְחֶזְקֵאל', 'Йехезкель', 'Ezekiel', 'Jecheskel'],
          ['תְּרֵי עָשָׂר', 'Трей асар — двенадцать пророков', 'The Twelve Prophets', 'Tre Asar — die zwölf Propheten'],
        ],
      },
      {
        t: {
          ru: 'Писания',
          en: 'Writings',
          de: 'Schriften',
        },
        items: [
          ['תְּהִלִּים', 'Теґилим', 'Tehillim', 'Tehillim'],
          ['מִשְׁלֵי', 'Мишлей', 'Mishlei', 'Mischle'],
          ['אִיּוֹב', 'Иов', 'Job', 'Ijow'],
          ['שִׁיר הַשִּׁירִים', 'Шир ґа-Ширим', 'Song of Songs', 'Schir HaSchirim'],
          ['רוּת', 'Рут', 'Ruth', 'Rut'],
          ['אֵיכָה', 'Эйха', 'Eichah', 'Echa'],
          ['קֹהֶלֶת', 'Коґелет', 'Kohelet', 'Kohelet'],
          ['אֶסְתֵּר', 'Эстер', 'Esther', 'Esther'],
          ['דָּנִיֵּאל', 'Даниэль', 'Daniel', 'Daniel'],
          ['עֶזְרָא', 'Эзра и Нехемья', 'Ezra and Nehemiah', 'Esra und Nechemja'],
          ['דִּבְרֵי הַיָּמִים', 'Диврей ґа-ямим', 'Chronicles', 'Diwre HaJamim'],
        ],
      },
      {
        t: {
          ru: 'Трей асар — двенадцать пророков',
          en: 'The Twelve Prophets',
          de: 'Die zwölf Propheten',
        },
        items: [
          ['הוֹשֵׁעַ', 'Ґошеа', 'Hosea', 'Hoschea'],
          ['יוֹאֵל', 'Йоэль', 'Joel', 'Joel'],
          ['עָמוֹס', 'Амос', 'Amos', 'Amos'],
          ['עֹבַדְיָה', 'Овадья', 'Obadiah', 'Owadja'],
          ['יוֹנָה', 'Йона', 'Jonah', 'Jona'],
          ['מִיכָה', 'Миха', 'Micah', 'Micha'],
          ['נַחוּם', 'Нахум', 'Nahum', 'Nachum'],
          ['חֲבַקּוּק', 'Хавакук', 'Habakkuk', 'Chawakuk'],
          ['צְפַנְיָה', 'Цфанья', 'Zephaniah', 'Zefanja'],
          ['חַגַּי', 'Хагай', 'Haggai', 'Chaggai'],
          ['זְכַרְיָה', 'Зхарья', 'Zechariah', 'Secharja'],
          ['מַלְאָכִי', 'Малахи', 'Malachi', 'Maleachi'],
        ],
      },
    ],
  },
  {
    id: 'tribes',
    g: 'people',
    title: {
      ru: 'Сыновья Яакова',
      en: 'The sons of Yaakov',
      de: 'Die Söhne Jaakows',
    },
    he: 'בְּנֵי יַעֲקֹב',
    note: {
      ru: 'по порядку рождения',
      en: 'in the order of their birth',
      de: 'in der Reihenfolge ihrer Geburt',
    },
    parts: [
      {
        items: [
          ['רְאוּבֵן', 'Реувен', 'Reuven', 'Reuwen'],
          ['שִׁמְעוֹן', 'Шимон', 'Shimon', 'Schimon'],
          ['לֵוִי', 'Леви', 'Levi', 'Levi'],
          ['יְהוּדָה', 'Йеґуда', 'Yehudah', 'Jehuda'],
          ['דָּן', 'Дан', 'Dan', 'Dan'],
          ['נַפְתָּלִי', 'Нафтали', 'Naftali', 'Naftali'],
          ['גָּד', 'Гад', 'Gad', 'Gad'],
          ['אָשֵׁר', 'Ашер', 'Asher', 'Ascher'],
          ['יִשָּׂשכָר', 'Иссахар', 'Yissachar', 'Jissachar'],
          ['זְבוּלֻן', 'Звулун', 'Zevulun', 'Sewulun'],
          ['יוֹסֵף', 'Йосеф', 'Yosef', 'Josef'],
          ['בִּנְיָמִין', 'Биньямин', 'Binyamin', 'Binjamin'],
        ],
      },
    ],
  },
  {
    id: 'kings-judah',
    g: 'people',
    title: {
      ru: 'Цари Йеґуды',
      en: 'The kings of Yehudah',
      de: 'Die Könige Jehudas',
    },
    he: 'מַלְכֵי יְהוּדָה',
    note: {
      ru: 'после Шломо, по порядку',
      en: 'after Shlomo, in order',
      de: 'nach Schlomo, der Reihe nach',
    },
    parts: [
      {
        t: {
          ru: '1–10',
          en: '1–10',
          de: '1–10',
        },
        items: [
          ['רְחַבְעָם', 'Рехавам', 'Rehoboam', 'Rechawam'],
          ['אֲבִיָּם', 'Авийам', 'Abijam', 'Awijam'],
          ['אָסָא', 'Аса', 'Asa', 'Asa'],
          ['יְהוֹשָׁפָט', 'Йеґошафат', 'Jehoshaphat', 'Jehoschafat'],
          ['יְהוֹרָם', 'Йеґорам', 'Jehoram', 'Jehoram'],
          ['אֲחַזְיָהוּ', 'Ахазьяґу', 'Ahaziah', 'Achasjahu'],
          ['עֲתַלְיָה', 'Аталья', 'Athaliah (queen)', 'Ataljah (Königin)'],
          ['יְהוֹאָשׁ', 'Йеґоаш', 'Jehoash', 'Jehoasch'],
          ['אֲמַצְיָהוּ', 'Амацьяґу', 'Amaziah', 'Amazjahu'],
          ['עֻזִּיָּהוּ', 'Уззияґу', 'Uzziah (Azariah)', 'Usijahu (Asarja)'],
        ],
      },
      {
        t: {
          ru: '11–20',
          en: '11–20',
          de: '11–20',
        },
        items: [
          ['יוֹתָם', 'Йотам', 'Jotham', 'Jotam'],
          ['אָחָז', 'Ахаз', 'Ahaz', 'Achas'],
          ['חִזְקִיָּהוּ', 'Хизкияґу', 'Hezekiah', 'Chiskijahu'],
          ['מְנַשֶּׁה', 'Менаше', 'Manasseh', 'Menasche'],
          ['אָמוֹן', 'Амон', 'Amon', 'Amon'],
          ['יֹאשִׁיָּהוּ', 'Йошияґу', 'Josiah', 'Joschijahu'],
          ['יְהוֹאָחָז', 'Йеґоахаз', 'Jehoahaz', 'Jehoachas'],
          ['יְהוֹיָקִים', 'Йеґояким', 'Jehoiakim', 'Jehojakim'],
          ['יְהוֹיָכִין', 'Йеґояхин', 'Jehoiachin', 'Jehojachin'],
          ['צִדְקִיָּהוּ', 'Цидкияґу', 'Zedekiah', 'Zidkijahu'],
        ],
      },
    ],
  },
  {
    id: 'kings-israel',
    g: 'people',
    title: {
      ru: 'Цари Израиля',
      en: 'The kings of Israel',
      de: 'Die Könige Israels',
    },
    he: 'מַלְכֵי יִשְׂרָאֵל',
    note: {
      ru: 'после разделения царства, по порядку',
      en: 'after the kingdom split, in order',
      de: 'nach der Teilung des Reiches, der Reihe nach',
    },
    parts: [
      {
        t: {
          ru: '1–10',
          en: '1–10',
          de: '1–10',
        },
        items: [
          ['יָרָבְעָם', 'Яровам', 'Jeroboam', 'Jarowam'],
          ['נָדָב', 'Надав', 'Nadab', 'Nadaw'],
          ['בַּעְשָׁא', 'Бааша', 'Baasha', 'Baascha'],
          ['אֵלָה', 'Эла', 'Elah', 'Ela'],
          ['זִמְרִי', 'Зимри', 'Zimri', 'Simri'],
          ['עָמְרִי', 'Омри', 'Omri', 'Omri'],
          ['אַחְאָב', 'Ахав', 'Ahab', 'Achaw'],
          ['אֲחַזְיָהוּ', 'Ахазьяґу', 'Ahaziah', 'Achasjahu'],
          ['יְהוֹרָם', 'Йеґорам', 'Jehoram', 'Jehoram'],
          ['יֵהוּא', 'Йеґу', 'Jehu', 'Jehu'],
        ],
      },
      {
        t: {
          ru: '11–19',
          en: '11–19',
          de: '11–19',
        },
        items: [
          ['יְהוֹאָחָז', 'Йеґоахаз', 'Jehoahaz', 'Jehoachas'],
          ['יְהוֹאָשׁ', 'Йеґоаш', 'Jehoash', 'Jehoasch'],
          ['יָרָבְעָם בֶּן יוֹאָשׁ', 'Яровам II', 'Jeroboam II', 'Jarowam II'],
          ['זְכַרְיָה', 'Зехарья', 'Zechariah', 'Secharja'],
          ['שַׁלּוּם', 'Шалум', 'Shallum', 'Schallum'],
          ['מְנַחֵם', 'Менахем', 'Menahem', 'Menachem'],
          ['פְּקַחְיָה', 'Пкахья', 'Pekahiah', 'Pekachja'],
          ['פֶּקַח', 'Пеках', 'Pekah', 'Pekach'],
          ['הוֹשֵׁעַ', 'Ґошеа', 'Hoshea', 'Hoschea'],
        ],
      },
    ],
  },
  {
    id: 'history',
    g: 'more',
    title: {
      ru: 'История еврейского народа',
      en: 'The history of the Jewish people',
      de: 'Die Geschichte des jüdischen Volkes',
    },
    he: 'תּוֹלְדוֹת עַם יִשְׂרָאֵל',
    note: {
      ru: 'у события — год от сотворения мира и по общему счёту; даты — по «Седер олам», как в «Хронологии»',
      en: 'each event — the year from Creation and the common era; dates by Seder Olam, as in the Timeline',
      de: 'bei jedem Ereignis — das Jahr seit der Erschaffung und nach allgemeiner Zeitrechnung; Daten nach Seder Olam',
    },
    parts: [
      {
        t: {
          ru: 'Праотцы, Исход и Тора',
          en: 'Patriarchs, Exodus and Torah',
          de: 'Erzväter, Auszug und Tora',
        },
        items: [
          ['אַבְרָהָם אָבִינוּ', 'Авраґам родился · 1948 · 1813 до н. э.', 'Avraham is born · 1948 · 1813 BCE', 'Awraham wird geboren · 1948 · 1813 v. d. Z.'],
          ['עֲקֵדַת יִצְחָק', 'Акедат Ицхак · 2085 · 1676 до н. э.', 'The binding of Yitzchak · 2085 · 1676 BCE', 'Die Bindung Jizchaks · 2085 · 1676 v. d. Z.'],
          ['יְרִידַת יַעֲקֹב לְמִצְרַיִם', 'Яаков спускается в Египет · 2238 · 1523 до н. э.', 'Yaakov goes down to Egypt · 2238 · 1523 BCE', 'Jaakow zieht nach Ägypten · 2238 · 1523 v. d. Z.'],
          ['יְצִיאַת מִצְרַיִם', 'Исход из Египта · 2448 · 1313 до н. э.', 'The Exodus from Egypt · 2448 · 1313 BCE', 'Der Auszug aus Ägypten · 2448 · 1313 v. d. Z.'],
          ['מַתַּן תּוֹרָה', 'Дарование Торы · 2448 · 1313 до н. э.', 'The giving of the Torah · 2448 · 1313 BCE', 'Die Gabe der Tora · 2448 · 1313 v. d. Z.'],
          ['כְּנִיסַת יִשְׂרָאֵל לָאָרֶץ', 'Вход в Землю Израиля · 2488 · 1273 до н. э.', 'Entering the Land of Israel · 2488 · 1273 BCE', 'Einzug ins Land Israel · 2488 · 1273 v. d. Z.'],
        ],
      },
      {
        t: {
          ru: 'Пророки и цари',
          en: 'Prophets and kings',
          de: 'Propheten und Könige',
        },
        items: [
          ['שְׁמוּאֵל הַנָּבִיא', 'Пророк Шмуэль · 2871 · 890 до н. э.', 'The prophet Shmuel · 2871 · 890 BCE', 'Der Prophet Schmuel · 2871 · 890 v. d. Z.'],
          ['דָּוִד הַמֶּלֶךְ', 'Царь Давид · 2884 · 877 до н. э.', 'King David · 2884 · 877 BCE', 'König David · 2884 · 877 v. d. Z.'],
          ['שְׁלֹמֹה הַמֶּלֶךְ', 'Царь Шломо · 2924 · 837 до н. э.', 'King Shlomo · 2924 · 837 BCE', 'König Schlomo · 2924 · 837 v. d. Z.'],
          ['בִּנְיַן בַּיִת רִאשׁוֹן', 'Построен Первый Храм · 2928 · 833 до н. э.', 'The First Temple is built · 2928 · 833 BCE', 'Der Erste Tempel wird gebaut · 2928 · 833 v. d. Z.'],
          ['אֵלִיָּהוּ הַנָּבִיא', 'Пророк Элияґу · 3021 · 740 до н. э.', 'The prophet Eliyahu · 3021 · 740 BCE', 'Der Prophet Elijahu · 3021 · 740 v. d. Z.'],
          ['יְשַׁעְיָהוּ הַנָּבִיא', 'Пророк Йешаяґу · 3140 · 621 до н. э.', 'The prophet Yeshayahu · 3140 · 621 BCE', 'Der Prophet Jeschajahu · 3140 · 621 v. d. Z.'],
          ['יִרְמְיָהוּ הַנָּבִיא', 'Пророк Ирмеяґу · 3298 · 463 до н. э.', 'The prophet Yirmeyahu · 3298 · 463 BCE', 'Der Prophet Jirmejahu · 3298 · 463 v. d. Z.'],
        ],
      },
      {
        t: {
          ru: 'Изгнание, Второй Храм, Талмуд',
          en: 'Exile, Second Temple, Talmud',
          de: 'Exil, Zweiter Tempel, Talmud',
        },
        items: [
          ['חֻרְבַּן בַּיִת רִאשׁוֹן', 'Разрушен Первый Храм · 3338 · 423 до н. э.', 'The First Temple is destroyed · 3338 · 423 BCE', 'Der Erste Tempel wird zerstört · 3338 · 423 v. d. Z.'],
          ['גָּלוּת בָּבֶל', 'Вавилонское изгнание · 3338 · 423 до н. э.', 'The Babylonian exile · 3338 · 423 BCE', 'Das babylonische Exil · 3338 · 423 v. d. Z.'],
          ['נֵס פּוּרִים', 'Чудо Пурима · 3405 · 356 до н. э.', 'The miracle of Purim · 3405 · 356 BCE', 'Das Wunder von Purim · 3405 · 356 v. d. Z.'],
          ['בִּנְיַן בַּיִת שֵׁנִי', 'Построен Второй Храм · 3408 · 353 до н. э.', 'The Second Temple is built · 3408 · 353 BCE', 'Der Zweite Tempel wird gebaut · 3408 · 353 v. d. Z.'],
          ['עֶזְרָא הַסּוֹפֵר', 'Эзра-книжник · 3413 · 348 до н. э.', 'Ezra the Scribe · 3413 · 348 BCE', 'Esra der Schreiber · 3413 · 348 v. d. Z.'],
          ['נֵס חֲנֻכָּה', 'Чудо Хануки · 3622 · 139 до н. э.', 'The miracle of Chanukah · 3622 · 139 BCE', 'Das Wunder von Chanukka · 3622 · 139 v. d. Z.'],
          ['חֻרְבַּן בַּיִת שֵׁנִי', 'Разрушен Второй Храм · 3830 · 70 н. э.', 'The Second Temple is destroyed · 3830 · 70 CE', 'Der Zweite Tempel wird zerstört · 3830 · 70 n. d. Z.'],
          ['חֲתִימַת הַמִּשְׁנָה', 'Записана Мишна · ≈ 3948 · ≈ 188 н. э.', 'The Mishnah is written down · ≈ 3948 · ≈ 188 CE', 'Die Mischna wird niedergeschrieben · ≈ 3948 · ≈ 188 n. d. Z.'],
          ['חֲתִימַת הַתַּלְמוּד', 'Завершён Талмуд · ≈ 4235 · ≈ 475 н. э.', 'The Talmud is completed · ≈ 4235 · ≈ 475 CE', 'Der Talmud wird abgeschlossen · ≈ 4235 · ≈ 475 n. d. Z.'],
        ],
      },
    ],
  },
  {
    id: 'amidah',
    g: 'more',
    title: {
      ru: '19 благословений Амиды',
      en: 'The 19 blessings of the Amidah',
      de: 'Die 19 Segenssprüche der Amida',
    },
    he: 'שְׁמוֹנֶה עֶשְׂרֵה',
    parts: [
      {
        t: {
          ru: '1–9: хвала и первые просьбы',
          en: '1–9: praise and the first requests',
          de: '1–9: Lob und die ersten Bitten',
        },
        items: [
          ['אָבוֹת', 'Авот — праотцы', 'Avot — the forefathers', 'Awot — die Väter'],
          ['גְּבוּרוֹת', 'Гвурот — могущество', 'Gevurot — the might', 'Gewurot — die Macht'],
          ['קְדֻשַּׁת הַשֵּׁם', 'Кдушат ґа-Шем — святость Имени', 'Kedushat Hashem — the holiness of the Name', 'Keduschat HaSchem — die Heiligkeit des Namens'],
          ['דַּעַת', 'Даат — разум («Ата хонен»)', 'Daat — understanding («Atah chonen»)', 'Daat — Verstand («Ata chonen»)'],
          ['תְּשׁוּבָה', 'Тшува — возвращение', 'Teshuvah — return', 'Teschuwa — Umkehr'],
          ['סְלִיחָה', 'Слиха — прощение', 'Selichah — forgiveness', 'Slicha — Vergebung'],
          ['גְּאֻלָּה', 'Геула — избавление', 'Geulah — redemption', 'Geula — Erlösung'],
          ['רְפוּאָה', 'Рефуа — исцеление', 'Refuah — healing', 'Refua — Heilung'],
          ['בִּרְכַּת הַשָּׁנִים', 'Биркат ґа-шаним — благословение года', 'Birkat Hashanim — the blessing of the year', 'Birkat HaSchanim — Segen des Jahres'],
        ],
      },
      {
        t: {
          ru: '10–19: просьбы и благодарность',
          en: '10–19: requests and thanks',
          de: '10–19: Bitten und Dank',
        },
        items: [
          ['קִבּוּץ גָּלֻיּוֹת', 'Кибуц галуйот — сбор изгнанников', 'Kibbutz Galuyot — the ingathering of the exiles', 'Kibbuz Galujot — Sammlung der Verbannten'],
          ['מִשְׁפָּט', 'Мишпат — суд («Ґашива шофтейну»)', 'Mishpat — justice («Hashivah shofteinu»)', 'Mischpat — Recht («Haschiwa schoftenu»)'],
          ['וְלַמַּלְשִׁינִים', 'Ве-ла-малшиним — против доносчиков', 'Velamalshinim — against the slanderers', 'We-la-malschinim — gegen die Verleumder'],
          ['הַצַּדִּיקִים', 'Ґа-цадиким — праведники', 'Hatzaddikim — the righteous', 'HaZaddikim — die Gerechten'],
          ['בִּנְיַן יְרוּשָׁלַיִם', 'Биньян Йерушалаим — отстроение Йерушалаима', 'Binyan Yerushalayim — the rebuilding of Jerusalem', 'Binjan Jeruschalajim — Aufbau Jerusalems'],
          [
            'מַלְכוּת בֵּית דָּוִד',
            'Малхут бейт Давид — царство дома Давида',
            'Malchut Beit David — the kingdom of the house of David',
            'Malchut Bejt David — Königtum des Hauses David',
          ],
          ['שְׁמַע קוֹלֵנוּ', 'Шма колейну — услышь наш голос', 'Shema Koleinu — hear our voice', 'Schma Kolenu — höre unsere Stimme'],
          ['עֲבוֹדָה', 'Авода — служение («Рецэ»)', 'Avodah — the service («Retzei»)', 'Awoda — der Dienst («Reze»)'],
          ['הוֹדָאָה', 'Ґодаа — благодарность («Модим»)', 'Hodaah — thanksgiving («Modim»)', 'Hodaa — Dank («Modim»)'],
          ['שָׁלוֹם', 'Шалом — мир («Сим шалом»)', 'Shalom — peace («Sim shalom»)', 'Schalom — Frieden («Sim Schalom»)'],
        ],
      },
    ],
  },
  {
    id: 'months',
    g: 'more',
    title: {
      ru: 'Месяцы года',
      en: 'The months of the year',
      de: 'Die Monate des Jahres',
    },
    he: 'חָדְשֵׁי הַשָּׁנָה',
    note: {
      ru: 'от Нисана — «первый из месяцев» (Шмот 12:2)',
      en: 'from Nisan — «the first of the months» (Shemot 12:2)',
      de: 'ab Nissan — «der erste der Monate» (Schemot 12,2)',
    },
    parts: [
      {
        items: [
          ['נִיסָן', 'Нисан', 'Nisan', 'Nissan'],
          ['אִיָּר', 'Ияр', 'Iyar', 'Ijar'],
          ['סִיוָן', 'Сиван', 'Sivan', 'Siwan'],
          ['תַּמּוּז', 'Тамуз', 'Tammuz', 'Tamus'],
          ['אָב', 'Ав', 'Av', 'Aw'],
          ['אֱלוּל', 'Элуль', 'Elul', 'Elul'],
          ['תִּשְׁרֵי', 'Тишрей', 'Tishrei', 'Tischri'],
          ['חֶשְׁוָן', 'Хешван', 'Cheshvan', 'Cheschwan'],
          ['כִּסְלֵו', 'Кислев', 'Kislev', 'Kislew'],
          ['טֵבֵת', 'Тевет', 'Tevet', 'Tewet'],
          ['שְׁבָט', 'Шват', 'Shevat', 'Schwat'],
          ['אֲדָר', 'Адар', 'Adar', 'Adar'],
        ],
      },
    ],
  },
  {
    id: 'plagues',
    g: 'more',
    title: {
      ru: 'Десять казней',
      en: 'The ten plagues',
      de: 'Die zehn Plagen',
    },
    he: 'עֶשֶׂר מַכּוֹת',
    parts: [
      {
        items: [
          ['דָּם', 'кровь', 'blood', 'Blut'],
          ['צְפַרְדֵּעַ', 'жабы', 'frogs', 'Frösche'],
          ['כִּנִּים', 'вши', 'lice', 'Läuse'],
          ['עָרוֹב', 'дикие звери', 'wild beasts', 'wilde Tiere'],
          ['דֶּבֶר', 'мор скота', 'pestilence of the cattle', 'Viehpest'],
          ['שְׁחִין', 'нарывы', 'boils', 'Geschwüre'],
          ['בָּרָד', 'град', 'hail', 'Hagel'],
          ['אַרְבֶּה', 'саранча', 'locusts', 'Heuschrecken'],
          ['חֹשֶׁךְ', 'тьма', 'darkness', 'Finsternis'],
          ['מַכַּת בְּכוֹרוֹת', 'казнь первенцев', 'the death of the firstborn', 'der Tod der Erstgeborenen'],
        ],
      },
    ],
  },
  {
    id: 'sefirot',
    g: 'more',
    title: {
      ru: 'Десять сфирот',
      en: 'The ten sefirot',
      de: 'Die zehn Sefirot',
    },
    he: 'עֶשֶׂר סְפִירוֹת',
    note: {
      ru: 'как в Тании: Хохма, Бина, Даат…',
      en: 'as in the Tanya: Chochmah, Binah, Daat…',
      de: 'wie im Tanja: Chochma, Bina, Daat…',
    },
    parts: [
      {
        items: [
          ['חָכְמָה', 'Хохма — мудрость', 'Chochmah — wisdom', 'Chochma — Weisheit'],
          ['בִּינָה', 'Бина — понимание', 'Binah — understanding', 'Bina — Verständnis'],
          ['דַּעַת', 'Даат — знание', 'Daat — knowledge', 'Daat — Erkenntnis'],
          ['חֶסֶד', 'Хесед — доброта', 'Chesed — kindness', 'Chessed — Güte'],
          ['גְּבוּרָה', 'Гвура — строгость', 'Gevurah — severity', 'Gewura — Strenge'],
          ['תִּפְאֶרֶת', 'Тиферет — красота', 'Tiferet — beauty', 'Tiferet — Pracht'],
          ['נֶצַח', 'Нецах — победа', 'Netzach — victory', 'Nezach — Sieg'],
          ['הוֹד', 'Ґод — великолепие', 'Hod — splendor', 'Hod — Glanz'],
          ['יְסוֹד', 'Йесод — основа', 'Yesod — foundation', 'Jessod — Grundlage'],
          ['מַלְכוּת', 'Малхут — царство', 'Malchut — kingship', 'Malchut — Königtum'],
        ],
      },
    ],
  },
];
export const chainList = (id: string) => CHAIN_LISTS.find((x) => x.id === id);
export const trOf = (item: ChainItem, lang: ChainLang) => item[lang === 'ru' ? 1 : lang === 'en' ? 2 : 3];
