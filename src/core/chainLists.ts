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
export type ChainGroup = 'tanakh' | 'people' | 'books' | 'more';
export const CHAIN_GROUPS: ChainGroup[] = ['tanakh', 'people', 'books', 'more'];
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
          ['עֲקֵדַת יִצְחָק', 'Акедат Ицхак · 2084 · 1677 до н. э.', 'The binding of Yitzchak · 2084 · 1677 BCE', 'Die Bindung Jizchaks · 2084 · 1677 v. d. Z.'],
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
          ['בִּנְיַן בַּיִת רִאשׁוֹן', 'Завершено строительство Первого Храма · 2935 · 827 до н. э.', 'The building of the First Temple is completed · 2935 · 827 BCE', 'Der Bau des Ersten Tempels wird vollendet · 2935 · 827 v. d. Z.'],
          ['אֵלִיָּהוּ הַנָּבִיא', 'Пророк Элияґу взят на небо · 3043 · 718 до н. э.', 'The prophet Eliyahu goes up to Heaven · 3043 · 718 BCE', 'Der Prophet Elijahu fährt zum Himmel auf · 3043 · 718 v. d. Z.'],
          ['יְשַׁעְיָהוּ הַנָּבִיא', 'Пророк Йешаяґу · 3142 · 619 до н. э.', 'The prophet Yeshayahu · 3142 · 619 BCE', 'Der Prophet Jeschajahu · 3142 · 619 v. d. Z.'],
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
          ['נֵס פּוּרִים', 'Чудо Пурима · 3404 · 357 до н. э.', 'The miracle of Purim · 3404 · 357 BCE', 'Das Wunder von Purim · 3404 · 357 v. d. Z.'],
          ['בִּנְיַן בַּיִת שֵׁנִי', 'Завершено строительство Второго Храма · 3412 · 349 до н. э.', 'The building of the Second Temple is completed · 3412 · 349 BCE', 'Der Bau des Zweiten Tempels wird vollendet · 3412 · 349 v. d. Z.'],
          ['עֶזְרָא הַסּוֹפֵר', 'Эзра-книжник · 3413 · 348 до н. э.', 'Ezra the Scribe · 3413 · 348 BCE', 'Esra der Schreiber · 3413 · 348 v. d. Z.'],
          ['נֵס חֲנֻכָּה', 'Чудо Хануки — повторное освящение Храма · 3622 · 139 до н. э.', 'The miracle of Chanukah — the Temple is rededicated · 3622 · 139 BCE', 'Das Wunder von Chanukka — der Tempel wird neu eingeweiht · 3622 · 139 v. d. Z.'],
          ['חֻרְבַּן בַּיִת שֵׁנִי', 'Разрушен Второй Храм · 3829 · 69 н. э. (по другому счёту — 70)', 'The Second Temple is destroyed · 3829 · 69 CE (by another count, 70)', 'Der Zweite Tempel wird zerstört · 3829 · 69 n. d. Z. (nach anderer Zählung 70)'],
          ['חֲתִימַת הַמִּשְׁנָה', 'Завершена редакция Мишны · 3949 · 189 н. э.', 'The redaction of the Mishnah is completed · 3949 · 189 CE', 'Die Redaktion der Mischna wird abgeschlossen · 3949 · 189 n. d. Z.'],
          ['חֲתִימַת הַתַּלְמוּד', 'Завершён Талмуд · 4235 · 475 н. э.', 'The Talmud is completed · 4235 · 475 CE', 'Der Talmud wird abgeschlossen · 4235 · 475 n. d. Z.'],
        ],
      },
    ],
  },
  {
    // владелец, 21.12.2026: «цепочка — история Ребеим Хабада, с Бааль Шем Това; у 7-го Ребе — не годы жизни, а с 1951 и до сегодня»
    id: 'rebbeim',
    g: 'more',
    title: {
      ru: 'Ребеим Хабада',
      en: 'The Rebbes of Chabad',
      de: 'Die Rebbes von Chabad',
    },
    he: 'רַבּוֹתֵינוּ נְשִׂיאֵינוּ',
    note: {
      ru: 'от Бааль Шем Това: годы жизни и годы, когда был Ребе; у Ребе — с 10 швата 5711 (1951) и до сегодня',
      en: 'from the Baal Shem Tov: the years of life and the years as Rebbe; the Rebbe — from 10 Shevat 5711 (1951) to this day',
      de: 'vom Baal Schem Tow an: die Lebensjahre und die Jahre als Rebbe; der Rebbe — vom 10. Schwat 5711 (1951) bis heute',
    },
    parts: [
      {
        items: [
          ['בַּעַל שֵׁם טוֹב', 'Бааль Шем Тов · 1698–1760 · во главе 1734–1760', 'The Baal Shem Tov · 1698–1760 · led 1734–1760', 'Der Baal Schem Tow · 1698–1760 · führte 1734–1760'],
          ['רַבִּי דּוֹב בֶּער מִמֶּזְרִיטְשׁ', 'Магид из Межерича — Раби Дов-Бер · ≈ 1704–1772 · во главе 1760–1772', 'The Maggid of Mezritch — Rabbi DovBer · c. 1704–1772 · led 1760–1772', 'Der Maggid von Mesritsch — Rabbi Dowber · um 1704–1772 · führte 1760–1772'],
          ['אַדְמוּ״ר הַזָּקֵן', 'Алтер Ребе · 1745–1812 · Ребе 1772–1812', 'The Alter Rebbe · 1745–1812 · Rebbe 1772–1812', 'Der Alter Rebbe · 1745–1812 · Rebbe 1772–1812'],
          ['אַדְמוּ״ר הָאֶמְצָעִי', 'Мителер Ребе · 1773–1827 · Ребе 1813–1827', 'The Mitteler Rebbe · 1773–1827 · Rebbe 1813–1827', 'Der Mitteler Rebbe · 1773–1827 · Rebbe 1813–1827'],
          ['צֶמַח צֶדֶק', 'Цемах Цедек · 1789–1866 · Ребе 1828–1866', 'The Tzemach Tzedek · 1789–1866 · Rebbe 1828–1866', 'Der Zemach Zedek · 1789–1866 · Rebbe 1828–1866'],
          ['אַדְמוּ״ר מַהֲרַ״שׁ', 'Ребе Маґараш · 1834–1882 · Ребе 1866–1882', 'The Rebbe Maharash · 1834–1882 · Rebbe 1866–1882', 'Der Rebbe Maharasch · 1834–1882 · Rebbe 1866–1882'],
          ['אַדְמוּ״ר מַהֲרַשַׁ״ב', 'Ребе Рашаб · 1860–1920 · Ребе 1882–1920', 'The Rebbe Rashab · 1860–1920 · Rebbe 1882–1920', 'Der Rebbe Raschab · 1860–1920 · Rebbe 1882–1920'],
          ['אַדְמוּ״ר מַהֲרַיַּ״ץ', 'Ребе Раяц · 1880–1950 · Ребе 1920–1950', 'The Rebbe Rayatz · 1880–1950 · Rebbe 1920–1950', 'Der Rebbe Rajaz · 1880–1950 · Rebbe 1920–1950'],
          ['רַבִּי מְנַחֵם מֶנְדְּל', 'Любавичский Ребе — Раби Менахем-Мендл · Ребе с 1951 и до сегодня', 'The Lubavitcher Rebbe — Rabbi Menachem Mendel · Rebbe from 1951 to this day', 'Der Lubawitscher Rebbe — Rabbi Menachem Mendel · Rebbe seit 1951 bis heute'],
        ],
      },
    ],
  },
  {
    id: 'library',
    g: 'books',
    title: {
      ru: 'Еврейская библиотека: 57 книг',
      en: 'The Jewish library: 57 books',
      de: 'Die jüdische Bibliothek: 57 Bücher',
    },
    he: 'הַסִּפְרִיָּה הַיְּהוּדִית',
    note: {
      ru: 'по полкам курса «Еврейская библиотека», на полке — по времени; у книги — автор',
      en: 'by the shelves of the course «The Jewish library», on a shelf — by time; with each book — its author',
      de: 'nach den Regalen des Kurses «Die jüdische Bibliothek», im Regal — nach der Zeit; bei jedem Buch — der Autor',
    },
    parts: [
      {
        t: { ru: 'Танах и Талмуд', en: 'Tanakh and Talmud', de: 'Tanach und Talmud' },
        items: [
          ['תּוֹרָה', 'Тора — Моше-рабейну', 'The Torah — Moshe Rabbeinu', 'Die Tora — Mosche Rabbeinu'],
          ['נְבִיאִים', 'Невиим — пророки', "Nevi'im — the prophets", 'Newiim — die Propheten'],
          ['כְּתוּבִים', 'Ктувим — царь Давид, Шломо и мудрецы', 'Ketuvim — King David, Shlomo and the sages', 'Ketuwim — König David, Schlomo und die Weisen'],
          ['מִשְׁנָה', 'Мишна — рабби Йеґуда ґа-Наси', 'The Mishnah — Rabbi Yehudah HaNasi', 'Die Mischna — Rabbi Jehuda Hanassi'],
          ['מְכִילְתָּא', 'Мехильта — школа рабби Ишмаэля', 'Mechilta — the school of Rabbi Yishmael', 'Mechilta — die Schule Rabbi Jischmaels'],
          ['תּוֹסֶפְתָּא', 'Тосефта — рабби Хия', 'Tosefta — Rabbi Chiya', 'Tosefta — Rabbi Chija'],
          ['סִפְרָא', 'Сифра — школа рабби Акивы', 'Sifra — the school of Rabbi Akiva', 'Sifra — die Schule Rabbi Akiwas'],
          ['סִפְרֵי', 'Сифрей — школы рабби Ишмаэля и рабби Акивы', 'Sifrei — the schools of Rabbi Yishmael and Rabbi Akiva', 'Sifrei — die Schulen Rabbi Jischmaels und Rabbi Akiwas'],
          ['תַּלְמוּד בַּבְלִי', 'Талмуд Вавилонский — Рав Аши и Равина', 'The Babylonian Talmud — Rav Ashi and Ravina', 'Der Babylonische Talmud — Raw Aschi und Rawina'],
          ['תַּלְמוּד יְרוּשַׁלְמִי', 'Талмуд Иерусалимский — мудрецы Земли Израиля', 'The Jerusalem Talmud — the sages of the Land of Israel', 'Der Jerusalemer Talmud — die Weisen des Landes Israel'],
          ['מִדְרָשׁ רַבָּה', 'Мидраш Раба — мудрецы разных поколений', 'Midrash Rabbah — sages of many generations', 'Midrasch Rabba — Weise vieler Generationen'],
          ['מִדְרָשׁ תַּנְחוּמָא', 'Мидраш Танхума — мудрецы школы рабби Танхумы', 'Midrash Tanchuma — the sages of Rabbi Tanchuma’s school', 'Midrasch Tanchuma — die Weisen der Schule Rabbi Tanchumas'],
        ],
      },
      {
        t: { ru: 'Ришоним', en: 'Rishonim', de: 'Rischonim' },
        items: [
          ['סֵפֶר הַהֲלָכוֹת', 'Сефер ґа-ґалахот — Риф', 'Sefer HaHalachot — the Rif', 'Sefer Hahalachot — der Rif'],
          ['פֵּרוּשׁ רַשִׁ״י עַל הַתּוֹרָה', 'Комментарий на Тору — Раши', 'Commentary on the Torah — Rashi', 'Kommentar zur Tora — Raschi'],
          ['תּוֹסָפוֹת', 'Тосафот — Баалей ґа-тосафот', 'Tosafot — the Baalei HaTosafot', 'Tossafot — die Baalej Hatossafot'],
          ['סֵפֶר הַכּוּזָרִי', 'Кузари — рабби Йеґуда ґа-Леви', 'The Kuzari — Rabbi Yehudah HaLevi', 'Der Kusari — Rabbi Jehuda Halevi'],
          ['מִשְׁנֵה תּוֹרָה', 'Мишне Тора — Рамбам', 'Mishneh Torah — Rambam', 'Mischne Tora — Rambam'],
          ['מוֹרֵה נְבוּכִים', 'Путеводитель растерянных — Рамбам', 'Guide for the Perplexed — Rambam', 'Führer der Unschlüssigen — Rambam'],
          ['אוֹר זָרוּעַ', 'Ор заруа — рабби Ицхак из Вены', 'Ohr Zarua — Rabbi Yitzchak of Vienna', 'Or Sarua — Rabbi Jizchak aus Wien'],
          ['פֵּרוּשׁ הָרַמְבַּ״ן עַל הַתּוֹרָה', 'Комментарий на Тору — Рамбан', 'Commentary on the Torah — Ramban', 'Kommentar zur Tora — Ramban'],
          ['סֵפֶר הַחִינּוּךְ', 'Сефер ґа-хинух — левит из Барселоны', 'Sefer HaChinuch — a Levite of Barcelona', 'Sefer Hachinuch — ein Levit aus Barcelona'],
          ['פְּסָקֵי הָרֹא״שׁ', 'Пискей ґа-Рош — Рош', 'Piskei HaRosh — the Rosh', 'Piskej Harosch — der Rosch'],
          ['אַרְבָּעָה טוּרִים', 'Арбаа турим — рабби Яаков бен Ашер', 'Arba’ah Turim — Rabbi Yaakov ben Asher', 'Arba’a Turim — Rabbi Jaakow ben Ascher'],
        ],
      },
      {
        t: { ru: 'Ґалаха', en: 'Halachah', de: 'Halacha' },
        items: [
          ['שֻׁלְחָן עָרוּךְ', 'Шульхан арух — рабби Йосеф Каро', 'Shulchan Aruch — Rabbi Yosef Karo', 'Schulchan Aruch — Rabbi Josef Karo'],
          ['הַמַּפָּה', 'ґа-Мапа — Рамо', 'The Mapah — the Rema', 'Die Mapa — der Rema'],
          ['טוּרֵי זָהָב', 'Турей заґав (Таз) — Таз', 'Turei Zahav (the Taz) — the Taz', 'Turej Sahaw (der Tas) — der Tas'],
          ['שִׁפְתֵי כֹּהֵן', 'Сифтей коэн (Шах) — Шах', 'Siftei Kohen (the Shach) — the Shach', 'Siftej Kohen (der Schach) — der Schach'],
          ['מָגֵן אַבְרָהָם', 'Маген Авраґам — рабби Авраґам Гомбинер', 'Magen Avraham — Rabbi Avraham Gombiner', 'Magen Awraham — Rabbi Awraham Gombiner'],
          ['שֻׁלְחַן עָרוּךְ הָרַב', 'Шульхан арух ґа-Рав — Алтер Ребе', 'Shulchan Aruch HaRav — the Alter Rebbe', 'Schulchan Aruch Harav — der Alter Rebbe'],
          ['חַיֵּי אָדָם', 'Хаей адам — рабби Авраґам Данциг', 'Chayei Adam — Rabbi Avraham Danzig', 'Chajej Adam — Rabbi Awraham Danzig'],
          ['בֶּן אִישׁ חַי', 'Бен иш хай — рабби Йосеф-Хаим из Багдада', 'Ben Ish Chai — Rabbi Yosef Chaim of Baghdad', 'Ben Isch Chai — Rabbi Josef Chajim aus Bagdad'],
          ['קִיצּוּר שֻׁלְחָן עָרוּךְ', 'Кицур Шульхан арух — рабби Шломо Ганцфрид', 'Kitzur Shulchan Aruch — Rabbi Shlomo Ganzfried', 'Kizzur Schulchan Aruch — Rabbi Schlomo Ganzfried'],
          ['מִשְׁנָה בְּרוּרָה', 'Мишна брура — Хафец Хаим', 'Mishnah Berurah — the Chafetz Chaim', 'Mischna Brura — der Chafez Chajim'],
          ['עָרוּךְ הַשֻּׁלְחָן', 'Арух ґа-шульхан — рабби Йехиэль-Михл Эпштейн', 'Aruch HaShulchan — Rabbi Yechiel Michel Epstein', 'Aruch Haschulchan — Rabbi Jechiel Michel Epstein'],
        ],
      },
      {
        t: { ru: 'Хасидут', en: 'Chassidut', de: 'Chassidut' },
        items: [
          ['נֹעַם אֱלִימֶלֶךְ', 'Ноам Элимелех — рабби Элимелех из Лиженска', 'Noam Elimelech — Rabbi Elimelech of Lizhensk', 'Noam Elimelech — Rabbi Elimelech von Lischensk'],
          ['תַּנְיָא', 'Тания — Алтер Ребе', 'Tanya — the Alter Rebbe', 'Tanja — der Alter Rebbe'],
          ['צַוָּאַת הָרִיבָ״שׁ', 'Цаваат ґа-Риваш — Бааль Шем Тов', "Tzava'at HaRivash — the Baal Shem Tov", 'Zawaat Harivasch — der Baal Schem Tow'],
          ['תּוֹרָה אוֹר', 'Тора ор — Алтер Ребе', 'Torah Ohr — the Alter Rebbe', 'Tora Or — der Alter Rebbe'],
          ['לִקּוּטֵי תּוֹרָה', 'Ликутей Тора — Алтер Ребе', 'Likkutei Torah — the Alter Rebbe', 'Likkutej Tora — der Alter Rebbe'],
          ['קְדֻשַּׁת לֵוִי', 'Кдушат Леви — рабби Леви-Ицхак из Бердичева', 'Kedushat Levi — Rabbi Levi Yitzchak of Berditchev', 'Keduschat Levi — Rabbi Levi Jizchak von Berditschew'],
          ['שְׂפַת אֱמֶת', 'Сфат эмет — рабби Йеґуда-Арье-Лейб из Гура', 'Sfat Emet — Rabbi Yehudah Aryeh Leib of Ger', 'Sfat Emet — Rabbi Jehuda Arje Lejb von Ger'],
          ['לִקּוּטֵי שִׂיחוֹת', 'Ликутей сихот — Любавичский Ребе', 'Likkutei Sichot — the Lubavitcher Rebbe', 'Likkutej Sichot — der Lubawitscher Rebbe'],
        ],
      },
      {
        t: { ru: 'Мусар и каббала', en: 'Mussar and Kabbalah', de: 'Mussar und Kabbala' },
        items: [
          ['סֵפֶר יְצִירָה', 'Сефер Йецира — Авраґам-авину', 'Sefer Yetzirah — Avraham Avinu', 'Sefer Jezira — Awraham Awinu'],
          ['סֵפֶר הַזֹּהַר', 'Зоґар — рабби Шимон бар Йохай', 'The Zohar — Rabbi Shimon bar Yochai', 'Der Sohar — Rabbi Schimon bar Jochai'],
          ['חוֹבוֹת הַלְּבָבוֹת', 'Ховот ґа-левавот — рабейну Бахья ибн Пакуда', 'Chovot HaLevavot — Rabbeinu Bachya ibn Pakuda', 'Chowot Halewawot — Rabbejnu Bachja ibn Pakuda'],
          ['שַׁעֲרֵי תְשׁוּבָה', 'Шаарей тшува — рабейну Йона из Жироны', "Sha'arei Teshuvah — Rabbeinu Yonah of Girona", 'Schaarej Teschuwa — Rabbejnu Jona aus Girona'],
          ['אָרְחוֹת צַדִּיקִים', 'Орхот цадиким — неизвестный автор', 'Orchot Tzaddikim — an unknown author', 'Orchot Zaddikim — ein unbekannter Autor'],
          ['עֵץ חַיִּים', 'Эц хаим — рабби Хаим Виталь', 'Etz Chaim — Rabbi Chaim Vital', 'Ez Chajim — Rabbi Chajim Vital'],
          ['מְסִלַּת יְשָׁרִים', 'Месилат ешарим — Рамхаль', 'Mesillat Yesharim — the Ramchal', 'Messilat Jescharim — der Ramchal'],
          ['פֶּלֶא יוֹעֵץ', 'Пеле йоэц — рабби Элиэзер Папо', "Pele Yo'etz — Rabbi Eliezer Papo", 'Pele Joez — Rabbi Elieser Papo'],
        ],
      },
      {
        t: { ru: 'Звенья цепи передачи', en: 'Links of the chain of transmission', de: 'Glieder der Überlieferungskette' },
        items: [
          ['בָּרַיְתָא', 'Барайта — танаим', 'The Baraita — the Tannaim', 'Die Baraita — die Tannaim'],
          ['רַבָּנָן סָבוֹרָאֵי', 'Савораи — завершение Талмуда', 'The Savoraim — completing the Talmud', 'Die Savoraim — Abschluss des Talmud'],
          ['גְּאוֹנִים', 'Гаоны — ответы и книги', 'The Geonim — responsa and books', 'Die Geonim — Responsen und Bücher'],
          ['יַלְקוּט שִׁמְעוֹנִי', 'Ялкут Шимони — рабби Шимон ґа-Даршан', 'Yalkut Shimoni — Rabbi Shimon HaDarshan', 'Jalkut Schimoni — Rabbi Schimon Hadarschan'],
          ['מְאִירַת עֵינַיִם', 'Меират эйнаим (Сма) — рабби Йеґошуа Фальк', "Me'irat Einayim (Sma) — Rabbi Yehoshua Falk", 'Meirat Ejnajim (Sma) — Rabbi Jehoschua Falk'],
          ['חֶלְקַת מְחוֹקֵק', 'Хелкат мехокек — рабби Моше Лима', 'Chelkat Mechokek — Rabbi Moshe Lima', 'Chelkat Mechokek — Rabbi Mosche Lima'],
          ['בֵּית שְׁמוּאֵל', 'Бейт Шмуэль — рабби Шмуэль Файбуш', 'Beit Shmuel — Rabbi Shmuel Feivush', 'Bejt Schmuel — Rabbi Schmuel Fajwusch'],
        ],
      },
    ],
  },
  {
    id: 'chabad-books',
    g: 'books',
    title: {
      ru: 'Библиотека Хабада: 40 трудов',
      en: 'The Chabad library: 40 works',
      de: 'Die Chabad-Bibliothek: 40 Werke',
    },
    he: 'סִפְרִיַּת חַבַּ״ד',
    note: {
      ru: 'по поколениям: истоки, Алтер Ребе, Мителер Ребе, Цемах Цедек, Маґараш и Рашаб, Раяц и Ребе',
      en: 'by generations: the sources, the Alter Rebbe, the Mitteler Rebbe, the Tzemach Tzedek, the Maharash and the Rashab, the Rayatz and the Rebbe',
      de: 'nach Generationen: die Quellen, der Alter Rebbe, der Mitteler Rebbe, der Zemach Zedek, der Maharasch und der Raschab, der Rajaz und der Rebbe',
    },
    parts: [
      {
        t: { ru: 'Истоки и Алтер Ребе', en: 'The sources and the Alter Rebbe', de: 'Die Quellen und der Alter Rebbe' },
        items: [
          ['כֶּתֶר שֵׁם טוֹב', 'Кетер Шем Тов — учение Бааль Шем Това', 'Keter Shem Tov — the teachings of the Baal Shem Tov', 'Keter Schem Tow — die Lehre des Baal Schem Tow'],
          ['מַגִּיד דְּבָרָיו לְיַעֲקֹב', 'Магид дварав ле-Яаков — Великий Магид', "Maggid Devarav LeYa'akov — the Maggid of Mezritch", 'Maggid Dewaraw leJaakow — der Maggid von Mesritsch'],
          ['תַּנְיָא', 'Тания — Ликутей амарим', 'Tanya — Likkutei Amarim', 'Tanja — Likkutej Amarim'],
          ['שֻׁלְחַן עָרוּךְ הָרַב', 'Шульхан арух ґа-Рав — законы', 'Shulchan Aruch HaRav — the laws', 'Schulchan Aruch Harav — die Gesetze'],
          ['סִדּוּר עִם דַּא״ח', 'Сидур им Дах — сидур с хасидутом', 'Siddur im Dach — the siddur with Chassidut', 'Siddur im Dach — der Siddur mit Chassidut'],
          ['תּוֹרָה אוֹר', 'Тора ор — Берешит и Шмот', 'Torah Ohr — Bereishit and Shemot', 'Tora Or — Bereschit und Schemot'],
          ['לִקּוּטֵי תּוֹרָה', 'Ликутей Тора — Ваикра, Бемидбар, Дварим', 'Likkutei Torah — Vayikra, Bamidbar, Devarim', 'Likkutej Tora — Wajikra, Bamidbar, Dewarim'],
          ['מַאֲמָרֵי אַדְמוּ״ר הַזָּקֵן', 'Маамарей Адмур ґа-Закен — маамарим', 'Maamarei Admur HaZaken — the maamarim', 'Maamarej Admur Hasaken — die Maamarim'],
          ['אִגֶּרֶת הַקֹּדֶשׁ', 'Игерет ґа-кодеш — письма', 'Iggeret HaKodesh — the letters', 'Iggeret Hakodesch — die Briefe'],
          ['אֲמִירָה לְנָכְרִי', 'Амира ле-нохри — о просьбе к нееврею в Шабат', 'Amirah LeNochri — asking a non-Jew on Shabbat', 'Amira leNochri — die Bitte an einen Nichtjuden am Schabbat'],
        ],
      },
      {
        t: { ru: 'Мителер Ребе', en: 'The Mitteler Rebbe', de: 'Der Mitteler Rebbe' },
        items: [
          ['שַׁעֲרֵי תְּשׁוּבָה', 'Шаарей тшува — о тшуве и молитве', "Sha'arei Teshuvah — on teshuvah and prayer", 'Schaarej Teschuwa — über Teschuwa und Gebet'],
          ['דֶּרֶךְ חַיִּים', 'Дерех хаим — путь тшувы', 'Derech Chaim — the way of teshuvah', 'Derech Chajim — der Weg der Teschuwa'],
          ['נֵר מִצְוָה וְתוֹרָה אוֹר', 'Нер мицва ве-Тора ор — вера и Песах', 'Ner Mitzvah VeTorah Ohr — faith and Pesach', 'Ner Mizwa weTora Or — Glaube und Pessach'],
          ['אִמְרֵי בִּינָה', 'Имрей бина — «Шма», тфилин, цицит', 'Imrei Binah — Shema, tefillin, tzitzit', 'Imrej Bina — Schma, Tefillin, Zizit'],
          ['עֲטֶרֶת רֹאשׁ', 'Атерет рош — Рош ґа-Шана и Йом Кипур', 'Ateret Rosh — Rosh Hashanah and Yom Kippur', 'Ateret Rosch — Rosch Haschana und Jom Kippur'],
          ['שַׁעֲרֵי אוֹרָה', 'Шаарей ора — Ханука и Пурим', "Sha'arei Orah — Chanukah and Purim", 'Schaarej Ora — Chanukka und Purim'],
          ['תּוֹרַת חַיִּים', 'Торат хаим — Берешит и Шмот', 'Torat Chaim — Bereishit and Shemot', 'Torat Chajim — Bereschit und Schemot'],
          ['קוּנְטְרֵס הַהִתְפַּעֲלוּת', 'Кунтрес ґа-итпаалут — чувства в молитве', 'Kuntres HaHitpa\'alut — emotion in prayer', 'Kuntres Hahitpaalut — Gefühle im Gebet'],
        ],
      },
      {
        t: { ru: 'Цемах Цедек', en: 'The Tzemach Tzedek', de: 'Der Zemach Zedek' },
        items: [
          ['דֶּרֶךְ מִצְוֹתֶיךָ', 'Дерех мицвотеха — смысл заповедей', 'Derech Mitzvotecha — the meaning of the mitzvot', 'Derech Mizwotecha — der Sinn der Gebote'],
          ['אוֹר הַתּוֹרָה', 'Ор ґа-Тора — на Тору и Танах', 'Ohr HaTorah — on the Torah and Tanakh', 'Or Hatora — zur Tora und zum Tanach'],
          ['דֶּרֶךְ אֱמוּנָה', 'Дерех эмуна — Сефер ґа-хакира', 'Derech Emunah — Sefer HaChakirah', 'Derech Emuna — Sefer Hachakira'],
          ['בֵּיאוּרֵי הַזֹּהַר', 'Биурей ґа-Зоґар — объяснения Зоґара', 'Biurei HaZohar — explaining the Zohar', 'Biurej Hasohar — Erklärungen zum Sohar'],
          ['סֵפֶר הַלִּקּוּטִים', 'Сефер ґа-ликутим — по темам', 'Sefer HaLikkutim — by subject', 'Sefer Halikkutim — nach Themen'],
          ['יַהֵל אוֹר', 'Яґель ор — на Теґилим', 'Yahel Ohr — on Tehillim', 'Jahel Or — zu Tehillim'],
          ['שׁוּ״ת צֶמַח צֶדֶק', 'Шу"т Цемах Цедек — вопросы и ответы', "She'elot uTeshuvot Tzemach Tzedek — responsa", 'Scheelot uTeschuwot Zemach Zedek — Responsen'],
        ],
      },
      {
        t: { ru: 'Маґараш и Рашаб', en: 'The Maharash and the Rashab', de: 'Der Maharasch und der Raschab' },
        items: [
          ['תּוֹרַת שְׁמוּאֵל', 'Торат Шмуэль — маамарим Маґараша', 'Torat Shmuel — the maamarim of the Maharash', 'Torat Schmuel — die Maamarim des Maharasch'],
          ['וְהֶחֱרִים', 'Ве-ґехерим — маамар 5631', "VeHecherim — the maamar of 5631", 'WeHecherim — der Maamar 5631'],
          ['וְכָכָה', 'Ве-каха — маамар 5637', 'VeKachah — the maamar of 5637', 'WeKacha — der Maamar 5637'],
          ['קוּנְטְרֵס עֵץ הַחַיִּים', 'Кунтрес Эц ґа-хаим — об учёбе в ешиве', 'Kuntres Etz HaChaim — on study in the yeshivah', 'Kuntres Ez Hachajim — über das Lernen in der Jeschiwa'],
          ['הֶמְשֵׁךְ תַּרְס״ו', 'Ґемшех 5666 — цикл маамарим', 'Hemshech 5666 — a series of maamarim', 'Hemschech 5666 — eine Reihe von Maamarim'],
          ['קוּנְטְרֵס הָעֲבוֹדָה', 'Кунтрес ґа-авода — о служении', "Kuntres HaAvodah — on divine service", 'Kuntres Haawoda — über den G-ttesdienst'],
          ['קוּנְטְרֵס וּמַעְיָן', 'Кунтрес у-мааян — святость и мир', "Kuntres UMa'ayan — holiness and the world", 'Kuntres uMaajan — Heiligkeit und Welt'],
        ],
      },
      {
        t: { ru: 'Раяц и Ребе', en: 'The Rayatz and the Rebbe', de: 'Der Rajaz und der Rebbe' },
        items: [
          ['סֵפֶר הַמַּאֲמָרִים', 'Сефер ґа-маамарим — маамарим Раяца', 'Sefer HaMaamarim — the maamarim of the Rayatz', 'Sefer Hamaamarim — die Maamarim des Rajaz'],
          ['סֵפֶר הַשִּׂיחוֹת', 'Сефер ґа-сихот — беседы Раяца', 'Sefer HaSichot — the talks of the Rayatz', 'Sefer Hassichot — die Gespräche des Rajaz'],
          ['לִקּוּטֵי דִּבּוּרִים', 'Ликутей дибурим — беседы и рассказы Раяца', 'Likkutei Dibburim — talks and stories of the Rayatz', 'Likkutej Dibburim — Gespräche und Geschichten des Rajaz'],
          ['הַיּוֹם יוֹם', 'ґа-Йом йом — на каждый день', 'Hayom Yom — for every day', 'Hajom Jom — für jeden Tag'],
          ['לִקּוּטֵי שִׂיחוֹת', 'Ликутей сихот — беседы Ребе', 'Likkutei Sichot — the talks of the Rebbe', 'Likkutej Sichot — die Gespräche des Rebbe'],
          ['תּוֹרַת מְנַחֵם', 'Торат Менахем — фарбренгены Ребе', 'Torat Menachem — the farbrengens of the Rebbe', 'Torat Menachem — die Farbrengen des Rebbe'],
          ['אִגְּרוֹת קֹדֶשׁ', 'Игрот кодеш — письма Ребе', 'Igrot Kodesh — the letters of the Rebbe', 'Igrot Kodesch — die Briefe des Rebbe'],
          ['סֵפֶר הַמַּאֲמָרִים מְלֻקָּט', 'Сефер ґа-маамарим мелукат — маамарим Ребе', 'Sefer HaMaamarim Melukat — the maamarim of the Rebbe', 'Sefer Hamaamarim Melukat — die Maamarim des Rebbe'],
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
/**
 * How a name of «Ребеим Хабада» is read — as people call them, every word with a capital letter (owner, 21.12.2026: «Адмур Рашаб»,
 * «Раби Дов-Бер ми-Межрич»; the transliteration engine reads acronyms letter by letter). Other links — `translitToken`.
 */
export const CHAIN_TR: Record<string, Record<'ru' | 'uk' | 'en' | 'de', string>> = {
  'בַּעַל שֵׁם טוֹב': { ru: 'Бааль Шем Тов', uk: 'Бааль Шем Тов', en: 'Baal Shem Tov', de: 'Baal Schem Tow' },
  'רַבִּי דּוֹב בֶּער מִמֶּזְרִיטְשׁ': { ru: 'Раби Дов-Бер ми-Межрич', uk: 'Рабі Дов-Бер мі-Межиріч', en: 'Rabbi DovBer mi-Mezritch', de: 'Rabbi Dowber mi-Mesritsch' },
  'אַדְמוּ״ר הַזָּקֵן': { ru: 'Адмур ґа-Закен', uk: 'Адмур га-Закен', en: 'Admur HaZaken', de: 'Admur HaSaken' },
  'אַדְמוּ״ר הָאֶמְצָעִי': { ru: 'Адмур ґа-Эмцаи', uk: 'Адмур га-Емцаї', en: "Admur HaEmtza'i", de: 'Admur HaEmzai' },
  'צֶמַח צֶדֶק': { ru: 'Цемах Цедек', uk: 'Цемах Цедек', en: 'Tzemach Tzedek', de: 'Zemach Zedek' },
  'אַדְמוּ״ר מַהֲרַ״שׁ': { ru: 'Адмур Маґараш', uk: 'Адмур Магараш', en: 'Admur Maharash', de: 'Admur Maharasch' },
  'אַדְמוּ״ר מַהֲרַשַׁ״ב': { ru: 'Адмур Рашаб', uk: 'Адмур Рашаб', en: 'Admur Rashab', de: 'Admur Raschab' },
  'אַדְמוּ״ר מַהֲרַיַּ״ץ': { ru: 'Адмур Раяц', uk: 'Адмур Раяц', en: 'Admur Rayatz', de: 'Admur Rajaz' },
  'רַבִּי מְנַחֵם מֶנְדְּל': { ru: 'Раби Менахем-Мендл', uk: 'Рабі Менахем-Мендл', en: 'Rabbi Menachem Mendel', de: 'Rabbi Menachem Mendel' },
};

export const chainList = (id: string) => CHAIN_LISTS.find((x) => x.id === id);
export const trOf = (item: ChainItem, lang: ChainLang) => item[lang === 'ru' ? 1 : lang === 'en' ? 2 : 3];
