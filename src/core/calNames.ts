/**
 * The names of the events of the Jewish calendar (src/core/jewishCal.ts) in the five languages of the site — from the app
 * «Пеле Шаон» (CalNames.kt, synced 01.12.2026): Russian with «ґ», as everywhere in the project; English as chabad.org; German as
 * de.chabad.org; Ukrainian — «г» for ה, «ґ» for ג.
 */
type Five = { ru: string; en: string; de: string; he: string; uk: string };

export const HOLIDAY_NAMES: Record<string, Five> = {
 "erev_pesach": {
  "ru": "Канун Песаха",
  "en": "Erev Pesach",
  "de": "Erew Pessach",
  "he": "ערב פסח",
  "uk": "Переддень Песаху"
 },
 "pesach": {
  "ru": "Песах",
  "en": "Pesach",
  "de": "Pessach",
  "he": "פסח",
  "uk": "Песах"
 },
 "chol_hamoed_pesach": {
  "ru": "Хол ґа-моэд Песаха",
  "en": "Chol HaMoed Pesach",
  "de": "Chol HaMoed Pessach",
  "he": "חול המועד פסח",
  "uk": "Хол га-моед Песаху"
 },
 "pesach_sheni": {
  "ru": "Песах шени",
  "en": "Pesach Sheni",
  "de": "Pessach Scheni",
  "he": "פסח שני",
  "uk": "Песах шені"
 },
 "erev_shavuos": {
  "ru": "Канун Шавуота",
  "en": "Erev Shavuot",
  "de": "Erew Schawuot",
  "he": "ערב שבועות",
  "uk": "Переддень Шавуоту"
 },
 "shavuos": {
  "ru": "Шавуот",
  "en": "Shavuot",
  "de": "Schawuot",
  "he": "שבועות",
  "uk": "Шавуот"
 },
 "tammuz_17": {
  "ru": "Пост 17 тамуза",
  "en": "Fast of 17 Tammuz",
  "de": "Fasten 17. Tammus",
  "he": "צום י״ז בתמוז",
  "uk": "Піст 17 тамуза"
 },
 "tisha_beav": {
  "ru": "Тиша бе-Ав",
  "en": "Tishah B'Av",
  "de": "Tischa BeAw",
  "he": "תשעה באב",
  "uk": "Тіша бе-Ав"
 },
 "tu_beav": {
  "ru": "Ту бе-Ав",
  "en": "Tu B'Av",
  "de": "Tu BeAw",
  "he": "ט״ו באב",
  "uk": "Ту бе-Ав"
 },
 "erev_rosh_hashana": {
  "ru": "Канун Рош ґа-Шана",
  "en": "Erev Rosh Hashanah",
  "de": "Erew Rosch HaSchana",
  "he": "ערב ראש השנה",
  "uk": "Переддень Рош га-Шана"
 },
 "rosh_hashana": {
  "ru": "Рош ґа-Шана",
  "en": "Rosh Hashanah",
  "de": "Rosch HaSchana",
  "he": "ראש השנה",
  "uk": "Рош га-Шана"
 },
 "tzom_gedalya": {
  "ru": "Пост Гедальи",
  "en": "Fast of Gedaliah",
  "de": "Fasten Gedalja",
  "he": "צום גדליה",
  "uk": "Піст Ґедальї"
 },
 "erev_yom_kippur": {
  "ru": "Канун Йом Кипура",
  "en": "Erev Yom Kippur",
  "de": "Erew Jom Kippur",
  "he": "ערב יום כיפור",
  "uk": "Переддень Йом Кіпуру"
 },
 "yom_kippur": {
  "ru": "Йом Кипур",
  "en": "Yom Kippur",
  "de": "Jom Kippur",
  "he": "יום כיפור",
  "uk": "Йом Кіпур"
 },
 "erev_sukkot": {
  "ru": "Канун Суккота",
  "en": "Erev Sukkot",
  "de": "Erew Sukkot",
  "he": "ערב סוכות",
  "uk": "Переддень Сукоту"
 },
 "sukkot": {
  "ru": "Суккот",
  "en": "Sukkot",
  "de": "Sukkot",
  "he": "סוכות",
  "uk": "Сукот"
 },
 "chol_hamoed_sukkot": {
  "ru": "Хол ґа-моэд Суккота",
  "en": "Chol HaMoed Sukkot",
  "de": "Chol HaMoed Sukkot",
  "he": "חול המועד סוכות",
  "uk": "Хол га-моед Сукоту"
 },
 "hoshana_rabba": {
  "ru": "Ґошана раба",
  "en": "Hoshana Rabbah",
  "de": "Hoschana Rabba",
  "he": "הושענא רבה",
  "uk": "Гошана раба"
 },
 "shemini_atzeret": {
  "ru": "Шмини Ацерет",
  "en": "Shemini Atzeret",
  "de": "Schemini Azeret",
  "he": "שמיני עצרת",
  "uk": "Шміні Ацерет"
 },
 "simchat_torah": {
  "ru": "Симхат Тора",
  "en": "Simchat Torah",
  "de": "Simchat Tora",
  "he": "שמחת תורה",
  "uk": "Сімхат Тора"
 },
 "teves_10": {
  "ru": "Пост 10 тевета",
  "en": "Fast of 10 Tevet",
  "de": "Fasten 10. Tewet",
  "he": "עשרה בטבת",
  "uk": "Піст 10 тевета"
 },
 "tu_bishvat": {
  "ru": "Ту би-Шват",
  "en": "Tu B'Shvat",
  "de": "Tu BiSchwat",
  "he": "ט״ו בשבט",
  "uk": "Ту бі-Шват"
 },
 "taanit_esther": {
  "ru": "Пост Эстер",
  "en": "Fast of Esther",
  "de": "Fasten Esther",
  "he": "תענית אסתר",
  "uk": "Піст Естер"
 },
 "purim": {
  "ru": "Пурим",
  "en": "Purim",
  "de": "Purim",
  "he": "פורים",
  "uk": "Пурім"
 },
 "shushan_purim": {
  "ru": "Шушан Пурим",
  "en": "Shushan Purim",
  "de": "Schuschan Purim",
  "he": "שושן פורים",
  "uk": "Шушан Пурім"
 },
 "purim_katan": {
  "ru": "Пурим катан",
  "en": "Purim Katan",
  "de": "Purim Katan",
  "he": "פורים קטן",
  "uk": "Пурім катан"
 },
 "shushan_purim_katan": {
  "ru": "Шушан Пурим катан",
  "en": "Shushan Purim Katan",
  "de": "Schuschan Purim Katan",
  "he": "שושן פורים קטן",
  "uk": "Шушан Пурім катан"
 },
 "lag_baomer": {
  "ru": "Лаг ба-Омер",
  "en": "Lag BaOmer",
  "de": "Lag BaOmer",
  "he": "ל״ג בעומר",
  "uk": "Лаг ба-Омер"
 },
 "rosh_chodesh": {
  "ru": "Рош Ходеш",
  "en": "Rosh Chodesh",
  "de": "Rosch Chodesch",
  "he": "ראש חודש",
  "uk": "Рош Ходеш"
 },
 "chabad_10_kislev": {
  "ru": "Освобождение Мителер Ребе",
  "en": "Liberation of the Mitteler Rebbe",
  "de": "Befreiung des Mitteler Rebbe",
  "he": "חג הגאולה של אדמו״ר האמצעי",
  "uk": "Звільнення Мітелер Ребе"
 },
 "chabad_19_kislev": {
  "ru": "Рош ґа-Шана хасидута — освобождение Алтер Ребе",
  "en": "Rosh Hashanah of Chassidus — the Alter Rebbe's liberation",
  "de": "Rosch HaSchana der Chassidut — Befreiung des Alter Rebbe",
  "he": "ראש השנה לחסידות",
  "uk": "Рош га-Шана хасидизму — звільнення Алтер Ребе"
 },
 "chabad_24_teves": {
  "ru": "Йорцайт Алтер Ребе",
  "en": "Yahrzeit of the Alter Rebbe",
  "de": "Jahrzeit des Alter Rebbe",
  "he": "הילולת אדמו״ר הזקן",
  "uk": "Йорцайт Алтер Ребе"
 },
 "chabad_10_shevat": {
  "ru": "Йорцайт Ребе Раяца, начало руководства Ребе",
  "en": "Yahrzeit of the Previous Rebbe; the Rebbe's leadership begins",
  "de": "Jahrzeit des Rebbe Rajaz; Beginn der Führung des Rebbe",
  "he": "יו״ד שבט",
  "uk": "Йорцайт Ребе Раяца, початок керівництва Ребе"
 },
 "chabad_2_nissan": {
  "ru": "Йорцайт Ребе Рашаба",
  "en": "Yahrzeit of the Rebbe Rashab",
  "de": "Jahrzeit des Rebbe Raschab",
  "he": "הילולת אדמו״ר הרש״ב",
  "uk": "Йорцайт Ребе Рашаба"
 },
 "chabad_11_nissan": {
  "ru": "День рождения Ребе",
  "en": "The Rebbe's birthday",
  "de": "Geburtstag des Rebbe",
  "he": "י״א ניסן — יום הולדת הרבי",
  "uk": "День народження Ребе"
 },
 "chabad_3_tammuz": {
  "ru": "Гимел Тамуз",
  "en": "Gimmel Tammuz",
  "de": "Gimmel Tammus",
  "he": "ג׳ תמוז",
  "uk": "Ґімел Тамуз"
 },
 "chabad_12_tammuz": {
  "ru": "Освобождение Ребе Раяца",
  "en": "Liberation of the Previous Rebbe",
  "de": "Befreiung des Rebbe Rajaz",
  "he": "י״ב תמוז — חג הגאולה",
  "uk": "Звільнення Ребе Раяца"
 },
 "chabad_18_elul": {
  "ru": "Хай Элул — день рождения Бааль Шем Това и Алтер Ребе",
  "en": "Chai Elul — birthday of the Baal Shem Tov and the Alter Rebbe",
  "de": "Chai Elul — Geburtstag des Baal Schem Tow und des Alter Rebbe",
  "he": "ח״י אלול",
  "uk": "Хай Елул — день народження Бааль Шем Това і Алтер Ребе"
 },
 "chabad_20_cheshvan": {
  "ru": "День рождения Ребе Рашаба",
  "en": "Birthday of the Rebbe Rashab",
  "de": "Geburtstag des Rebbe Raschab",
  "he": "כ׳ חשוון — יום הולדת הרש״ב",
  "uk": "День народження Ребе Рашаба"
 },
 "special_SHKALIM": {
  "ru": "Шабат Шкалим",
  "en": "Shabbat Shekalim",
  "de": "Schabbat Schekalim",
  "he": "שבת שקלים",
  "uk": "Шабат Шкалім"
 },
 "special_ZACHOR": {
  "ru": "Шабат Захор",
  "en": "Shabbat Zachor",
  "de": "Schabbat Sachor",
  "he": "שבת זכור",
  "uk": "Шабат Захор"
 },
 "special_PARA": {
  "ru": "Шабат Пара",
  "en": "Shabbat Parah",
  "de": "Schabbat Para",
  "he": "שבת פרה",
  "uk": "Шабат Пара"
 },
 "special_HACHODESH": {
  "ru": "Шабат ґа-Ходеш",
  "en": "Shabbat HaChodesh",
  "de": "Schabbat HaChodesch",
  "he": "שבת החודש",
  "uk": "Шабат га-Ходеш"
 },
 "special_SHUVA": {
  "ru": "Шабат Шува",
  "en": "Shabbat Shuvah",
  "de": "Schabbat Schuwa",
  "he": "שבת שובה",
  "uk": "Шабат Шува"
 },
 "special_SHIRA": {
  "ru": "Шабат Шира",
  "en": "Shabbat Shirah",
  "de": "Schabbat Schira",
  "he": "שבת שירה",
  "uk": "Шабат Шіра"
 },
 "special_HAGADOL": {
  "ru": "Шабат ґа-Гадоль",
  "en": "Shabbat HaGadol",
  "de": "Schabbat HaGadol",
  "he": "שבת הגדול",
  "uk": "Шабат га-Ґадоль"
 },
 "special_CHAZON": {
  "ru": "Шабат Хазон",
  "en": "Shabbat Chazon",
  "de": "Schabbat Chason",
  "he": "שבת חזון",
  "uk": "Шабат Хазон"
 },
 "mevarchim": {
  "ru": "Шабат мевархим",
  "en": "Shabbat Mevarchim",
  "de": "Schabbat Mewarchim",
  "he": "שבת מברכים",
  "uk": "Шабат мевархім"
 },
 "special_NACHAMU": {
  "ru": "Шабат Нахаму",
  "en": "Shabbat Nachamu",
  "de": "Schabbat Nachamu",
  "he": "שבת נחמו",
  "uk": "Шабат Нахаму"
 }
};

/** The portions of the Torah, in the order of hebcal's `parshiot`. */
export const PARSHA_NAMES: Five[] = [
 {
  "ru": "Берешит",
  "en": "Bereishit",
  "de": "Bereschit",
  "he": "בראשית",
  "uk": "Берешит"
 },
 {
  "ru": "Ноах",
  "en": "Noach",
  "de": "Noach",
  "he": "נח",
  "uk": "Ноах"
 },
 {
  "ru": "Лех леха",
  "en": "Lech Lecha",
  "de": "Lech Lecha",
  "he": "לך לך",
  "uk": "Лех леха"
 },
 {
  "ru": "Вайера",
  "en": "Vayeira",
  "de": "Wajera",
  "he": "וירא",
  "uk": "Ваєра"
 },
 {
  "ru": "Хаей Сара",
  "en": "Chayei Sarah",
  "de": "Chaje Sara",
  "he": "חיי שרה",
  "uk": "Хаєй Сара"
 },
 {
  "ru": "Толдот",
  "en": "Toldot",
  "de": "Toldot",
  "he": "תולדות",
  "uk": "Толдот"
 },
 {
  "ru": "Ваеце",
  "en": "Vayeitzei",
  "de": "Wajeze",
  "he": "ויצא",
  "uk": "Ваєце"
 },
 {
  "ru": "Ваишлах",
  "en": "Vayishlach",
  "de": "Wajischlach",
  "he": "וישלח",
  "uk": "Ваїшлах"
 },
 {
  "ru": "Ваешев",
  "en": "Vayeishev",
  "de": "Wajeschew",
  "he": "וישב",
  "uk": "Ваєшев"
 },
 {
  "ru": "Микец",
  "en": "Mikeitz",
  "de": "Mikez",
  "he": "מקץ",
  "uk": "Мікец"
 },
 {
  "ru": "Ваигаш",
  "en": "Vayigash",
  "de": "Wajigasch",
  "he": "ויגש",
  "uk": "Ваїґаш"
 },
 {
  "ru": "Ваехи",
  "en": "Vayechi",
  "de": "Wajechi",
  "he": "ויחי",
  "uk": "Ваєхі"
 },
 {
  "ru": "Шмот",
  "en": "Shemot",
  "de": "Schemot",
  "he": "שמות",
  "uk": "Шмот"
 },
 {
  "ru": "Ваэра",
  "en": "Va'eira",
  "de": "Waera",
  "he": "וארא",
  "uk": "Ваера"
 },
 {
  "ru": "Бо",
  "en": "Bo",
  "de": "Bo",
  "he": "בא",
  "uk": "Бо"
 },
 {
  "ru": "Бешалах",
  "en": "Beshalach",
  "de": "Beschalach",
  "he": "בשלח",
  "uk": "Бешалах"
 },
 {
  "ru": "Итро",
  "en": "Yitro",
  "de": "Jitro",
  "he": "יתרו",
  "uk": "Ітро"
 },
 {
  "ru": "Мишпатим",
  "en": "Mishpatim",
  "de": "Mischpatim",
  "he": "משפטים",
  "uk": "Мішпатім"
 },
 {
  "ru": "Трума",
  "en": "Terumah",
  "de": "Teruma",
  "he": "תרומה",
  "uk": "Трума"
 },
 {
  "ru": "Тецаве",
  "en": "Tetzaveh",
  "de": "Tezawe",
  "he": "תצוה",
  "uk": "Тецаве"
 },
 {
  "ru": "Ки тиса",
  "en": "Ki Tisa",
  "de": "Ki Tissa",
  "he": "כי תשא",
  "uk": "Кі тіса"
 },
 {
  "ru": "Ваякґель",
  "en": "Vayakhel",
  "de": "Wajakhel",
  "he": "ויקהל",
  "uk": "Ваякгель"
 },
 {
  "ru": "Пкудей",
  "en": "Pekudei",
  "de": "Pekude",
  "he": "פקודי",
  "uk": "Пкудей"
 },
 {
  "ru": "Ваикра",
  "en": "Vayikra",
  "de": "Wajikra",
  "he": "ויקרא",
  "uk": "Ваїкра"
 },
 {
  "ru": "Цав",
  "en": "Tzav",
  "de": "Zaw",
  "he": "צו",
  "uk": "Цав"
 },
 {
  "ru": "Шмини",
  "en": "Shemini",
  "de": "Schemini",
  "he": "שמיני",
  "uk": "Шміні"
 },
 {
  "ru": "Тазриа",
  "en": "Tazria",
  "de": "Tasria",
  "he": "תזריע",
  "uk": "Тазріа"
 },
 {
  "ru": "Мецора",
  "en": "Metzora",
  "de": "Mezora",
  "he": "מצורע",
  "uk": "Мецора"
 },
 {
  "ru": "Ахарей мот",
  "en": "Acharei",
  "de": "Acharej Mot",
  "he": "אחרי מות",
  "uk": "Ахарей мот"
 },
 {
  "ru": "Кдошим",
  "en": "Kedoshim",
  "de": "Kedoschim",
  "he": "קדושים",
  "uk": "Кдошім"
 },
 {
  "ru": "Эмор",
  "en": "Emor",
  "de": "Emor",
  "he": "אמור",
  "uk": "Емор"
 },
 {
  "ru": "Беґар",
  "en": "Behar",
  "de": "Behar",
  "he": "בהר",
  "uk": "Бегар"
 },
 {
  "ru": "Бехукотай",
  "en": "Bechukotai",
  "de": "Bechukotai",
  "he": "בחוקותי",
  "uk": "Бехукотай"
 },
 {
  "ru": "Бемидбар",
  "en": "Bamidbar",
  "de": "Bemidbar",
  "he": "במדבר",
  "uk": "Бемідбар"
 },
 {
  "ru": "Насо",
  "en": "Naso",
  "de": "Nasso",
  "he": "נשא",
  "uk": "Насо"
 },
 {
  "ru": "Беґаалотха",
  "en": "Behaalotecha",
  "de": "Behaalotcha",
  "he": "בהעלותך",
  "uk": "Бегаалотха"
 },
 {
  "ru": "Шлах",
  "en": "Shelach",
  "de": "Schelach",
  "he": "שלח",
  "uk": "Шлах"
 },
 {
  "ru": "Корах",
  "en": "Korach",
  "de": "Korach",
  "he": "קרח",
  "uk": "Корах"
 },
 {
  "ru": "Хукат",
  "en": "Chukat",
  "de": "Chukat",
  "he": "חוקת",
  "uk": "Хукат"
 },
 {
  "ru": "Балак",
  "en": "Balak",
  "de": "Balak",
  "he": "בלק",
  "uk": "Балак"
 },
 {
  "ru": "Пинхас",
  "en": "Pinchas",
  "de": "Pinchas",
  "he": "פינחס",
  "uk": "Пінхас"
 },
 {
  "ru": "Матот",
  "en": "Matot",
  "de": "Matot",
  "he": "מטות",
  "uk": "Матот"
 },
 {
  "ru": "Масэй",
  "en": "Masei",
  "de": "Massej",
  "he": "מסעי",
  "uk": "Масей"
 },
 {
  "ru": "Дварим",
  "en": "Devarim",
  "de": "Dewarim",
  "he": "דברים",
  "uk": "Дварім"
 },
 {
  "ru": "Ваэтханан",
  "en": "Va'etchanan",
  "de": "Waetchanan",
  "he": "ואתחנן",
  "uk": "Ваетханан"
 },
 {
  "ru": "Экев",
  "en": "Eikev",
  "de": "Ekew",
  "he": "עקב",
  "uk": "Екев"
 },
 {
  "ru": "Рээ",
  "en": "Re'eh",
  "de": "Re'eh",
  "he": "ראה",
  "uk": "Рее"
 },
 {
  "ru": "Шофтим",
  "en": "Shoftim",
  "de": "Schoftim",
  "he": "שופטים",
  "uk": "Шофтім"
 },
 {
  "ru": "Ки теце",
  "en": "Ki Teitzei",
  "de": "Ki Teze",
  "he": "כי תצא",
  "uk": "Кі теце"
 },
 {
  "ru": "Ки таво",
  "en": "Ki Tavo",
  "de": "Ki Tawo",
  "he": "כי תבוא",
  "uk": "Кі таво"
 },
 {
  "ru": "Ницавим",
  "en": "Nitzavim",
  "de": "Nizawim",
  "he": "נצבים",
  "uk": "Ніцавім"
 },
 {
  "ru": "Ваелех",
  "en": "Vayeilech",
  "de": "Wajelech",
  "he": "וילך",
  "uk": "Ваєлех"
 },
 {
  "ru": "Ґаазину",
  "en": "Haazinu",
  "de": "Haasinu",
  "he": "האזינו",
  "uk": "Гаазіну"
 },
 {
  "ru": "Ве-зот ґа-браха",
  "en": "Vezot Haberachah",
  "de": "We'Sot HaBracha",
  "he": "וזאת הברכה",
  "uk": "Ве-зот га-браха"
 }
];
