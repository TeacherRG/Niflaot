#!/usr/bin/env python3
"""Сидур «Теилат Ашем» — Шахарит, Минха, Маарив и Биркат ґа-мазон: только слова молитвы.

Источник — выгрузка Sefaria «Weekday Siddur Chabad» (Wikisource), `public/reading/siddur/Weekday Siddur Chabad - he - merged.json`.
В ней в строки молитвы вписаны указания мелким шрифтом (`<small>`: законы, «בעשי״ת», «אמן», «חזן:», номера), заголовки без огласовок
(«ברכת הגומל», «קדיש יתום») и пометки (кетив «לא כ'», «(פב״פ)»). Здесь остаётся только текст, который произносят:
- из `<small>` — только огласованные куски от 4 слов (Кдуша, «Анену», «Модим де-Рабанан», «Авину малкену», «Барух шем…»);
- вне `<small>` — слова с огласовками (и «י״ה בו״ה» в «Ле-шем ихуд»);
- `<br>` — новая строка, без тегов, без «|», лишних пробелов и пустых скобок.

Маарив в выгрузке — один список без разделов: разделы — по началу молитв (`MAARIV`, номера строк выгрузки).

Запуск: python3 scripts/build-siddur.py → public/reading/siddur/<молитва>-he.json (shacharit, hallel, mincha, maariv, bedtime, birkat-hamazon)
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'public/reading/siddur/Weekday Siddur Chabad - he - merged.json'
OUT_DIR = ROOT / 'public/reading/siddur'

# раздел: (путь в выгрузке, название, первая строка, конец — строки выгрузки [от, до); без них — весь список)
SHACHARIT = [(('Shacharit', k), t, None, None) for k, t in [
    ('Upon Arising', 'השכמת הבוקר'),
    ('Morning Blessings', 'ברכות השחר'),
    ('Morning Prayer', 'תפילת שחרית'),
    ('Kaddish DeRabbanan', 'קדיש דרבנן'),
    ('Hodu', 'הודו'),
    ('Pesukei Dezimra', 'פסוקי דזמרה'),
    ('Blessings of the Shema', 'ברכות קריאת שמע'),
    ('The Amidah', 'תפילת העמידה'),
    ('Tachnun', 'תחנון'),
    ('Torah Reading', 'קריאת התורה'),
    ('Ashrei Uva LeZion', 'אשרי ובא לציון'),
    ('Song of the Day', 'שיר של יום'),
    ("Mourner's Kaddish", 'קדיש יתום'),
    ('Kaveh', 'קווה'),
    ('Aleinu', 'עלינו לשבח'),
]]
MINCHA = [(('Mincha', k), t, None, None) for k, t in [
    ('Korbanot', 'קרבנות'),
    ('Ashrei', 'אשרי'),
    ('Amidah', 'תפילת העמידה'),
    ('Tachanun', 'תחנון'),
    ('Aleinu', 'עלינו לשבח'),
]]
MAARIV = [(('Maariv',), t, a, b) for t, a, b in [
    ('והוא רחום', 0, 3),
    ('ברכות קריאת שמע', 3, 16),
    ('תפילת העמידה', 16, 58),
    ('קדיש שלם', 58, 63),
    ('ויהי נועם', 63, 67),
    ('עלינו לשבח', 67, 74),
]]
BIRKAT = [(('Blessings', 'Birkat HaMazon'), t, a, b) for t, a, b in [
    ('על נהרות בבל', 0, 3),
    ('שיר המעלות', 3, 7),
    ('מים אחרונים', 7, 11),
    ('זימון', 11, 17),
    ('ברכת המזון', 17, 33),
]] + [(('Blessings', 'Berakha Acharona'), t, a, b) for t, a, b in [
    # после Биркат ґа-мазон — «Мейн шалош» и «Боре нефашот» (владелец, 09.12.2026); указания выгрузки (0, 14) — пометками;
    # что съели (хлеб из пяти злаков, вино, плоды семи видов) — пометкой у своей вставки, выбирает читатель; Рош ходеш и
    # Хол ґа-моэд — по календарю. Вставок Шабата и Йом Това в будничном сидуре выгрузки нет.
    ('ברכה מעין שלש', 0, 14),
    ('בורא נפשות', 14, 16),
]]
# «Криат Шма аль ґа-мита» — Шма перед сном (владелец, 02.12.2026: «после Маарива»; «молитвы по буквам Имени — после Видуя,
# указания для мужа и жены — перед Ґа-мапиль»). Не берём из выгрузки: 22 — молитва о полуночном вставании. Порядок — как в
# выгрузке. 14–17 и 24 в выгрузке без огласовок — огласовки проекта (`BEDTIME_TEXT`), 23 — указание мелким шрифтом → пометка.
BEDTIME = [(('Bedtime Shema',), t, a, b) for t, a, b in [
    ('הריני מוחל', 0, 1),
    ('השכיבנו', 1, 2),
    ('קריאת שמע', 2, 7),
    ('יושב בסתר', 7, 9),
    ('וידוי', 9, 14),
    ('יהי רצון — אותיות השם', 14, 18),
    ('אנא בכח', 18, 19),
    ('תהלים', 19, 21),
    ('גד גדוד', 21, 22),
    ('לבני זוג', 23, 25),
    ('המפיל', 25, 26),
]]
# Галель (владелец, 06.12.2026: «добавь раздел Галель в сидур по тем же принципам»): выгрузка `Hallel`, строки 0–24. Не берём:
# 25–27 — указания о Кадише и чтении Торы после Галеля (порядок — переходами на странице). 22–24 — «יש נוהגין לומר בר״ח» (владелец,
# 10.12.2026: «после Галеля есть ещё строчки — ве-Авраґам закен»): только в Рош ходеш (`ITEM_CONDS`), указание — пометкой ⟦rc-custom⟧
# (всё — 3 раза), «זבדיה…» в выгрузке без огласовок — огласовки проекта (`HALLEL_TEXT`, раввином не проверено).
# 0 — когда Галель полный и что в другие дни благословляет хазан → пометка ⟦hallel-days⟧; 4 и 7 «בראש חודש ובחוה״מ פסח מדלגין» —
# в половинный Галель начала Теґилим 115 и 116 не говорят → ⟦?!halfhallel⟧ (`ITEM_CONDS`); «אודך…», «ברוך הבא…» — каждый стих 2 раза
# (в выгрузке — мелким шрифтом начало стиха после него) → ⟦x2⟧.
HALLEL = [(('Hallel',), t, a, b) for t, a, b in [
    ('ברכת ההלל', 0, 4),
    ('לא לנו', 4, 11),
    ('תהלים קיח', 11, 21),
    ('יהללוך', 21, 22),
    ('ואברהם זקן', 23, 25),
]]
HALLEL_TEXT = {
    # в выгрузке — буквы-лигатуры (U+FB31 «בּ»…): разложить
    23: 'וְאַבְרָהָם זָקֵן בָּא בַּיָּמִים וַייָ בֵּרַךְ אֶת־אַבְרָהָם בַּכֹּל:',
    24: 'זְבַדְיָה יִשְׁמְרֵנִי וִיחַיֵּנִי, כֵּן יְהִי רָצוֹן מִלְּפָנֶיךָ, אֱלֹהִים חַיִּים וּמֶלֶךְ עוֹלָם אֲשֶׁר בְּיָדוֹ נֶפֶשׁ כָּל חָי. אָמֵן:',
}
# Зажигание ханукальных свечей (владелец, 06.12.2026: «после Галеля — благословения на зажигание ханукальных свечей по традиции Хабад»):
# выгрузка `Chanukah`, строки 0–4 (нусах «Теилат Ашем»: «לְהַדְלִיק נֵר חֲנֻכָּה», после зажигания — «הַנֵּרוֹת הַלָּלוּ»; «Маоз цур» в нём нет).
# 0 — указание (какие благословения, где ставить, порядок свечей) → пометка ⟦chanukah-how⟧; 3 — «שהחיינו» только в первый вечер → ⟦?chanukah1⟧.
CHANUKAH = [(('Chanukah',), 'הדלקת נרות חנוכה', 0, 5)]
# Мусаф Рош ходеш (владелец, 10.12.2026: «добавь в сидур после Галеля Мусаф Рош ходеш»): выгрузка `Rosh Chodesh`, строки 0–30 —
# хаци кадиш, Амида Мусафа, полный кадиш. Амида — как в Шахарите (пометки, вставки по календарю, Кдуша и Модим де-рабанан — свёрнуты).
# 17 «בימי מתתיהו» — в выгрузке без указания (оно у строки 16) → ⟦chanukah⟧; «ולכפרת פשע» в високосный год — в выгрузке нет, вставляет
# `MUSAF_LEAP` (сидур Хабада: «בשנת העיבור עד ר״ח ניסן»; раввином не проверено).
# Тфилин Рабейну Там (владелец, 10.12.2026: «по обычаю Хабада перед Мусафом Рош ходеш надевают тфилин Рабейну Там… обычно — после
# Алейну»): выгрузка `Shacharit/Rabbenu Tam`, строки 0–6. 0 — указание (без благословения, Шма; «יש נוהגין» — ещё «Кадеш» и «Ве-ґая
# ки йевиаха») → пометки ⟦rt-how⟧ и ⟦rt-kadesh⟧; 6 — обе главы (Шмот 13:1–16) одной строкой — делится на две у «וְהָיָה כִּי־יְבִאֲךָ».
RABBEINU_TAM = [(('Shacharit', 'Rabbenu Tam'), t, a, b) for t, a, b in [
    ('קריאת שמע', 0, 6),
    ('קדש והיה כי יביאך', 6, 7),
]]
# Тфилат ґа-дерех (владелец, 10.12.2026: «допиши тфилат ґа-дерех»): выгрузка `Blessings/The Travelers' Prayer`, строки 0–1. 0 — указание
# (когда говорят; в другие дни пути — каждое утро, концовка без Имени) → пометка ⟦derech-how⟧; «אם דעתו לחזור מיד» → ⟦derech-return⟧;
# текст — `DERECH_TEXT` (огласовки выгрузки поправлены: מִלְּפָנֶיךָ, תְּפִלַּת כָּל־פֶּה, תְּפִלָּה).
DERECH = [(('Blessings', "The Travelers' Prayer"), 'תפלת הדרך', 0, 2)]
DERECH_TEXT = ('<b>יְהִי</b> רָצוֹן מִלְּפָנֶיךָ יְיָ אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ, שֶׁתּוֹלִיכֵנוּ לְשָׁלוֹם וְתַצְעִידֵנוּ לְשָׁלוֹם וְתַדְרִיכֵנוּ לְשָׁלוֹם '
               'וְתִסְמְכֵנוּ לְשָׁלוֹם, וְתַגִּיעֵנוּ לִמְחוֹז חֶפְצֵנוּ לְחַיִּים וּלְשִׂמְחָה וּלְשָׁלוֹם ⟦derech-return⟧ וְתַחְזִירֵנוּ לְשָׁלוֹם, '
               'וְתַצִּילֵנוּ מִכַּף כָּל־אוֹיֵב וְאוֹרֵב וְלִסְטִים וְחַיּוֹת רָעוֹת בַּדֶּרֶךְ וּמִכָּל־פּוּרְעָנִיּוֹת הַמִּתְרַגְּשׁוֹת וּבָאוֹת לְעוֹלָם. '
               'וְתִשְׁלַח בְּרָכָה בְּכָל־מַעֲשֵׂה יָדֵינוּ, וְתִתְּנֵנִי לְחֵן וּלְחֶסֶד וּלְרַחֲמִים בְּעֵינֶיךָ וּבְעֵינֵי כָל־רוֹאֵינוּ, '
               'וְתִגְמְלֵנוּ חֲסָדִים טוֹבִים וְתִשְׁמַע קוֹל תְּפִלָּתֵנוּ כִּי אַתָּה שׁוֹמֵעַ תְּפִלַּת כָּל־פֶּה: בָּרוּךְ אַתָּה יְיָ, שׁוֹמֵעַ תְּפִלָּה:')
MUSAF_AMIDAH = 'תפילת מוסף'
MUSAF = [(('Rosh Chodesh',), t, a, b) for t, a, b in [
    ('חצי קדיש', 0, 2),
    (MUSAF_AMIDAH, 2, 26),
    ('קדיש שלם', 26, 31),
]]
MUSAF_LEAP = ('וְלִסְלִיחַת עָוֹן', 'וְלִסְלִיחַת עָוֹן ⟦?leap⟧⟦leap⟧ וּלְכַפָּרַת פָּשַׁע⟦/⟧')
# огласовки проекта (02.12.2026, раввином не проверено): в выгрузке эти строки без огласовок. Имя — как везде в сидуре (יְיָ),
# Имена, о буквах которых речь, — словами «הֲוָיָ״ה», «אַדְנוּ״ת» (не «אדני»: транслит прочёл бы Имя), буквы — названиями (יוּ״ד, אָלֶ״ף…); «ע״י» — «עַל יְדֵי».
_LETTER = ('וְאִם חָטָאתִי, עָוִיתִי, פָּשַׁעְתִּי לְפָנֶיךָ, וּפָגַמְתִּי בְּאוֹת {a} {of} הַגָּדוֹל הֲוָיָ״ה בְּבִטּוּל {mitzva}, '
           'וּבְאוֹת {b} שֶׁל {adni}, וְנִתְחַיַּבְתִּי {court}הַצֶּדֶק {death} אוֹ כַּיּוֹצֵא {bo}, הֲרֵינִי מְקַבֵּל עָלַי {death}, '
           'וַהֲרֵינִי כְּאִלּוּ {done} עַל יְדֵי אוֹת {b} שֶׁל {adni2} בְּבֵית דִּין הַגָּדוֹל שֶׁבִּירוּשָׁלַיִם, עַל דְּבַר כְּבוֹד שְׁמֶךָ:')
BEDTIME_TEXT = {
    14: 'יְהִי רָצוֹן מִלְּפָנֶיךָ יְיָ אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ, שֶׁאִם חָטָאתִי, עָוִיתִי, פָּשַׁעְתִּי לְפָנֶיךָ, וּפָגַמְתִּי '
        'בְּאוֹת יוּ״ד שֶׁל שִׁמְךָ הַגָּדוֹל הֲוָיָ״ה בְּבִטּוּל קְרִיאַת שְׁמַע, וּבְאוֹת אָלֶ״ף שֶׁל אַדְנוּ״ת, וְנִתְחַיַּבְתִּי בְּבֵית דִּינְךָ '
        'הַצֶּדֶק סְקִילָה אוֹ כַּיּוֹצֵא בָהּ, הֲרֵי אֲנִי מְקַבֵּל עָלַי סְקִילָה, וַהֲרֵינִי כְּאִלּוּ נִסְקַלְתִּי עַל יְדֵי אוֹת אָלֶ״ף '
        'שֶׁל שֵׁם אַדְנוּ״ת בְּבֵית דִּין הַגָּדוֹל שֶׁבִּירוּשָׁלַיִם, עַל דְּבַר כְּבוֹד שְׁמֶךָ:',
    15: _LETTER.format(a='הֵ״א רִאשׁוֹנָה', of='שֶׁל שִׁמְךָ', mitzva='תְּפִלִּין', b='דָּלֶ״ת', adni='אַדְנוּ״ת', adni2='אַדְנוּ״ת',
                       court='בְּדִינְךָ ', death='שְׂרֵפָה', bo='בָהּ', done='נִשְׂרַפְתִּי'),
    16: _LETTER.format(a='וָא״ו', of='שֶׁל שִׁמְךָ', mitzva='צִיצִית', b='נוּ״ן', adni='שִׁמְךָ אַדְנוּ״ת', adni2='אַדְנוּ״ת',
                       court='לְפָנֶיךָ בְּדִינְךָ ', death='הֶרֶג', bo='בוֹ', done='נֶהֱרַגְתִּי'),
    17: _LETTER.format(a='הֵ״א אַחֲרוֹנָה', of='שֶׁבְּשִׁמְךָ', mitzva='תְּפִלָּה', b='יוּ״ד', adni='אַדְנוּ״ת', adni2='אַדְנוּ״ת',
                       court='בְּדִינְךָ ', death='חֶנֶק', bo='בוֹ', done='נֶחֱנַקְתִּי'),
    # 23 — указание мелким шрифтом: пометка ⟦couple⟧ и сам «Мизмор ле-Давид» (в выгрузке — «מזמור לדוד ה׳ רועי וכו׳»)
    23: '⟦couple⟧<br>{psalm23}',
    # «лахаш» Зоґара; «(ולחפיא ליה לרישיה ולאתתיה עד שעתא חדא)» — указание, оно в пометке
    24: 'עֲטִיפָא בְּקִיטְפָא אִזְדַּמְנַת, שְׁרֵי שְׁרֵי, לָא תֵיעוּל וְלָא תִינְפּוֹק, לָא דִּידָךְ וְלָא בְּעַדְבָךְ, תּוּב תּוּב, '
        'יַמָּא אַרְגִּישַׁת, גַּלְגַּלּוֹי לָךְ קָרָאן, בְּחוּלָקָא קַדִּישָׁא אֲחִידְנָא, בִּקְדֻשָּׁה דְּמַלְכָּא אִתְעַטַּפְנָא:',
}


def psalm23() -> str:
    """Теґилим 23 из «Святого чтения»: без знаков кантилляции, Имя — יְיָ, «׃» — «:»"""
    verses = json.loads((ROOT / 'public/reading/tehillim/23.json').read_text(encoding='utf-8'))['v']
    out = []
    for v in verses:
        v = re.sub('[\u0591-\u05AF\u05BD]', '', v).replace(' ׀', '').replace('׀', '').replace('׃', ':')
        out.append(v.replace('יְהוָה', 'יְיָ'))
    return ' '.join(out)


# «Ана бе-хоах»: у каждой строки — её первые буквы (в выгрузке — мелким шрифтом после строки; владелец, 02.12.2026: «возле
# каждой строчки напиши рашей тевот») → пометка ⟦anbN⟧ в конце строки (`siddur.note.anbN`)
ANA = ['אב״ג ית״ץ', 'קר״ע שט״ן', 'נג״ד יכ״ש', 'בט״ר צת״ג', 'חק״ב טנ״ע', 'יג״ל פז״ק', 'שק״ו צי״ת']


def ana_marks(raw: str) -> str:
    return re.sub(r'<small>\s*([^<]*?)\s*</small>',
                  lambda m: f' ⟦anb{ANA.index(m.group(1)) + 1}⟧ ' if m.group(1) in ANA else m.group(0), raw)
# названия разделов на языках сайта (меню «Разделы» и подзаголовок раздела); иврит — сам заголовок
TITLES = {
    'השכמת הבוקר': ('При пробуждении · Модэ ани', 'Upon Arising · Modeh Ani', 'Beim Aufstehen · Mode ani'),
    'ברכות השחר': ('Утренние благословения', 'Morning Blessings', 'Morgensegen'),
    'תפילת שחרית': ('Перед молитвой · Корбанот', 'Before Prayer · Korbanot', 'Vor dem Gebet · Korbanot'),
    'קדיש דרבנן': ('Кадиш де-Рабанан', 'Kaddish deRabbanan', 'Kaddisch de-Rabbanan'),
    'הודו': ('Ґоду', 'Hodu', 'Hodu'),
    'פסוקי דזמרה': ('Псукей де-зимра', 'Pesukei deZimra', 'Pessukej de-Simra'),
    'ברכות קריאת שמע': ('Благословения Шма', 'Blessings of the Shema', 'Segenssprüche des Schma'),
    'תפילת העמידה': ('Амида', 'Amidah', 'Amida'),
    'תחנון': ('Таханун', 'Tachanun', 'Tachanun'),
    'קריאת התורה': ('Чтение Торы', 'Torah Reading', 'Toralesung'),
    'אשרי ובא לציון': ('Ашрей и «У-ва ле-Цион»', 'Ashrei and Uva LeZion', 'Aschrej und Uwa le-Zion'),
    'שיר של יום': ('Песнь дня', 'Song of the Day', 'Lied des Tages'),
    'קדיש יתום': ('Кадиш скорбящих', "Mourner's Kaddish", 'Kaddisch der Trauernden'),
    'קווה': ('Кавэ', 'Kaveh', 'Kawe'),
    'עלינו לשבח': ('Алейну', 'Aleinu', 'Alejnu'),
    'קרבנות': ('Корбанот', 'Korbanot', 'Korbanot'),
    'אשרי': ('Ашрей', 'Ashrei', 'Aschrej'),
    'והוא רחום': ('Ве-ґу рахум', 'Vehu Rachum', 'We-hu rachum'),
    'קדיש שלם': ('Полный кадиш', 'Full Kaddish', 'Ganzer Kaddisch'),
    'ויהי נועם': ('Ви-ґи ноам', 'Vihi Noam', 'Wihi noam'),
    'על נהרות בבל': ('«Ал наґарот Бавель» — в дни Тахануна', 'Al Naharot Bavel — on days with Tachanun', 'Al naharot Bawel — an Tagen mit Tachanun'),
    'שיר המעלות': ('«Шир ґа-маалот» — в дни без Тахануна', 'Shir Hamaalot — on days without Tachanun', 'Schir ha-maalot — an Tagen ohne Tachanun'),
    'מים אחרונים': ('Маим ахроним', 'Mayim Acharonim', 'Majim acharonim'),
    'זימון': ('Зимун', 'Zimun', 'Simun'),
    'ברכת המזון': ('Биркат ґа-мазон', 'Birkat Hamazon', 'Birkat ha-Mason'),
    'ברכה מעין שלש': ('Мейн шалош · «Аль ґа-михья»', 'Me\'ein Shalosh · Al Hamichyah', 'Me\'ejn schalosch · Al ha-michja'),
    'בורא נפשות': ('Боре нефашот', 'Borei Nefashot', 'Bore nefaschot'),
    'מבצע תפילין': ('Мивца тфилин · благословения Торы, тфилин, Шма', 'Mivtza Tefillin · Torah blessings, tefillin, Shema',
                    'Mivza Tefillin · Segen über die Tora, Tefillin, Schma'),
    'תפילה קצרה': ('Короткая Амида · «Ґавинейну»', 'Short Amidah · Havinenu', 'Kurze Amida · Hawinenu'),
    'הריני מוחל': ('«Рибоно шель олам» · прощаю всех', 'Ribono shel Olam · I forgive everyone', 'Ribono schel Olam · ich vergebe allen'),
    'השכיבנו': ('Ґашкивейну', 'Hashkiveinu', 'Haschkiwenu'),
    'קריאת שמע': ('Шма Исраэль', 'Shema Yisrael', 'Schma Jisrael'),
    'יושב בסתר': ('«Яалзу хасидим» · «Йошев бе-сетер»', 'Yaalzu Chassidim · Yoshev Beseter', 'Jaalsu Chassidim · Joschew be-Sseter'),
    'וידוי': ('Видуй · «Ашамну»', 'Viduy · Ashamnu', 'Widuj · Aschamnu'),
    'אנא בכח': ('Ана бе-хоах', 'Ana Bechoach', 'Ana be-Choach'),
    'תהלים': ('Теґилим 51 и 121', 'Tehillim 51 and 121', 'Tehillim 51 und 121'),
    'גד גדוד': ('«Гад гедуд» и стихи — каждый 3 раза', 'Gad Gedud and verses — each 3 times', 'Gad Gedud und Verse — jeder 3-mal'),
    'יהי רצון — אותיות השם': ('«Йеґи рацон» — по буквам Имени', 'Yehi Ratzon — the letters of the Name',
                              'Jehi Razon — die Buchstaben des Namens'),
    'לבני זוג': ('Для супругов', 'For a married couple', 'Für Eheleute'),
    'המפיל': ('Ґа-мапиль', 'Hamapil', 'Ha-Mapil'),
    'הדלקת נרות חנוכה': ('Зажигание ханукальных свечей', 'Lighting the Chanukah candles', 'Anzünden der Chanukka-Lichter'),
    'ברכת ההלל': ('Благословение · Теґилим 113–114', 'Blessing · Tehillim 113–114', 'Segen · Tehillim 113–114'),
    'לא לנו': ('Теґилим 115–117', 'Tehillim 115–117', 'Tehillim 115–117'),
    'תהלים קיח': ('Теґилим 118 · «Ґоду»', 'Tehillim 118 · Hodu', 'Tehillim 118 · Hodu'),
    'יהללוך': ('«Йеґалелуха» — благословение в конце', 'Yehalelucha — the closing blessing', 'Jehalelucha — der Schlusssegen'),
    'תפלת הדרך': ('Тфилат ґа-дерех — молитва в дорогу', "Tefilat HaDerech — the Traveler's Prayer", 'Tefilat ha-Derech — Reisegebet'),
    'קדש והיה כי יביאך': ('«Кадеш» и «Ве-ґая ки йевиаха» — по обычаю', 'Kadesh and Vehaya ki yeviacha — by custom', 'Kadesch und Wehaja ki jewiacha — nach Brauch'),
    'ואברהם זקן': ('«Ве-Авраґам закен» — в Рош ходеш', 'Ve-Avraham zaken — on Rosh Chodesh', 'We-Awraham saken — an Rosch Chodesch'),
    'הוצאת ספר תורה': ('Вынос свитка Торы', 'Taking out the Torah', 'Aushebung der Tora'),
    'ברכות התורה': ('Благословения до и после чтения', 'Blessings before and after the reading', 'Segen vor und nach der Lesung'),
    'הגבהה': ('Поднятие свитка', 'Raising the Torah', 'Hochheben der Tora'),
    'חצי קדיש': ('Хаци кадиш', 'Half Kaddish', 'Halber Kaddisch'),
    'תפילת מוסף': ('Амида Мусафа · Рош ходеш', 'Musaf Amidah · Rosh Chodesh', 'Musaf-Amida · Rosch Chodesch'),
    'ברכות בהתגלות משיח': ('Благословения при раскрытии Машиаха', 'Blessings upon the revelation of Moshiach', 'Segenssprüche bei der Offenbarung des Moschiach'),
    'בריך רחמנא': ('Брих рахамана · коротко после хлеба', 'Brich Rachamana · short blessing after bread', 'Brich Rachamana · kurz nach dem Brot'),
}
PRAYERS = {'shacharit': SHACHARIT, 'hallel': HALLEL, 'rabbeinu-tam': RABBEINU_TAM, 'musaf': MUSAF, 'chanukah': CHANUKAH, 'mincha': MINCHA, 'maariv': MAARIV, 'bedtime': BEDTIME, 'tefilat-haderech': DERECH, 'birkat-hamazon': BIRKAT}
# сокращения без огласовок, которые произносят
KEEP_BARE = {'י״ה', 'בו״ה'}
MIN_SMALL_RUN = 4

# Амида: указания мелким шрифтом выгрузки (без огласовок) → пометки ⟦ключ⟧; текст пометки — на языке сайта (`siddur.note.<ключ>`),
# на странице она мелкая и не входит в подсветку. Только в разделах «תפילת העמידה».
AMIDAH = 'תפילת העמידה'
NOTES = {
    'בעשי״ת': 'aseret',
    'בקיץ': 'summer',
    'בחורף': 'winter',
    'כשהש״ץ חוזר הש״ע אומרים זה:': 'kedusha',
    'בתענית צבור אומר הש״ץ כאן עננו': 'aneinu-chazan',
    'בתענית צבור יאמר כאן': 'aneinu',
    'בראש חודש ובחול המועד אומרים:': 'yaale',
    'בראש חדש:': 'rosh-chodesh',
    'בחוה״מ פסח:': 'pesach',
    'בחוה״מ סוכות:': 'sukkot',
    'מודים דרבנן': 'modim-drabbanan',
    'בחנוכה ופורים אומרים כאן ועל הנסים:': 'al-hanisim',
    'בחנוכה אומרים כאן ועל הנסים:': 'al-hanisim',
    'לחנוכה—': 'chanukah',
    'לפורים—': 'purim',
    'לשליח ציבור:': 'chazan',
    'בתענית ציבור אומר השליח ציבור:': 'fast-chazan',
    'אמן': 'amen',
    '(בתשעה באב אומרים כאן נחם)': 'nachem-here',
    'במנחת תשעה באב:': 'nachem',
    'במוצאי שבת ויום טוב אומרים:': 'havdalah',
    # Биркат ґа-мазон
    'בראש חודש—': 'rc-hr',
    'בסוכות—': 'sukkot-hr',
    'ביום שמתפללים בו מוסף —': 'musaf',
    # «Мейн шалош»
    'על חמשת מיני דגן—': 'ms-grain',
    'על היין—': 'ms-wine',
    'על פירות משבעת המינים—': 'ms-fruit',
    'בראש חודש ובחוה״מ—': 'yaale-ms',
    'בחוה״מ פסח—': 'pesach-ms',
    'בחוה״מ סוכות—': 'sukkot-ms',
}
# стихи, которые говорят трижды (в выгрузке — один раз, без указания): начало Маарива — «ה׳ צבאות עמנו», «ה׳ צבאות אשרי»,
# «ה׳ הושיעה» — каждый 3 раза (сидур Хабада; владелец, 02.12.2026); начало стиха — как в тексте выгрузки
_THREE = ['יְיָ צְבָאוֹת עִמָּנוּ', 'יְיָ צְבָאוֹת, אַשְׁרֵי', 'יְיָ הוֹשִׁיעָה, הַמֶּלֶךְ']
# «ה׳ צבאות עמנו», «ה׳ צבאות אשרי», «ה׳ הושיעה» — трижды: в начале Маарива и после «Питум ґа-кторет» в Шахарите и Минхе
# (владелец, 08.12.2026); в «Ґоду» Псукей де-зимра — один раз
TRIPLE = {('maariv', 'והוא רחום'): _THREE, ('shacharit', 'תפילת שחרית'): _THREE, ('mincha', 'קרבנות'): _THREE}
# длинные указания — по началу
NOTE_PREFIX = {'בחנוכה ופורים אומרים כאן ועל הנסים': 'al-hanisim'}
# начало благословения Амиды — выделенные слова выгрузки → ⟦b<номер>⟧ (номер и название — `siddur.note.b<номер>`)
BLESSINGS = {
    'ברוך': 'b1', 'אתה גבור': 'b2', 'אתה קדוש': 'b3', 'אתה חונן': 'b4', 'השיבנו': 'b5', 'סלחלנו': 'b6', 'ראה נא': 'b7',
    'רפאנו': 'b8', 'ברך עלינו': 'b9', 'תקע': 'b10', 'השיבה': 'b11', 'ולמלשינים': 'b12', 'עלהצדיקים': 'b13', 'ולירושלם': 'b14',
    'אתצמח': 'b15', 'שמע קולנו': 'b16', 'רצה': 'b17', 'מודים': 'b18', 'שים': 'b19', 'אלהי': 'after', 'ראשי': 'bmusaf',
}
MARK = re.compile(r'⟦[a-z0-9-]+⟧')

# Отдельные молитвы во всех разделах (владелец, 25.11.2026: «все отдельные молитвы отделить линией и заглавной буквой, как брахот
# Амиды, и подписать: Кадиш, Таханун…»): выделенное начало строки выгрузки → ⟦p⟧ (черта и большая первая буква); известные
# молитвы — ⟦pr-<ключ>⟧ (ещё и подпись `siddur.p.<ключ>`). Продолжения внутри Кадиша и Алейну — без черты.
CONTINUE = ('תתקבל', 'יהא שלמא', 'עשה שלום', 'על ישראל ועל רבנן', 'ועלכן')
PRAYER_NAMES = [
    ('מודה אני', 'modeh-ani'), ('מהטבו', 'mah-tovu'), ('מה טבו', 'mah-tovu'), ('אדון עולם', 'adon-olam'),
    ('אנא בכח', 'ana-bekoach'), ('הודו ליי', 'hodu'), ('ברוך שאמר', 'baruch-sheamar'), ('אשרי יושבי', 'ashrei'),
    ('אז ישיר', 'az-yashir'), ('אז ישירמשה', 'az-yashir'), ('ישתבח', 'yishtabach'), ('ברכו אתיי', 'barchu'),
    ('שמע ישראל', 'shema'), ('אשמנו', 'vidui'), ('אבינו מלכנו', 'avinu-malkenu'), ('ובא לציון', 'uva-letzion'),
    ('אין כאלהינו', 'ein-keloheinu'), ('עלינו לשבח', 'aleinu'),
]


def prayer_start(m: re.Match, raw: str) -> str:
    """Выделенное начало строки → ⟦p⟧, кроме продолжений Кадиша и Алейну и заголовков без огласовок («קדיש יתום»)."""
    rest = bare(raw[m.start(2):])
    if rest.startswith(CONTINUE) or not any(vocalized(w) for w in m.group(2).split()):
        return m.group(1) + m.group(2)
    return f'{m.group(1)}⟦p⟧ {m.group(2)}'


def bare_start(line: str) -> str:
    return bare(MARK.sub(' ', re.sub(r'⟦[^⟧]*⟧', ' ', line)))


def kaddish_kind(lines: list[str], k: int) -> str:
    """Вид Кадиша по его продолжению: «תתקבל» — полный, «על ישראל ועל רבנן» — де-рабанан, «יהא שלמא» — скорбящих, иначе — хаци."""
    kind = 'kaddish-half'
    for line in lines[k + 1:k + 5]:
        b = bare_start(line)
        if line.startswith('⟦p') :
            break
        if b.startswith('תתקבל'):
            return 'kaddish-full'
        if b.startswith('על ישראל ועל רבנן'):
            return 'kaddish-drabbanan'
        if b.startswith('יהא שלמא'):
            kind = 'kaddish-yatom'
    return kind


# абзацы Шма, не выделенные в выгрузке (владелец, 25.11.2026: «выделить большой буквой ואהבת, והיה, ויאמר»)
PARAGRAPHS = ('ואהבת את',)
def name_prayers(lines: list[str]) -> list[str]:
    """⟦p⟧ у известных молитв → ⟦pr-<ключ>⟧; невыделенные абзацы Шма → ⟦p⟧."""
    out = [f'⟦p⟧ {line}' if not line.startswith('⟦') and bare_start(line).startswith(PARAGRAPHS) else line for line in lines]
    for k, line in enumerate(out):
        if not line.startswith('⟦p⟧'):
            continue
        b = bare_start(line)
        key = 'kaddish' if b.startswith('יתגדל') else next((v for o, v in PRAYER_NAMES if b.startswith(o)), None)
        if key == 'kaddish':
            key = kaddish_kind(out, k)
        if key:
            out[k] = f'⟦pr-{key}⟧' + line[len('⟦p⟧'):]
    return out

# Условия вставок: ⟦?усл⟧ … ⟦/⟧ — текст говорят, только когда условие выполнено (⟦?!усл⟧ — когда нет); страница решает по календарю
# (`src/core/siddurDay.ts`: aseret, tal / geshem, bracha / matar, fast, av9, rc, pesach, sukkot, yaale, chanukah, purim, hanisim,
# havdalah; chazan — только хазан при повторении, читателю не показывается). Строка, которая начинается с такой пометки, — вся вставка.
LINE_COND = {'aseret': 'aseret', 'aneinu-chazan': 'chazan', 'aneinu': 'fast', 'yaale': 'yaale', 'al-hanisim': 'hanisim',
             'chanukah': 'chanukah', 'purim': 'purim', 'chazan': 'chazan', 'fast-chazan': 'chazan', 'nachem': 'av9',
             'havdalah': 'havdalah', 'rc-hr': 'rc', 'sukkot-hr': 'sukkot',
             'yaale-ms': 'yaale', 'pesach-ms': 'pesach', 'sukkot-ms': 'sukkot'}
YAALE = {'rosh-chodesh': 'rc', 'pesach': 'pesach', 'sukkot': 'sukkot'}


def conditions(line: str) -> str:
    """Строка Амиды с пометками → с условиями вставок (что говорят только летом / зимой, в Десять дней раскаяния, в пост…)."""
    # 2-е благословение: «летом — מוריד הטל: зимой — משיב הרוח ומוריד הגשם:»
    line = re.sub(r'⟦summer⟧ ([^⟦]*?:) ⟦winter⟧ ([^⟦]*?:)', r'⟦?tal⟧⟦summer⟧ \1⟦/⟧ ⟦?geshem⟧⟦winter⟧ \2⟦/⟧', line)
    # 9-е благословение: «ותן летом — ברכה (зимой — טל ומטר לברכה)»
    line = re.sub(r'⟦summer⟧ (\S+) \(⟦winter⟧ ([^)]*)\)', r'⟦?bracha⟧⟦summer⟧ \1⟦/⟧ ⟦?matar⟧⟦winter⟧ \2⟦/⟧', line)
    # Десять дней раскаяния — замена: «האל (המלך) הקדוש», «מלך אוהב צדקה ומשפט: (המלך המשפט:)», «עשה שלום (השלום)»
    def aseret(m: re.Match) -> str:
        words = m.group(1).split(' ')
        n = 4 if 'משפט' in bare(m.group(2)) else 1
        return ' '.join(words[:-n]) + f' ⟦?!aseret⟧{" ".join(words[-n:])}⟦/⟧ ⟦?aseret⟧⟦aseret⟧ {m.group(2)}⟦/⟧'
    line = re.sub(r'^(.*?) \(⟦aseret⟧ ([^)]*)\)', aseret, line)
    # «Яале ве-яво»: «ביום — Рош ходеш: ראש החדש הזה. Песах: חג המצות הזה. Суккот: חג הסכות הזה.»
    line = re.sub(r'⟦(rosh-chodesh|pesach|sukkot)⟧ ([^.⟦]*\.)', lambda m: f'⟦?{YAALE[m.group(1)]}⟧⟦{m.group(1)}⟧ {m.group(2)}⟦/⟧', line)
    line = line.replace('⟦nachem-here⟧', '⟦?av9⟧⟦nachem-here⟧⟦/⟧')
    # Биркат ґа-мазон: «מגדל (в день Мусафа — מגדול)»; «Авину малкену»: «חדש (в пост — ברך)»
    line = re.sub(r'(\S+) \(⟦musaf⟧ ([^)]*)\)', r'⟦?!yaale⟧\1⟦/⟧ ⟦?yaale⟧⟦musaf⟧ \2⟦/⟧', line)
    line = re.sub(r'(\S+) \(⟦taanit⟧ ([^)]*)\)', r'⟦?!taanit⟧\1⟦/⟧ ⟦?taanit⟧⟦taanit⟧ \2⟦/⟧', line)
    head = re.match(r'⟦([a-z0-9-]+)⟧', line)
    if head and head.group(1) in LINE_COND:
        line = f'⟦?{LINE_COND[head.group(1)]}⟧{line}⟦/⟧'
    return line


# Вне Амиды (владелец, 25.11.2026: «распространить» календарь): строки выгрузки, которые говорят не каждый день, — по указаниям
# выгрузки (`<small>` перед ними). (молитва, раздел) → [(первая, последняя строка выгрузки в разделе, условие, пометка)];
# условие с «!» — когда условие не выполнено. Пометка — у первой строки (`siddur.note.<ключ>`).
# «Бейт Яаков», «Йеги», «Шир ґа-маалот лулей» — не в Рош ходеш: после Галеля сразу Песнь дня и «Борхи нафши» (владелец, 11.12.2026)
ITEM_CONDS = {
    ('shacharit', 'ברכות השחר'): [(15, 15, '!tishabav', 'not-tishabav')],  # «שעשה לי כל צרכי» — не в 9 Ава
    ('shacharit', 'תפילת שחרית'): [(4, 4, 'tachanun', 'tachanun'), (7, 7, 'tachanun', 'tachanun'),
                                    (19, 19, 'tachanun', 'tachanun'), (31, 31, 'tachanun', 'tachanun')],
    ('shacharit', 'פסוקי דזמרה'): [(16, 16, 'aseret', 'aseret')],  # «שיר המעלות ממעמקים»
    ('shacharit', 'תחנון'): [(1, 33, 'tachanun', 'tachanun'), (10, 30, 'monthu', 'monthu'), (31, 31, 'avinu', 'avinu')],
    ('shacharit', 'קריאת התורה'): [(1, 1, 'erechapayim', 'erechapayim')],
    ('shacharit', 'אשרי ובא לציון'): [(2, 2, 'tachanun', 'tachanun')],  # «למנצח… יענך»
    ('shacharit', 'שיר של יום'): [(1, 1, 'tachanun', 'tachanun'), (2, 4, '!rc', 'not-rc'), *[(2 + 4 * d, 4 + 4 * d, f'day{d}', f'day{d}') for d in range(1, 7)],
                                  (31, 31, 'rc', 'rc'), (34, 34, 'elul', 'elul')],
    ('mincha', 'תחנון'): [(1, 11, 'tachanun', 'tachanun'), (9, 9, 'avinu', 'avinu')],
    ('mincha', 'עלינו לשבח'): [(0, 0, 'elul', 'elul')],
    ('maariv', 'ויהי נועם'): [(1, 2, 'vihinoam', 'vihinoam'), (3, 3, 'motzash', 'motzash')],
    ('birkat-hamazon', 'על נהרות בבל'): [(1, 2, 'tachanun', 'tachanun')],
    # Видуй и молитвы по буквам Имени — как Таханун (владелец, 02.12.2026: «где не читается Таханун, не читать и здесь»):
    # по дню, который наступает (`prayerDay`)
    ('bedtime', 'וידוי'): [(0, 4, 'tachanun', 'tachanun')],
    ('bedtime', 'יהי רצון — אותיות השם'): [(0, 3, 'tachanun', 'tachanun')],
    ('birkat-hamazon', 'שיר המעלות'): [(1, 1, '!tachanun', 'no-tachanun')],
    # половинный Галель (Рош ходеш, последние дни Песаха): без Теґилим 115:1–11 и 116:1–11
    # «שהחיינו» — только в первый вечер Хануки
    ('chanukah', 'הדלקת נרות חנוכה'): [(3, 3, 'chanukah1', 'chanukah1')],
    ('hallel', 'לא לנו'): [(1, 1, '!halfhallel', 'half-skip'), (4, 4, '!halfhallel', 'half-skip')],
    # «יש נוהגין לומר בר״ח אחר הלל» — только в Рош ходеш
    ('hallel', 'ואברהם זקן'): [(0, 1, 'rc', 'rc-custom')],
}
# разделы с пометками, как в Амиде (мелкий шрифт → ⟦ключ⟧, условия строк)
NOTE_SECTIONS = {('birkat-hamazon', 'ברכת המזון'), ('birkat-hamazon', 'ברכה מעין שלש'), ('birkat-hamazon', 'בורא נפשות')}
# «Авину малкену» — весь мелким шрифтом, внутри: «בעשרת ימי תשובה:» (כתבנו…) и «[בתענית ציבור … ]» (זכרנו…)
AVINU = {('shacharit', 'תחנון'): 31, ('mincha', 'תחנון'): 9}


def avinu_lines(raw: str) -> list[str]:
    raw = re.sub(r'^\s*<small>|</small>\s*$', '', raw)
    raw = raw.replace('(<small>בתענית ציבור:</small>', '(⟦taanit⟧ ')
    raw = raw.replace('<small>בעשרת ימי תשובה:</small>', '⟦blk-aseret⟧')
    raw = raw.replace('[<small>בתענית ציבור</small>', '⟦blk-taanit⟧')
    out, block, note = [], None, ''
    for part in re.split(r'<br\s*/?>', raw):
        if '⟦blk-' in part:
            block = 'aseret' if 'blk-aseret' in part else 'taanit'
            note = f'⟦{block}⟧ '
            continue
        end = part.rstrip().endswith(']')
        line = clean_line(split_glued(part.replace(']', ' ')) if '<' not in part else part.replace(']', ' '))
        if line:
            line = conditions(line)
            out.append(f'⟦?{block}⟧{note}{line}⟦/⟧' if block else line)
            note = ''
        if end:
            block = None
    return out


def wrap_items(lines: list[str], items: list[int], conds: list[tuple]) -> list[str]:
    """Строки из строк выгрузки [от, до] — в ⟦?усл⟧ … ⟦/⟧; пометка — у первой."""
    out = list(lines)
    for a, b, cond, note in sorted(conds, key=lambda c: (c[1] - c[0]), reverse=False):
        first = True
        for k, j in enumerate(items):
            if a <= j <= b:
                neg = '!' if cond.startswith('!') else ''
                out[k] = f'⟦?{neg}{cond.lstrip("!")}⟧' + (f'⟦{note}⟧ ' if first else '') + out[k] + '⟦/⟧'
                first = False
    return out


def bare(text: str) -> str:
    """Без тегов, огласовок, макафа и невидимых знаков — для сравнения с NOTES и BLESSINGS."""
    text = re.sub(r'<[^>]+>', ' ', text).replace('־', '').replace('͏', '')
    text = re.sub('[\u0591-\u05C7]', '', text)
    return re.sub(r'\s+', ' ', text).strip().rstrip(',')


def note_small(inner: str) -> str:
    """Мелкий шрифт Амиды: указание до первого <br> → пометка, дальше — огласованные куски молитвы."""
    head = bare(re.split(r'<br\s*/?>', inner)[0])
    key = NOTES.get(head) or next((v for k, v in NOTE_PREFIX.items() if head.startswith(k)), None)
    return ' ' + (f'⟦{key}⟧ ' if key else '') + small_runs(inner) + ' '


def mark_blessing(m: re.Match) -> str:
    key = BLESSINGS.get(bare(m.group(1)))
    return (f' ⟦{key}⟧ ' if key else ' ') + m.group(1) + ' '


LETTER = re.compile('[א-ת]')
POINT = re.compile('[ְ-ׇּׁׂ]')


def vocalized(word: str) -> bool:
    return bool(LETTER.search(word)) and bool(POINT.search(word))


def split_glued(text: str) -> str:
    """«זה:שִׁיר», «מלכנו.אָבִֽינוּ» — пробел после знака; «עננועֲנֵֽנוּ» — подпись без огласовок, слитая со словом."""
    for bad, good in TYPOS:  # опечатки — до разбора: слово без огласовок в начале здесь приняли бы за подпись
        text = re.sub(bad, good, text)
    text = re.sub(r'([:.])(?=[א-ת])', r'\1 ', text)
    out = []
    for w in text.split():
        m = re.match('^([א-ת]{2,})(?=[א-ת][֑-ׇ])', w)
        if m and not POINT.search(m.group(1)):
            out += [m.group(1), w[len(m.group(1)):]]
        else:
            out.append(w)
    return ' '.join(out)


def small_runs(text: str) -> str:
    """Из мелкого шрифта — только огласованные куски молитвы от MIN_SMALL_RUN слов."""
    words = split_glued(re.sub(r'<[^>]+>', ' ', text)).split()
    runs, cur = [], []
    for w in words + ['']:
        if w and vocalized(w):
            cur.append(w)
            continue
        if len(cur) >= MIN_SMALL_RUN:
            runs.append(' '.join(cur))
        cur = []
    return ' '.join(runs)


# Опечатки выгрузки (владелец, 30.11.2026: «ошибка в Биркат ґа-мазон — לַמְנַצֵּח»): пропущен патах гнува под ח / ע на конце слова
# после цере / холама. Ищет `check-reading.ts` («патах гнува»).
TYPOS = [
    # Мусаф Рош ходеш: двойное шва в «וְְאֶת» («עולָם» без холама — в `main`, у строки 9)
    ('וְְאֶת־מוּסַף', 'וְאֶת־מוּסַף'),
    # огласовки в выгрузке бывают в разном порядке (дагеш до цере и после) — поэтому классами
    (r'(ל\u05b7מ\u05b0נ\u05b7צ[\u05b5\u05bc]{2}ח)(?![\u0591-\u05C7])', '\\1\u05b7'),
    (r'(שׁוֹמֵֽע)(?![\u0591-\u05C7])', '\\1\u05b7'),
    # «וּבְכוֹרְךָ יִשָֹרָאֵל» (Нишмат / «Эмет ве-яцив»): под ש — камац вместо шва
    ('יִשָֹרָאֵל', 'יִשְֹרָאֵל'),
    # проверка 01.12.2026 (вторая): опечатки выгрузки — коды знаков явно, порядок огласовок как в выгрузке
    # «חוּס וְרַחֵם עָלֵינוּ» — без точки в ו
    (r'(\u05e2\u05b8\u05dc\u05b5\u05d9\u05e0\u05d5)(?![\u0591-\u05C7])', '\\1\u05bc'),
    # Корбанот: «שְׁחִיטָתָן» — без хирика под ח
    ('\u05e9\u05c1\u05b0\u05d7\u05d9\u05d8', '\u05e9\u05c1\u05b0\u05d7\u05b4\u05d9\u05d8'),
    # «פִּתְאֹם» — без шва под ת
    ('\u05e4\u05bc\u05b4\u05ea\u05d0\u05b9\u05dd', '\u05e4\u05bc\u05b4\u05ea\u05b0\u05d0\u05b9\u05dd'),
    # «מִי כָּמֹכָה» — точка син вместо холама над מ
    ('\u05de\u05c2\u05db\u05b8\u05d4', '\u05de\u05b9\u05db\u05b8\u05d4'),
    # «וְאַל תִּטְּשֵׁנוּ מַלְכֵּנוּ» (Авину малкену): без точки ש, без шва под ל
    (r'\u05ea\u05b4\u05d8([\u05bc\u05b0]{2})\u05e9\u05b5', '\u05ea\u05bc\u05b4\u05d8\\1\u05e9\u05c1\u05b5'),
    ('\u05de\u05b7\u05dc\u05db\u05b5\u05bc', '\u05de\u05b7\u05dc\u05b0\u05db\u05b5\u05bc'),
    # «וַהֲבִיאֵנוּ לְשָׁלוֹם» — без точки ש
    ('\u05dc\u05b0\u05e9\u05b8\u05dc\u05d5\u05b9\u05dd', '\u05dc\u05b0\u05e9\u05c1\u05b8\u05dc\u05d5\u05b9\u05dd'),
    # «וּדְבָרְךָ יָשִׂים עַל לִבּוֹ» — без точки син
    ('\u05d9\u05b8\u05e9\u05b4\u05d9\u05dd', '\u05d9\u05b8\u05e9\u05c2\u05b4\u05d9\u05dd'),
    # «Нахем»: «וְהַשּׁוֹמֵמָה» — без точки и дагеша в ש
    ('\u05d4\u05b7\u05e9\u05d5\u05b9\u05de', '\u05d4\u05b7\u05e9\u05c1\u05bc\u05d5\u05b9\u05de'),
    # «נֹשֵׂא עָוֹן» (13 свойств): у ש и холам, и точка шин — читалось «нойшей»
    ('\u05e0\u05e9\u05b5\u05b9\u05c1\u05bd\u05d0', '\u05e0\u05b9\u05e9\u05c2\u05b5\u05bd\u05d0'),
    # «זְכוֹר וְהַבֵּט» (Таханун): у ז и כ нет огласовок — split_glued принимал «זכ» за подпись, оставалось «וֹר»
    ('\u05d6\u05db\u05d5\u05b9\u05e8 ', '\u05d6\u05b0\u05db\u05d5\u05b9\u05e8 '),
    # «לַעֲשֹוֹת»: точка син записана холамом перед וֹ — читалось «лаашойвойс»
    ('\u05e9\u05b9\u05d5\u05b9', '\u05e9\u05c2\u05d5\u05b9'),
    # Маарив, конец «Ата хонантану»: «…בְּיִרְאָתֶֽךָ: וְ)» — «וְ» — начало «וְחָנֵּנוּ» следующей строки, отдельной буквы нет
    (r'(ךָ:)\s*וְ(\)|\s*</small>\))', '\\1\\2'),
]


def clean_line(text: str) -> str:
    for bad, good in TYPOS:
        text = re.sub(bad, good, text)
    text = text.replace('͏', '').replace('‍', '').replace('\xa0', ' ').replace(' ', ' ').replace('|', ' ')
    text = re.sub(r'<[^>]+>', ' ', text)
    words = [w for w in text.split() if not LETTER.search(w) or vocalized(w) or w.strip('()[]') in KEEP_BARE]
    s = ' '.join(words)
    s = re.sub(r'\(\s*\)|\[\s*\]', ' ', s)
    s = re.sub(r'([(\[])\s+', r'\1', s)
    s = re.sub(r'\s+([)\],.:;])', r'\1', s)
    s = re.sub(r'([,.:;])(?=[^\s)\]])', r'\1 ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'^[,.:;\s—-]+', '', s)
    return s if LETTER.search(s) else ''


# «Для начинающих» (владелец, 30.11.2026: «в конце сидура раздел для начинающих — Мивца тфилин: брохи на Тору, на тфилин, Шма;
# короткая Амида; Брих рахамана»): строки берутся из готовых молитв (`take` — по началу строки), чего в выгрузке нет — свой текст:
# «Ґавинейну» — Брахот 29а, Шульхан арух, Орах хаим 110:1; «Брих рахамана» — Брахот 40б (так благословил пастух Биньямин).
HAVINENU = ('⟦havinenu⟧ ⟦p⟧ הֲבִינֵנוּ יְיָ אֱלֹהֵינוּ לָדַעַת דְּרָכֶיךָ, וּמוֹל אֶת לְבָבֵנוּ לְיִרְאָתֶךָ, וְתִסְלַח לָנוּ לִהְיוֹת גְּאוּלִים, '
            'וְרַחֲקֵנוּ מִמַּכְאוֹב, וְדַשְּׁנֵנוּ בִּנְאוֹת אַרְצֶךָ, וּנְפוּצוֹתֵינוּ מֵאַרְבַּע תְּקַבֵּץ, וְהַתּוֹעִים עַל דַּעְתְּךָ יִשָּׁפֵטוּ, '
            'וְעַל הָרְשָׁעִים תָּנִיף יָדֶךָ, וְיִשְׂמְחוּ צַדִּיקִים בְּבִנְיַן עִירֶךָ, וּבְתִקּוּן הֵיכָלֶךָ, וּבִצְמִיחַת קֶרֶן לְדָוִד עַבְדֶּךָ, '
            'וּבַעֲרִיכַת נֵר לְבֶן יִשַׁי מְשִׁיחֶךָ, טֶרֶם נִקְרָא אַתָּה תַעֲנֶה. בָּרוּךְ אַתָּה יְיָ, שׁוֹמֵעַ תְּפִלָּה:')
BRICH = '⟦brich⟧ ⟦pr-brich⟧ בְּרִיךְ רַחֲמָנָא אֱלָהָנָא מַלְכָּא דְעָלְמָא מָרֵיהּ דְּהַאי פִּיתָּא:'


# Благословения при раскрытии Машиаха (владелец, 10.12.2026: «добавь в сидур брохи на приход Мошиаха»; текст прислал владелец со ссылкой —
# респонсы «Лев хаим», ч. 2, гл. 42): пять благословений и «Йехи», огласовки проекта (Имя — как везде в сидуре, יְיָ); раввином не проверено.
GEULA_TITLE = 'ברכות בהתגלות משיח'
GEULA = [
    '⟦geula-how⟧ ⟦p⟧ בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, גָּאַל יִשְׂרָאֵל:',
    '⟦p⟧ בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, שֶׁהֶחֱיָנוּ וְקִיְּמָנוּ וְהִגִּיעָנוּ לִזְּמַן הַזֶּה:',
    '⟦p⟧ בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, שֶׁחָלַק מֵחָכְמָתוֹ לִירֵאָיו:',
    '⟦p⟧ בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, שֶׁחָלַק מִכְּבוֹדוֹ לִירֵאָיו:',
    '⟦p⟧ בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, חֲכַם הָרָזִים:',
    '⟦pr-yechi⟧ יְחִי אֲדוֹנֵנוּ מוֹרֵנוּ וְרַבֵּנוּ מֶלֶךְ הַמָּשִׁיחַ לְעוֹלָם וָעֶד:',
]


def beginners(built: dict[str, list]) -> list:
    def sec(prayer: str, title: str) -> list[str]:
        return next(x['lines'] for x in built[prayer] if x['title'] == title)

    def take(lines: list[str], start: str, mark: str | None = None) -> str:
        plain = lambda x: re.sub(r'[\u0591-\u05C7]|⟦[^⟧]*⟧', '', x).strip()
        line = next(x for x in lines if plain(x).startswith(start))
        if mark:
            line = re.sub(r'^(⟦[^⟧]*⟧\s*)+', '', line)
            line = f'{mark} {line}'
        return line

    morning = sec('shacharit', 'ברכות השחר')
    shema = sec('shacharit', 'ברכות קריאת שמע')
    tefillin = data_tefillin()
    mivtza = [
        take(morning, 'ברוך אתה יי אלהינו מלך העולם, אשר קדשנו במצותיו, וצונו על דברי תורה', '⟦pr-torah-blessings⟧'),
        take(morning, 'והערב נא'),
        take(morning, 'ברוך אתה יי אלהינו מלך העולם, אשר בחר בנו', '⟦p⟧'),
        f'⟦tefillin-hand⟧ ⟦pr-tefillin⟧ {tefillin}',
        take(shema, 'שמע ישראל', '⟦pr-shema⟧'),
        take(shema, 'ברוך שם כבוד'),
        take(shema, 'ואהבת', '⟦p⟧'),
    ]
    amidah = sec('mincha', AMIDAH)
    i_b4 = next(i for i, x in enumerate(amidah) if x.startswith('⟦b4⟧'))
    i_b17 = next(i for i, x in enumerate(amidah) if x.startswith('⟦b17⟧'))
    # без частей миньяна (Кдуша, Модим де-рабанан) и вставок хазана — молятся сами
    solo = lambda x: not re.match(r'^(⟦\?chazan⟧|⟦kedusha⟧|⟦modim-drabbanan⟧)', x)
    short = [x for x in amidah[:i_b4] if solo(x)] + [HAVINENU] + [x for x in amidah[i_b17:] if solo(x)]
    out = []
    for title, lines in (('מבצע תפילין', mivtza), ('תפילה קצרה', short), ('בריך רחמנא', [BRICH])):
        ru, en, de = TITLES[title]
        out.append({'key': f'Beginners/{title}', 'title': title, 't': {'ru': ru, 'en': en, 'de': de}, 'lines': lines})
    return out


def data_tefillin() -> str:
    """благословение на тфилин руки (в Хабаде — одно, на руку): выгрузка, Shacharit/Tefillin/5"""
    raw = json.loads(SRC.read_text(encoding='utf-8'))['text']['Shacharit']['Tefillin'][5]
    return clean_line(re.sub(r'</?b>', '', raw))


def main() -> None:
    data = json.loads(SRC.read_text(encoding='utf-8'))
    index = {}
    built: dict[str, list] = {}
    for name, plan in PRAYERS.items():
        sections = []
        for path, title, start, end in plan:
            node = data['text']
            for k in path:
                node = node[k]
            lines, items = [], []
            amidah = title in (AMIDAH, MUSAF_AMIDAH)
            notes = amidah or (name, title) in NOTE_SECTIONS
            carry = ''  # пометки строки без слов (указание перед <br>) — к началу следующей строки
            for j, raw in enumerate(node[start:end]):
                if name == 'hallel' and start + j in HALLEL_TEXT:
                    raw = HALLEL_TEXT[start + j]
                if name == 'bedtime' and start + j in BEDTIME_TEXT:
                    raw = BEDTIME_TEXT[start + j].replace('{psalm23}', psalm23())
                raw = ana_marks(raw)
                if AVINU.get((name, title)) == j:
                    got = avinu_lines(raw)
                    lines += got
                    items += [j] * len(got)
                    continue
                if name == 'bedtime':
                    # «ג״פ» после стиха — «3 раза»: пометка ⟦x3⟧ перед этим стихом (стих — от прошлого «:»)
                    raw = re.sub(r'(^|:)([^:]*?)\s*<small>\s*ג״פ\s*</small>', r'\1 ⟦x3⟧ \2', raw)
                if name == 'hallel':
                    if start + j == 0:
                        raw = '⟦hallel-days⟧'  # указание — пометкой у первой строки (благословения)
                    # «אודך… <small>אודך</small>» — стих 2 раза: пометка ⟦x2⟧ перед стихом
                    raw = re.sub(r'(?:^|(?<=:)|(?<=</small>))(\s*)((?:(?!:).)*?:)\s*<small>[^<]*</small>', r'\1⟦x2⟧ \2', raw)
                if path == ('Blessings', 'Berakha Acharona') and start + j in (0, 14):
                    raw = '⟦ms-how⟧' if start + j == 0 else '⟦nefashot-how⟧'  # указание — пометкой у первой строки
                if name == 'rabbeinu-tam':
                    if start + j == 0:
                        raw = '⟦rt-how⟧'  # указание — пометкой у Шма
                    if start + j == 6:
                        # «וְהָיָה כִּי־יְבִאֲךָ» (13:11) — новый абзац; огласовки в выгрузке в разном порядке — ищем по буквам
                        at = next(m.start() for m in re.finditer('וְהָיָ', raw) if bare(raw[m.start():m.start() + 40]).startswith('והיה כייבאך'))
                        raw = '⟦rt-kadesh⟧ ' + raw[:at] + '<br>' + raw[at:]
                if name == 'tefilat-haderech':
                    if start + j == 0:
                        raw = '⟦derech-how⟧'
                    if start + j == 1:
                        raw = DERECH_TEXT
                if name == 'chanukah' and start + j == 0:
                    raw = '⟦chanukah-how⟧'  # указание — пометкой у первого благословения
                if name == 'musaf':
                    if start + j == 2:
                        raw = '⟦musaf-days⟧ ' + raw  # когда говорят — пометкой у начала Амиды
                    if start + j == 17:
                        raw = '<small>לחנוכה—</small> ' + raw
                    if start + j == 9:
                        raw = raw.replace('עולָם', 'עוֹלָם')  # в выгрузке без холама — «עו» отрезалось как подпись без огласовок
                    if start + j == 12:
                        raw = raw.replace(*MUSAF_LEAP)
                    if start + j == 30:  # «(в Десять дней — השלום)»: Рош ходеш в них не бывает
                        raw = re.sub(r'\s*\(<small>בעשי״ת</small>[^)]*\)', '', raw)
                if amidah:
                    raw = re.sub(r'<small>(.*?)</small>', lambda m: note_small(m.group(1)), raw, flags=re.S)
                    raw = re.sub(r'<b>(.*?)</b>', mark_blessing, raw, flags=re.S)
                elif notes:
                    raw = re.sub(r'<small>(.*?)</small>', lambda m: note_small(m.group(1)), raw, flags=re.S)
                    raw = re.sub(r'^((?:\s|<br\s*/?>)*)<b>(.*?)</b>', lambda m: prayer_start(m, raw), raw, count=1, flags=re.S)
                else:
                    raw = re.sub(r'<small>(.*?)</small>', lambda m: ' ' + small_runs(m.group(1)) + ' ', raw, flags=re.S)
                    # выделенное начало строки — новая молитва (кроме продолжений Кадиша и Алейну)
                    raw = re.sub(r'^((?:\s|<br\s*/?>)*)<b>(.*?)</b>', lambda m: prayer_start(m, raw), raw, count=1, flags=re.S)
                for part in re.split(r'<br\s*/?>', raw):
                    line = clean_line(split_glued(part) if '<' not in part else part)
                    if line:
                        line = f'{carry} {line}'.strip() if carry else line
                        lines.append(conditions(line) if notes else line)
                        items.append(j)
                        carry = ''
                    else:
                        carry = ' '.join([carry, *MARK.findall(part)]).strip()
            if lines:
                # пометка первых букв «Ана бе-хоах» остаётся в конце своей строки, как в сидуре (владелец, 06.12.2026)
                if not amidah:
                    lines = name_prayers(lines)
                if name == 'chanukah':
                    # «הנרות הללו» (единственная строка с ⟦p⟧) — после благословений, с названием над чертой
                    lines = [re.sub(r'^⟦p⟧ ', '⟦pr-haneirot⟧ ', l) for l in lines]  # в разделе одна такая строка
                if title == 'בורא נפשות':
                    lines = [l.replace('⟦p⟧ ', '', 1) for l in lines]  # начало раздела — без черты: над ним заголовок
                if (name, title) == ('hallel', 'תהלים קיח'):
                    # Теґилим 118 — одна молитва: черта и большая буква только в начале (строки выгрузки выделены все),
                    # «הודו ליי» здесь — не «Ґоду» Шахарита
                    lines = [re.sub(r'^⟦(?:p|pr-hodu)⟧ ', '⟦p⟧ ' if k == 0 else '', l) for k, l in enumerate(lines)]
                lines = wrap_items(lines, items, ITEM_CONDS.get((name, title), []))
                # только в строке, где стоят все три (в первой строке «ה׳ הושיעה» — конец «והוא רחום», его говорят один раз)
                for start_ in TRIPLE.get((name, title), []):
                    # стих, который говорят трижды: пометка ⟦x3⟧ после него, в той же строке (номера слов для записей не меняются)
                    # по буквам: огласовки в выгрузке записаны в другом порядке (дагеш до или после гласной)
                    pat = r'[\u0591-\u05C7]*'.join(r'[\s,־]+' if c == ' ' else re.escape(c) for c in bare(start_).replace(',', ''))
                    # пометка — в конце стиха, после «:» (владелец, 08.12.2026: «надпись 3 раза в конце каждой строчки»)
                    lines = [re.sub(rf'({pat}[^:]*:)(?! ⟦x3⟧)', r'\1 ⟦x3⟧', l) if 'צְבָאוֹת' in l else l for l in lines]
                if (name, title) == ('bedtime', 'גד גדוד'):
                    # «גד גדוד… עקב יגד… גדוד גד» — одна пара (зеркальная), «ג״פ» после неё: пометка — перед первой половиной
                    lines = [re.sub(r'^(.*?: )⟦x3⟧ ', r'⟦x3⟧ \1', l, count=1) for l in lines]
                if title == 'שיר של יום':
                    # заголовок «Песнь дня» — над самой Песней дня, а не над псалмами перед ней (תפלה לדוד, בית יעקב, שיר המעלות;
                    # владелец, 01.12.2026): ⟦head⟧ — у строки «הַיּוֹם יוֹם …» каждого дня, номера строк не меняются (аудио)
                    lines = [re.sub(r'^(⟦\?day\d⟧)(⟦day\d⟧)', r'\1⟦head⟧\2', l) for l in lines]
                ru, en, de = TITLES[title]
                sections.append({'key': '/'.join(path) + (f':{start}' if start is not None else ''), 'title': title,
                                 't': {'ru': ru, 'en': en, 'de': de}, 'lines': lines})
        out = {
            'title': data['title'],
            'heTitle': data['heTitle'],
            'source': data['versionSource'],
            'version': (data.get('versions') or [['Wikisource']])[0][0],
            'sections': sections,
        }
        path = OUT_DIR / f'{name}-he.json'
        path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print(f'{path.relative_to(ROOT)}: {len(sections)} sections, {sum(len(s["lines"]) for s in sections)} lines')
        index[name] = [{'title': s['title'], 't': s['t']} for s in sections]
        built[name] = sections
    sections = beginners(built)
    out = {**out, 'sections': sections}
    path = OUT_DIR / 'beginners-he.json'
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{path.relative_to(ROOT)}: {len(sections)} sections, {sum(len(s["lines"]) for s in sections)} lines')
    index['beginners'] = [{'title': s['title'], 't': s['t']} for s in sections]
    ru, en, de = TITLES[GEULA_TITLE]
    sections = [{'key': f'Geula/{GEULA_TITLE}', 'title': GEULA_TITLE, 't': {'ru': ru, 'en': en, 'de': de}, 'lines': GEULA}]
    (OUT_DIR / 'geula-he.json').write_text(json.dumps({**out, 'sections': sections}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'reading/siddur/geula-he.json: {len(sections)} sections')
    index = {k: index[k] for k in index if k != 'beginners'} | {'geula': [{'title': s['title'], 't': s['t']} for s in sections], 'beginners': index['beginners']}
    # Чтение Торы в Минху поста (владелец, 07.12.2026): вынос свитка, благословения и поднятие — из раздела «קריאת התורה» Шахарита;
    # страница вставляет их перед Амидой вместе с отрывками дня (`withTorahReading` в ShacharitPage.tsx, текст — `fetch-torah.py`).
    # В Шахарите отрывки встают в сам раздел «קריאת התורה», файл не нужен. В меню «Разделы» (index.json) этого файла нет.
    torah = next(s for s in built['shacharit'] if s['title'] == 'קריאת התורה')['lines']
    def part(title: str, lines: list[str]) -> dict:
        ru, en, de = TITLES[title]
        return {'key': f'Torah/{title}', 'title': title, 't': {'ru': ru, 'en': en, 'de': de}, 'lines': lines}
    bless = [*torah[7:10], torah[10].replace('⟦p⟧', '⟦pr-torah-before⟧', 1), torah[11].replace('⟦p⟧', '⟦pr-torah-after⟧', 1)]
    sections = [part('הוצאת ספר תורה', torah[0:7]), part('ברכות התורה', bless), part('הגבהה', torah[15:17])]
    (OUT_DIR / 'torah-he.json').write_text(json.dumps({**out, 'sections': sections}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'reading/siddur/torah-he.json: {len(sections)} sections')
    # меню «Разделы» — все молитвы сразу, без загрузки их текстов
    (OUT_DIR / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
