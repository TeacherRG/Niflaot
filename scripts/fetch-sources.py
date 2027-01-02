#!/usr/bin/env python3
"""
Downloads the primary-source passages quoted in the lessons from Sefaria's public export
(https://github.com/Sefaria/Sefaria-Export → storage.googleapis.com/sefaria-export) and writes
src/sources/sefaria.json. Run it again after adding a source to SOURCES below:

    python3 scripts/fetch-sources.py
    python3 scripts/fetch-sources.py only gen-43-12 rashi-43-14      # just these; the rest of sefaria.json stays as it is

`only` is the way for a new lesson: nothing already published changes, and a file renamed in the export (05.12.2026:
«Onkelos Genesis» — 404, the full run stops on it) does not stand in the way.

Hebrew/Aramaic and English are taken verbatim (HTML tags reduced to <b>/<i>); Divine Names are
written respectfully (יהוה → ה׳, אלהים → אלקים, ה׳ צבאות → ה׳ צב-אות; Бог → Б-г, God → G-d, Lord → L-rd, Gott → G-tt). Russian comes from Sefaria where a
Russian version exists (Torah: D. Slivniak, Da Project); other Russian translations are the
project's own and live in src/sources/ru.ts.

Finding a passage for a new lesson (no Sefaria API needed — the export is public):

    python3 scripts/fetch-sources.py ls   "Talmud/Bavli/Seder Moed/"            # browse the library
    python3 scripts/fetch-sources.py ls   "Tanakh/Writings/Psalms/English/"     # list versions of a book
    python3 scripts/fetch-sources.py find "Talmud/Bavli/Seder Zeraim/Berakhot" פרצוף זנב
    python3 scripts/fetch-sources.py find "Chasidut/Chabad/Tanya" תדשא

`find` prints every segment containing all the words (vowel points ignored) with its address
and a ready-to-paste SOURCES entry. Then add the entry below and run the script without arguments.
See docs/LESSON-GUIDE.md.
"""
import json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

BASE = 'https://storage.googleapis.com/sefaria-export/json/'
OUT = Path(__file__).resolve().parent.parent / 'src' / 'sources' / 'sefaria.json'

# стихи Танаха — всегда с огласовками (владелец, 22.12.2026: «все стихи Торы должны быть огласованы»; 08.12.2026: «везде Тора
# с огласовками»): «Tanach with Nikkud», без знаков кантилляции. Прежние стихи («Tanach with Text Only») огласованы
# scripts/vocalize-sources.py; правило сторожит check-lessons.ts
TANAKH_NIKKUD = 'Hebrew/Tanach with Nikkud.json'
TANAKH_EN = 'English/The Holy Scriptures A New Translation JPS 1917.json'
TORAH_RU = 'English/Russian Torah translation, by Dmitri Slivniak, Ph.D., edited by Dr. Itzhak Streshinsky. Da Project, 2011 [ru].json'
# German: Sefaria's public-domain versions where they exist; the rest are the project's own (src/sources/de.ts)
TORAH_DE = 'English/Der Pentateuch, übersetzt und erläutert von Samson Raphael Hirsch. Frankfurt am Main, 1867-1878 [de].json'
BERNFELD_DE = 'English/Die Heilige Schrift, trans. Dr. Simon Bernfeld, Berlin, 1902 - German [de].json'
BOOK_DE = {
    'Ezekiel': 'English/Das Buch Jecheskel, übersetzt und erläutert von Dr. Joseph Breuer, Frankfurt a.M, 1921 [de].json',
    'Proverbs': None,
    'Jeremiah': 'English/Die vier und zwanzig Bücher der Heiligen Schrift. Unter der Redaction von Dr. Zunz übersetzt von H. Arnheim, Dr. Julius Fürst, Dr. M. Sachs. Berlin 1838 [de].json',
    'Hosea': 'English/Die vier und zwanzig Bücher der Heiligen Schrift. Unter der Redaction von Dr. Zunz übersetzt von H. Arnheim, Dr. Julius Fürst, Dr. M. Sachs. Berlin 1838 [de].json',
    'Zephaniah': 'English/Die vier und zwanzig Bücher der Heiligen Schrift. Unter der Redaction von Dr. Zunz übersetzt von H. Arnheim, Dr. Julius Fürst, Dr. M. Sachs. Berlin 1838 [de].json',
    'I Chronicles': None,
}
BAVLI_DE = 'English/Talmud Bavli. German trans. by Lazarus Goldschmidt, 1929 [de].json'
BAVLI_HE = 'Hebrew/William Davidson Edition - Aramaic.json'
BAVLI_EN = 'English/William Davidson Edition - English.json'

# Kitzur Ba'al HaTurim on Genesis: one comment (all its segments) on chapter ch, verse v
BHT = "Tanakh/Rishonim on Tanakh/Kitzur Ba'al HaTurim/Torah/Kitzur Ba'al HaTurim on Genesis/"
def bht(ch, v):
    return ('custom', f'Бааль ґа-Турим, Берешит {ch}:{v}', f"Ba'al HaTurim, Genesis {ch}:{v}", f'Baal HaTurim, Bereschit {ch},{v}',
            f"Kitzur Ba'al HaTurim on Genesis {ch}:{v}", 'Commentary', BHT + 'Hebrew/On Your Way.json', BHT + 'English/Sefaria Community Translation.json', None, [ch - 1, v - 1])
# … or only its comment number k (0-based) when the verse has several unrelated comments
def bht_one(ch, v, k):
    spec = bht(ch, v)
    return spec[:4] + (f"Kitzur Ba'al HaTurim on Genesis {ch}:{v}:{k + 1}",) + spec[5:9] + ([ch - 1, v - 1, k],)

# Rashi on Genesis: one comment (chapter ch, verse v, comment k — 0-based), with S. Bamberger's German
RASHI = 'Tanakh/Rishonim on Tanakh/Rashi/Torah/Rashi on Genesis/'
RASHI_ED = "Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934.json"
RASHI_DE = 'Raschis Pentateuchkommentar, trans. Rabb. Dr. Selig Bamberger, Hamburg, 1922. Edited by Igor Itkin [de].json'
# (de_k — the comment's place in the German edition, where its order differs: 8:14 «יבשה» comes first there)
def rashi(ch, v, k, de_k=None):
    return ('custom', f'Раши, Берешит {ch}:{v}', f'Rashi, Genesis {ch}:{v}', f'Raschi, Bereschit {ch},{v}', f'Rashi on Genesis {ch}:{v}:{k + 1}', 'Commentary',
            RASHI + 'Hebrew/' + RASHI_ED, RASHI + 'English/' + RASHI_ED, (RASHI + 'English/' + RASHI_DE, [ch - 1, v - 1, k if de_k is None else de_k]), [ch - 1, v - 1, k])

# The other books of the Torah: the id names the book after the kind of source — «bht-ex-1-10-1», «rashi-ex-1-7»,
# «torah-ex-3-20» (ids without a book are Genesis; the same rule — src/core/torahPlace.ts)
TORAH_TAG = {'Exodus': 'ex', 'Leviticus': 'lev', 'Numbers': 'num', 'Deuteronomy': 'deut'}
TORAH_NAME = {'Exodus': ('Шмот', 'Schemot'), 'Leviticus': ('Ваикра', 'Wajikra'), 'Numbers': ('Бемидбар', 'Bamidbar'), 'Deuteronomy': ('Дварим', 'Dewarim')}
# Kitzur Ba'al HaTurim on a book: the comments on chapter ch, verse v — all of them, or only comment k (0-based)
def bht_in(book, ch, v, k=None):
    folder = f"Tanakh/Rishonim on Tanakh/Kitzur Ba'al HaTurim/Torah/Kitzur Ba'al HaTurim on {book}/"
    ru, de = TORAH_NAME[book]
    return ('custom', f'Бааль ґа-Турим, {ru} {ch}:{v}', f"Ba'al HaTurim, {book} {ch}:{v}", f'Baal HaTurim, {de} {ch},{v}',
            f"Kitzur Ba'al HaTurim on {book} {ch}:{v}" + ('' if k is None else f':{k + 1}'), 'Commentary',
            folder + 'Hebrew/On Your Way.json', folder + 'English/Sefaria Community Translation.json', None, [ch - 1, v - 1] + ([] if k is None else [k]))
# Rashi on a book: one comment (0-based); Sefaria has no German Rashi beyond Genesis — the project's own (src/sources/de.ts)
def rashi_in(book, ch, v, k):
    folder = f'Tanakh/Rishonim on Tanakh/Rashi/Torah/Rashi on {book}/'
    ru, de = TORAH_NAME[book]
    return ('custom', f'Раши, {ru} {ch}:{v}', f'Rashi, {book} {ch}:{v}', f'Raschi, {de} {ch},{v}', f'Rashi on {book} {ch}:{v}:{k + 1}', 'Commentary',
            folder + 'Hebrew/' + RASHI_ED, folder + 'English/' + RASHI_ED, None, [ch - 1, v - 1, k])

BOOK = {
    'Genesis': ('Tanakh/Torah/Genesis/', 'Берешит', 'Torah'),
    'Exodus': ('Tanakh/Torah/Exodus/', 'Шмот', 'Torah'),
    'Leviticus': ('Tanakh/Torah/Leviticus/', 'Ваикра', 'Torah'),
    'Numbers': ('Tanakh/Torah/Numbers/', 'Бемидбар', 'Torah'),
    'Deuteronomy': ('Tanakh/Torah/Deuteronomy/', 'Дварим', 'Torah'),
    'Ezekiel': ('Tanakh/Prophets/Ezekiel/', 'Йехезкель', 'Prophets'),
    'Amos': ('Tanakh/Prophets/Amos/', 'Амос', 'Prophets'),
    'I Chronicles': ('Tanakh/Writings/I Chronicles/', 'Диврей ґа-ямим I', 'Writings'),
    'II Samuel': ('Tanakh/Prophets/II Samuel/', 'Шмуэль II', 'Prophets'),
    'I Kings': ('Tanakh/Prophets/I Kings/', 'Млахим I', 'Prophets'),
    'II Kings': ('Tanakh/Prophets/II Kings/', 'Млахим II', 'Prophets'),
    'I Samuel': ('Tanakh/Prophets/I Samuel/', 'Шмуэль I', 'Prophets'),
    'Isaiah': ('Tanakh/Prophets/Isaiah/', 'Йешаяґу', 'Prophets'),
    'Jeremiah': ('Tanakh/Prophets/Jeremiah/', 'Йирмеяґу', 'Prophets'),
    'Micah': ('Tanakh/Prophets/Micah/', 'Миха', 'Prophets'),
    'Obadiah': ('Tanakh/Prophets/Obadiah/', 'Овадья', 'Prophets'),
    'Psalms': ('Tanakh/Writings/Psalms/', 'Теґилим', 'Writings'),
    'Job': ('Tanakh/Writings/Job/', 'Иов', 'Writings'),
    'Proverbs': ('Tanakh/Writings/Proverbs/', 'Мишлей', 'Writings'),
    'Ecclesiastes': ('Tanakh/Writings/Ecclesiastes/', 'Коґелет', 'Writings'),
    'Nehemiah': ('Tanakh/Writings/Nehemiah/', 'Нехемья', 'Writings'),
    'Berakhot': ('Talmud/Bavli/Seder Zeraim/Berakhot/', 'Брахот', 'Talmud'),
    'Shabbat': ('Talmud/Bavli/Seder Moed/Shabbat/', 'Шабат', 'Talmud'),
    'Yevamot': ('Talmud/Bavli/Seder Nashim/Yevamot/', 'Йевамот', 'Talmud'),
    'Sotah': ('Talmud/Bavli/Seder Nashim/Sotah/', 'Сота', 'Talmud'),
    'Chullin': ('Talmud/Bavli/Seder Kodashim/Chullin/', 'Хулин', 'Talmud'),
    'Sukkah': ('Talmud/Bavli/Seder Moed/Sukkah/', 'Сукка', 'Talmud'),
    'Chagigah': ('Talmud/Bavli/Seder Moed/Chagigah/', 'Хагига', 'Talmud'),
    'Megillah': ('Talmud/Bavli/Seder Moed/Megillah/', 'Мегила', 'Talmud'),
    'Yoma': ('Talmud/Bavli/Seder Moed/Yoma/', 'Йома', 'Talmud'),
    'Pesachim': ('Talmud/Bavli/Seder Moed/Pesachim/', 'Псахим', 'Talmud'),
    'Ketubot': ('Talmud/Bavli/Seder Nashim/Ketubot/', 'Ктубот', 'Talmud'),
    'Nedarim': ('Talmud/Bavli/Seder Nashim/Nedarim/', 'Недарим', 'Talmud'),
    'Bava Metzia': ('Talmud/Bavli/Seder Nezikin/Bava Metzia/', 'Бава Мециа', 'Talmud'),
    'Bava Batra': ('Talmud/Bavli/Seder Nezikin/Bava Batra/', 'Бава Батра', 'Talmud'),
    'Shevuot': ('Talmud/Bavli/Seder Nezikin/Shevuot/', 'Швуот', 'Talmud'),
    'Sanhedrin': ('Talmud/Bavli/Seder Nezikin/Sanhedrin/', 'Санедрин', 'Talmud'),
    'Horayot': ('Talmud/Bavli/Seder Nezikin/Horayot/', 'Ґорайот', 'Talmud'),
    'Niddah': ('Talmud/Bavli/Seder Tahorot/Niddah/', 'Нида', 'Talmud'),
    'Zevachim': ('Talmud/Bavli/Seder Kodashim/Zevachim/', 'Зевахим', 'Talmud'),
    'Menachot': ('Talmud/Bavli/Seder Kodashim/Menachot/', 'Менахот', 'Talmud'),
    'Hosea': ('Tanakh/Prophets/Hosea/', 'Ґошеа', 'Prophets'),
    'Judges': ('Tanakh/Prophets/Judges/', 'Шофтим', 'Prophets'),
    'Esther': ('Tanakh/Writings/Esther/', 'Эстер', 'Writings'),
    'Ruth': ('Tanakh/Writings/Ruth/', 'Рут', 'Writings'),
    'Zephaniah': ('Tanakh/Prophets/Zephaniah/', 'Цфанья', 'Prophets'),
}


# Bereshit Rabbah / Shemot Rabbah: one paragraph (chapter ch, paragraph p), with A. Wünsche's German
MR = 'Midrash/Aggadah/Midrash Rabbah/'
def rabbah(book, ru, en, de, ch, p, de_file):
    return ('custom', f'{ru} {ch}:{p}', f'{en} {ch}:{p}', f'{de} {ch},{p}', f'{en} {ch}:{p}', 'Midrash',
            MR + f'{en}/Hebrew/merged.json', MR + f'{en}/English/The Sefaria Midrash Rabbah, 2022.json',
            (MR + f'{en}/English/{de_file}', [ch - 1, p - 1]), [ch - 1, p - 1])
# Rambam, Mishneh Torah: one halacha (chapter ch, halacha h) — Hebrew Torat Emet (PD), English E. Touger (CC-BY-NC),
# German — L. Mandelstamm (PD) where Sefaria has it, otherwise the project's own (src/sources/de.ts)
MT = 'Halakhah/Mishneh Torah/'
MT_TOUGER = 'Mishneh Torah, trans. by Eliyahu Touger. Jerusalem, Moznaim Pub. c1986-c2007.json'
def rambam(folder, ru, en, de, ref, ch, h, de_file=None):
    return ('custom', f'Рамбам, {ru} {ch}:{h}', f'Rambam, {en} {ch}:{h}', f'Rambam, {de} {ch},{h}', f'{ref} {ch}:{h}', 'Halakhah',
            MT + folder + 'Hebrew/Torat Emet 363.json', MT + folder + 'English/' + MT_TOUGER,
            (MT + folder + 'English/' + de_file, [ch - 1, h - 1]) if de_file else None, [ch - 1, h - 1])
MT_KINGS = 'Sefer Shoftim/Mishneh Torah, Kings and Wars/'
MT_KINGS_DE = 'Jad Haghasakkah, trans. by L. Mandelstamm. St. Petersburg, 1851. Corrected and edited by Igor Itkin - German [de].json'
MT_YESODEI = 'Sefer Madda/Mishneh Torah, Foundations of the Torah/'
MT_VESSELS = 'Sefer Avodah/Mishneh Torah, Vessels of the Sanctuary and Those Who Serve Therein/'
MT_CHANUKAH = 'Sefer Zemanim/Mishneh Torah, Scroll of Esther and Hanukkah/'
def kings(h):
    return rambam(MT_KINGS, 'Законы царей', 'Laws of Kings', 'Gesetze der Könige', 'Mishneh Torah, Kings and Wars', 1, h, MT_KINGS_DE)
def vessels(h):
    return rambam(MT_VESSELS, 'Законы о сосудах Храма', 'Laws of the Vessels of the Sanctuary', 'Gesetze der Tempelgeräte',
                  'Mishneh Torah, Vessels of the Sanctuary and Those Who Serve Therein', 1, h)

RASHI_LEV = 'Tanakh/Rishonim on Tanakh/Rashi/Torah/Rashi on Leviticus/'
AVOT = 'Mishnah/Seder Nezikin/Pirkei Avot/'
PDRE = 'Midrash/Aggadah/Pirkei DeRabbi Eliezer/'
BR_DE = 'Der Midrasch Bereschit Rabba. Zum ersten Male ins Deutsche übertragen von Dr. August Wünsche. Leipzig 1881 [de].json'
SR_DE = 'Der Midrach Schemot Rabba. Zum ersten Male ins Deutsche übertragen von Dr. August Wünsche. Leipzig 1882 [de].json'

# id: (kind, Sefaria ref for the link, [pieces]); a piece is (book, chapter-or-daf, first, last)
# For other works: ('custom', title_ru, title_en, title_de, ref, kind, he_file, en_file, (de_file, de_path) | None, path)
SOURCES = {
    # lesson 1
    'gen-2-21': ('Genesis', 2, 21, 22),
    'berakhot-61a': ('Berakhot', '61a', 4, 19),
    'deut-34-10': ('Deuteronomy', 34, 10, 12),
    'ex-34-33': ('Exodus', 34, 33, 35),
    'ex-32-31': ('Exodus', 32, 31, 32),
    'num-12-3': ('Numbers', 12, 3, 3),
    'berakhot-8a': ('Berakhot', '8a', 9, 9),
    'prov-18-22': ('Proverbs', 18, 22, 22),
    'eccl-7-26': ('Ecclesiastes', 7, 26, 26),
    # lesson 2
    'gen-1-1': ('Genesis', 1, 1, 9),
    'gen-2-24': ('Genesis', 2, 24, 24),
    'gen-3-16': ('Genesis', 3, 16, 16),
    'gen-3-20': ('Genesis', 3, 20, 20),
    'gen-19-27': ('Genesis', 19, 27, 27),
    'ex-33-21': ('Exodus', 33, 21, 21),
    'num-22-10': ('Numbers', 22, 10, 10),
    'num-15-41': ('Numbers', 15, 41, 41),
    'ps-19-5': ('Psalms', 19, 5, 5),
    'ps-27-14': ('Psalms', 27, 14, 14),
    'ps-147-5': ('Psalms', 147, 5, 5),
    'ps-73-1': ('Psalms', 73, 1, 1),
    'ps-16-8': ('Psalms', 16, 8, 8),
    'prov-11-23': ('Proverbs', 11, 23, 23),
    'ez-33-24': ('Ezekiel', 33, 24, 24),
    'ez-43-2': ('Ezekiel', 43, 2, 2),
    'ez-7-26': ('Ezekiel', 7, 26, 26),
    'kings1-1-5': ('I Kings', 1, 5, 5),
    'shabbat-146a': [('Shabbat', '145b', 15, 15), ('Shabbat', '146a', 0, 0)],
    'yevamot-118b': ('Yevamot', '118b', 15, 15),
    'chullin-60b': ('Chullin', '60b', 1, 3),
    'bereshit-rabbah-68-9': ('custom', 'Берешит Раба 68:9', 'Bereshit Rabbah 68:9', 'Bereschit Rabba 68,9', 'Bereshit Rabbah 68:9', 'Midrash',
                             'Midrash/Aggadah/Midrash Rabbah/Bereshit Rabbah/Hebrew/merged.json',
                             'Midrash/Aggadah/Midrash Rabbah/Bereshit Rabbah/English/The Sefaria Midrash Rabbah, 2022.json',
                             ('Midrash/Aggadah/Midrash Rabbah/Bereshit Rabbah/English/Der Midrasch Bereschit Rabba. Zum ersten Male ins Deutsche übertragen von Dr. August Wünsche. Leipzig 1881 [de].json', [67, 8]),
                             [67, 8]),
    'mei-hashiloach-balak': ('custom', '«Мей ґа-Шилоах», т. I, Балак', 'Mei HaShiloach, Vol. I, Balak', 'Mei HaSchiloach, Bd. I, Balak', 'Mei HaShiloach, Volume I, Numbers, Balak 2', 'Chasidut',
                             'Chasidut/Izhbitz/Mei HaShiloach/Hebrew/merged.json',
                             'Chasidut/Izhbitz/Mei HaShiloach/English/Living waters, the Mei HaShiloach. Trans. and edited by Betsalel Philip Edwards, Jerusalem, J. Aronson 2001 [Revised digital edition, 2021].json', None,
                             ['Volume I', 'Numbers', 'Balak', 1]),
    'zohar-tet': ('custom', 'Зоґар, Предисловие (I, 3а)', 'Zohar, Introduction (I, 3a)', 'Sohar, Einleitung (I, 3a)', 'Zohar, Introduction 6:12', 'Zohar',
                  'Kabbalah/Zohar/Zohar/Hebrew/Sulam Edition, Jerusalem 1945.json',
                  'Kabbalah/Zohar/Zohar/English/The Zohar; London, Soncino Press, 1933.json', None, ['Introduction', 5, 11]),
    # lesson «Ba'al HaTurim: Bereshit»
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(1, 1), (1, 4), (1, 7), (1, 12), (1, 14), (1, 27), (1, 31), (2, 2), (2, 3),
                                              (2, 4), (2, 7), (2, 22), (3, 11), (3, 12), (3, 21), (3, 24), (4, 7), (4, 18)]},
    'ps-119-160': ('Psalms', 119, 160, 160),
    'ps-96-11': ('Psalms', 96, 11, 11),
    'job-16-19': ('Job', 16, 19, 19),
    'prov-17-13': ('Proverbs', 17, 13, 13),
    'prov-20-27': ('Proverbs', 20, 27, 27),
    'berakhot-51b': ('Berakhot', '51b', 16, 16),
    'gen-1-27': ('Genesis', 1, 27, 27),
    'gen-2-1': ('Genesis', 2, 1, 3),
    'gen-2-4': ('Genesis', 2, 4, 4),
    'gen-2-7': ('Genesis', 2, 7, 7),
    'gen-3-11': ('Genesis', 3, 11, 12),
    'gen-3-21': ('Genesis', 3, 21, 21),
    'gen-5-21': ('Genesis', 5, 21, 24),
    'ex-19-3': ('Exodus', 19, 3, 3),
    'onkelos-gen-1-9': ('custom', 'Таргум Онкелос, Берешит 1:9', 'Targum Onkelos, Genesis 1:9', 'Targum Onkelos, Bereschit 1,9', 'Onkelos Genesis 1:9', 'Targum',
                        'Tanakh/Targum/Onkelos/Torah/Onkelos Genesis/Hebrew/Onkelos Genesis.json',
                        'Tanakh/Targum/Onkelos/Torah/Onkelos Genesis/English/Metsudah Chumash, Metsudah Publications, 2009 [with Onkelos translation].json',
                        None, [0, 8]),
    'chron1-29-11': ('I Chronicles', 29, 11, 11),
    'ez-18-10': ('Ezekiel', 18, 10, 10),
    'ps-86-1': ('Psalms', 86, 1, 1),
    'ps-90-1': ('Psalms', 90, 1, 1),
    'tanya-ih-20': ('custom', 'Тания, Игерет а-Кодеш 20', 'Tanya, Iggeret HaKodesh 20', 'Tanja, Iggeret HaKodesch 20', 'Tanya, Part IV; Iggeret HaKodesh 20:29', 'Chasidut',
                    'Chasidut/Chabad/Tanya/Hebrew/Kehot Publication Society.json',
                    'Chasidut/Chabad/Tanya/English/Kehot Publication Society English Translation.json', None,
                    ['Part IV; Iggeret HaKodesh', 19, 28]),
    # «Нифлаот Ребе»: «Три часа» (Сихот Симхат Тора 5723)
    'gen-2-17': ('Genesis', 2, 17, 17),
    'gen-3-3': ('Genesis', 3, 2, 3),
    'sanhedrin-38b': ('Sanhedrin', '38b', 1, 1),
    'bereshit-rabbah-21-7': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 21, 7, BR_DE),
    'bereshit-rabbah-24-5': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 24, 5, BR_DE),
    'shabbat-63a': ('Shabbat', '63a', 13, 13),
    'sukkah-52a': ('Sukkah', '52a', 11, 11),
    'shabbat-118b': ('Shabbat', '118b', 13, 13),
    'tanya-ih-7': ('custom', 'Тания, Игерет а-Кодеш 7', 'Tanya, Iggeret HaKodesh 7', 'Tanja, Iggeret HaKodesch 7', 'Tanya, Part IV; Iggeret HaKodesh 7:12', 'Chasidut',
                   'Chasidut/Chabad/Tanya/Hebrew/Kehot Publication Society.json',
                   'Chasidut/Chabad/Tanya/English/Kehot Publication Society English Translation.json', None,
                   ['Part IV; Iggeret HaKodesh', 6, 11]),
    'bereshit-rabbah-19-3': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 19, 3, BR_DE),
    'shemot-rabbah-28-2': rabbah('Shemot Rabbah', 'Шмот Раба', 'Shemot Rabbah', 'Schemot Rabba', 28, 2, SR_DE),
    'ez-11-16': ('Ezekiel', 11, 16, 16),
    'ex-25-8': ('Exodus', 25, 8, 8),
    'ps-113-9': ('Psalms', 113, 9, 9),
    'prov-3-17': ('Proverbs', 3, 17, 17),
    'niddah-45b': ('Niddah', '45b', 10, 10),
    'ketubot-8a': ('Ketubot', '8a', 4, 4),
    # «Нифлаот Ребе», карточки: стих — объяснение Ребе
    'gen-1-1-only': ('Genesis', 1, 1, 1),
    'gen-1-3': ('Genesis', 1, 3, 3),
    'gen-1-14': ('Genesis', 1, 14, 14),
    'gen-1-16': ('Genesis', 1, 16, 16),
    'gen-1-21': ('Genesis', 1, 21, 21),
    'gen-1-22': ('Genesis', 1, 22, 22),
    'gen-1-29': ('Genesis', 1, 29, 29),
    'gen-2-2': ('Genesis', 2, 2, 2),
    'gen-2-3': ('Genesis', 2, 3, 3),
    'gen-2-19': ('Genesis', 2, 19, 19),
    'gen-4-3': ('Genesis', 4, 3, 4),
    'gen-6-7': ('Genesis', 6, 7, 7),
    # «Нифлаот Ребе» · Ноах, карточки
    'gen-6-9-only': ('Genesis', 6, 9, 9),
    'gen-6-13-only': ('Genesis', 6, 13, 13),
    'gen-6-14': ('Genesis', 6, 14, 14),
    'gen-6-16': ('Genesis', 6, 16, 16),
    'gen-7-1': ('Genesis', 7, 1, 1),
    'gen-7-12': ('Genesis', 7, 12, 12),
    'gen-8-16': ('Genesis', 8, 16, 16),
    'gen-9-6': ('Genesis', 9, 6, 6),
    'gen-9-13': ('Genesis', 9, 13, 13),
    'gen-9-23': ('Genesis', 9, 23, 23),
    # lesson «Ba'al HaTurim: Noach»
    'gen-6-9': ('Genesis', 6, 9, 11),
    'gen-6-13': ('Genesis', 6, 13, 16),
    'gen-7-4': ('Genesis', 7, 4, 4),
    'gen-7-10': ('Genesis', 7, 10, 10),
    'gen-7-11': ('Genesis', 7, 11, 11),
    'gen-7-23': ('Genesis', 7, 23, 23),
    'gen-9-9': ('Genesis', 9, 9, 9),
    'gen-9-20': ('Genesis', 9, 20, 21),
    'gen-9-25': ('Genesis', 9, 25, 25),
    'gen-11-1': ('Genesis', 11, 1, 4),
    'ex-21-32': ('Exodus', 21, 32, 32),
    'prov-11-30': ('Proverbs', 11, 30, 30),
    'amos-6-6': ('Amos', 6, 6, 7),
    'job-21-13': ('Job', 21, 13, 13),
    'gen-11-29': ('Genesis', 11, 29, 29),
    'megillah-14a': ('Megillah', '14a', 12, 12),
    'rashi-6-13': rashi(6, 13, 2),
    'rashi-6-16': rashi(6, 16, 0),
    'rashi-7-4': rashi(7, 4, 0),
    'deut-11-6': ('Deuteronomy', 11, 6, 6),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(6, 9), (7, 4), (7, 10), (7, 11), (7, 23), (9, 9), (9, 21), (9, 25), (11, 29)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(6, 11, 1), (6, 13, 0), (6, 13, 3), (6, 13, 5), (6, 16, 0), (11, 1, 1), (11, 3, 0)]},
    # lesson «Ba'al HaTurim: Lech Lecha»
    'gen-12-1': ('Genesis', 12, 1, 3),
    'gen-12-4': ('Genesis', 12, 4, 4),
    'gen-21-5': ('Genesis', 21, 5, 5),
    'gen-25-7': ('Genesis', 25, 7, 7),
    'num-6-24': ('Numbers', 6, 24, 26),
    'gen-13-11': ('Genesis', 13, 11, 12),
    'deut-2-9': ('Deuteronomy', 2, 9, 9),
    'gen-14-18': ('Genesis', 14, 18, 20),
    'rashi-14-18': rashi(14, 18, 0),
    'gen-15-5': ('Genesis', 15, 5, 6),
    'rashi-15-5': rashi(15, 5, 0),
    'gen-15-8': ('Genesis', 15, 8, 8),
    'gen-15-13': ('Genesis', 15, 13, 13),
    'rashi-15-13': rashi(15, 13, 0),
    'gen-15-17': ('Genesis', 15, 17, 17),
    'gen-17-4': ('Genesis', 17, 4, 5),
    'gen-17-19': ('Genesis', 17, 19, 21),
    'shabbat-137b': ('Shabbat', '137b', 6, 6),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(12, 1), (13, 11), (14, 18), (15, 8), (15, 13), (15, 17), (17, 4), (17, 21), (12, 19), (14, 5), (16, 7)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(12, 2, 0), (12, 2, 2), (15, 5, 0), (15, 5, 1)]},
    # Бааль ґа-Турим · Вайера
    'gen-17-26': ('Genesis', 17, 26, 26),
    'gen-18-1': ('Genesis', 18, 1, 2),
    'rashi-18-1': rashi(18, 1, 0),
    'rashi-18-2': rashi(18, 2, 0),
    'gen-18-5': ('Genesis', 18, 5, 5),
    'gen-18-7': ('Genesis', 18, 7, 8),
    'rashi-18-7': rashi(18, 7, 0),
    'gen-18-16': ('Genesis', 18, 16, 16),
    'gen-18-9': ('Genesis', 18, 9, 10),
    'rashi-18-9': rashi(18, 9, 0),
    'gen-18-18': ('Genesis', 18, 18, 18),
    'gen-21-7': ('Genesis', 21, 7, 7),
    'gen-18-19': ('Genesis', 18, 19, 19),
    'gen-18-27': ('Genesis', 18, 27, 27),
    'sotah-17a': ('Sotah', '17a', 17, 17),
    'num-19-9': ('Numbers', 19, 9, 9),
    'job-42-6': ('Job', 42, 6, 6),
    'gen-22-4': ('Genesis', 22, 4, 5),
    'rashi-22-4': rashi(22, 4, 1),
    'rashi-22-5': rashi(22, 5, 1),
    'gen-22-14': ('Genesis', 22, 14, 14),
    'isaiah-30-29': ('Isaiah', 30, 29, 29),
    'psalms-24-3': ('Psalms', 24, 3, 3),
    'deut-16-16': ('Deuteronomy', 16, 16, 16),
    'gen-22-18': ('Genesis', 22, 18, 18),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(18, 2), (18, 9), (18, 19), (18, 27), (21, 23), (22, 5), (22, 18)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(18, 1, 1), (18, 1, 2), (18, 5, 0), (18, 5, 1), (18, 7, 0), (18, 7, 1), (18, 16, 0), (18, 18, 1), (21, 7, 1), (22, 4, 1), (22, 14, 1)]},
    # Бааль ґа-Турим · Хаей Сара
    'gen-22-23': ('Genesis', 22, 23, 23),
    'gen-23-1': ('Genesis', 23, 1, 1),
    'ecclesiastes-1-5': ('Ecclesiastes', 1, 5, 5),
    'gen-17-17': ('Genesis', 17, 17, 17),
    'gen-23-16': ('Genesis', 23, 16, 16),
    'rashi-23-16': rashi(23, 16, 0),
    'gen-23-17': ('Genesis', 23, 17, 17),
    'gen-24-2': ('Genesis', 24, 2, 3),
    'rashi-24-2': rashi(24, 2, 1),
    'gen-24-12': ('Genesis', 24, 12, 12),
    'gen-18-4': ('Genesis', 18, 4, 4),
    'gen-22-10': ('Genesis', 22, 10, 10),
    'gen-24-58': ('Genesis', 24, 58, 58),
    'gen-24-60': ('Genesis', 24, 60, 60),
    'gen-24-67': ('Genesis', 24, 67, 67),
    'rashi-24-67': rashi(24, 67, 0),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(23, 1), (23, 16), (23, 17), (24, 12), (24, 14), (24, 58)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(23, 1, 0), (23, 1, 1), (23, 1, 2), (24, 2, 1), (24, 60, 0), (24, 63, 0), (24, 67, 0)]},
    # Бааль ґа-Турим · Толдот
    'gen-25-19': ('Genesis', 25, 19, 19),
    'rashi-25-19': rashi(25, 19, 1),
    'gen-25-20': ('Genesis', 25, 20, 20),
    'gen-25-21': ('Genesis', 25, 21, 21),
    'obadiah-1-18': ('Obadiah', 1, 18, 18),
    'gen-25-26': ('Genesis', 25, 26, 26),
    'gen-25-27': ('Genesis', 25, 27, 27),
    'rashi-25-27': rashi(25, 27, 4),
    'kings1-6-1': ('I Kings', 6, 1, 1),
    'gen-25-30': ('Genesis', 25, 30, 30),
    'gen-26-3': ('Genesis', 26, 3, 3),
    'gen-26-5': ('Genesis', 26, 5, 5),
    'ex-20-2': ('Exodus', 20, 2, 14),
    'gen-26-20': ('Genesis', 26, 20, 22),
    'gen-27-5': ('Genesis', 27, 5, 5),
    'gen-27-9': ('Genesis', 27, 9, 9),
    'rashi-27-9': rashi(27, 9, 0),
    'gen-27-27': ('Genesis', 27, 27, 27),
    'gen-27-28': ('Genesis', 27, 28, 29),
    'gen-27-33': ('Genesis', 27, 33, 33),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(25, 19), (25, 27), (25, 30), (26, 20), (26, 21), (26, 22), (27, 9), (27, 28)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(25, 20, 1), (25, 21, 1), (25, 26, 0), (26, 3, 1), (26, 5, 0), (27, 5, 1), (27, 27, 1), (27, 27, 2), (27, 29, 0), (27, 33, 0)]},
    # Бааль ґа-Турим · Ваеце
    'gen-28-10': ('Genesis', 28, 10, 10),
    'gen-28-11': ('Genesis', 28, 11, 11),
    'gen-28-12': ('Genesis', 28, 12, 12),
    'gen-28-16': ('Genesis', 28, 16, 16),
    'gen-29-2': ('Genesis', 29, 2, 2),
    'gen-30-14': ('Genesis', 30, 14, 15),
    'gen-31-22': ('Genesis', 31, 22, 22),
    'rashi-28-11-3': rashi(28, 11, 2),
    'rashi-28-11-5': rashi(28, 11, 4),
    'rashi-30-14-1': rashi(30, 14, 0),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(28, 17), (30, 14), (32, 3)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(28, 10, 2), (28, 10, 5), (28, 10, 6), (28, 11, 0), (28, 11, 1), (28, 12, 2), (28, 12, 4), (28, 12, 5), (28, 16, 0), (28, 16, 1), (28, 20, 0), (29, 2, 1), (29, 2, 3), (29, 13, 1), (30, 15, 1), (31, 22, 0), (31, 22, 1)]},
    # «Нифлаот Ребе» · Ноах: «Выйди из ковчега» (Ликутей сихот, т. 25, Ноах 3)
    'gen-8-13': ('Genesis', 8, 13, 14),
    'gen-8-16-17': ('Genesis', 8, 16, 17),
    'gen-9-1': ('Genesis', 9, 1, 1),
    'gen-1-28': ('Genesis', 1, 28, 28),
    'gen-28-14': ('Genesis', 28, 14, 14),
    'rashi-8-14': rashi(8, 14, 1, de_k=0),
    'rashi-7-7': rashi(7, 7, 1),
    'rashi-6-18': rashi(6, 18, 1),
    'rashi-8-16': rashi(8, 16, 0),
    'rashi-8-17': rashi(8, 17, 0),
    'rashi-8-17-2': rashi(8, 17, 1),
    'rashi-6-14': rashi(6, 14, 2),
    'rashi-6-20': rashi(6, 20, 0),
    'gen-8-18': ('Genesis', 8, 18, 18),
    'rashi-9-9': rashi(9, 9, 0),
    'bereshit-rabbah-34-4': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 34, 4, BR_DE),
    'isaiah-11-6': ('Isaiah', 11, 6, 9),
    'kings2-23-25': ('II Kings', 23, 25, 25),
    'micah-2-13': ('Micah', 2, 13, 13),
    'berakhot-10a': ('Berakhot', '10a', 26, 28),
    'yevamot-62a': ('Yevamot', '62a', 16, 16),
    'tanya-36': ('custom', 'Тания, гл. 36', 'Tanya, ch. 36', 'Tanja, Kap. 36', 'Tanya, Part I; Likkutei Amarim 36:1', 'Chasidut',
                 'Chasidut/Chabad/Tanya/Hebrew/Kehot Publication Society.json',
                 'Chasidut/Chabad/Tanya/English/Kehot Publication Society English Translation.json', None,
                 ['Part I; Likkutei Amarim', '', 35, 0]),
    # «Нифлаот Ребе» · Лех леха: «Буква, которая не ушла» (Ликутей сихот, т. 25, Лех леха 3)
    # и «Три жертвенника» (т. 30, Лех леха 1)
    'gen-17-5': ('Genesis', 17, 5, 5),
    'rashi-17-5': rashi(17, 5, 0),
    'gen-17-15': ('Genesis', 17, 15, 15),
    'rashi-17-15': rashi(17, 15, 0),
    'numbers-13-16': ('Numbers', 13, 16, 16),
    'berakhot-13a': ('Berakhot', '13a', 4, 6),
    'gen-21-12': ('Genesis', 21, 12, 12),
    'gen-3-16': ('Genesis', 3, 16, 16),
    'bava-metzia-71a': ('Bava Metzia', '71a', 2, 2),
    'gen-12-7': ('Genesis', 12, 7, 7),
    'gen-12-8': ('Genesis', 12, 8, 8),
    'gen-12-9': ('Genesis', 12, 9, 9),
    'gen-13-17': ('Genesis', 13, 14, 17),
    'gen-13-18': ('Genesis', 13, 18, 18),
    # «Нифлаот Ребе» · Лех леха, карточки
    'gen-12-1-only': ('Genesis', 12, 1, 1),
    'gen-12-2': ('Genesis', 12, 2, 2),
    'gen-12-3': ('Genesis', 12, 3, 3),
    'gen-12-11': ('Genesis', 12, 11, 11),
    'torah-ohr-lech-lecha': ('custom', 'Тора ор, Лех леха', 'Torah Ohr, Lech Lecha', 'Tora Or, Lech Lecha', 'Torah Ohr, Lech Lecha 1:2', 'Chasidut',
                             'Chasidut/Chabad/Torah Ohr/Hebrew/Kehot Publication Society.json',
                             'Chasidut/Chabad/Torah Ohr/English/Sefaria Community Translation.json', None,
                             ['Lech Lecha', 0, 1]),
    'rashi-12-7': rashi(12, 7, 0),
    'rashi-12-8': rashi(12, 8, 3),
    'bereshit-rabbah-39-16': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 39, 16, BR_DE),
    'tanchuma-lech-lecha-9': ('custom', 'Мидраш Танхума, Лех леха 9', 'Midrash Tanchuma, Lech Lecha 9', 'Midrasch Tanchuma, Lech Lecha 9', 'Midrash Tanchuma, Lech Lecha 9:3', 'Midrash',
                              'Midrash/Aggadah/Midrash Tanchuma/Hebrew/Midrash Tanchuma -- Torat Emet.json',
                              'Midrash/Aggadah/Midrash Tanchuma/English/Midrash Tanhuma-Yelammedenu, trans. Samuel A. Berman.json', None, ['Lech Lecha', 8, 2]),
    'ketubot-10b': ('Ketubot', '10b', 11, 11),
    'lev-18-5': ('Leviticus', 18, 5, 5),
    'chagigah-2a': ('Chagigah', '2a', 5, 5),
    'isaiah-52-8': ('Isaiah', 52, 8, 8),
    'samuel2-5-3': ('II Samuel', 5, 3, 3),
    'ezekiel-37-24': ('Ezekiel', 37, 24, 25),
    # «Нифлаот Ребе» · Вайера: «Союз навечно» (Ликутей сихот, т. 25, Вайера 3)
    'bereshit-rabbah-55-4': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 55, 4, BR_DE),
    'rashi-22-1': rashi(22, 1, 0),
    'gen-21-4': ('Genesis', 21, 4, 4),
    'gen-17-12': ('Genesis', 17, 12, 12),
    'gen-17-13': ('Genesis', 17, 13, 13),
    'gen-17-24': ('Genesis', 17, 24, 25),
    'gen-17-1': ('Genesis', 17, 1, 1),
    'rashi-17-1': rashi(17, 1, 2),
    'yoma-28b': ('Yoma', '28b', 8, 8),
    'nedarim-32a': ('Nedarim', '32a', 17, 17),
    # «Нифлаот Ребе» · Хаей Сара: «Да живёт царь Давид вовеки» (Ликутей сихот, т. 25, Хаей Сара 3)
    'kings1-1-1': ('I Kings', 1, 1, 1),
    'kings1-1-30': ('I Kings', 1, 30, 31),
    'kings1-1-46': ('I Kings', 1, 46, 46),
    'kings1-2-12': ('I Kings', 2, 12, 12),
    'kings1-8-16': ('I Kings', 8, 16, 16),
    'gen-24-1': ('Genesis', 24, 1, 1),
    'gen-25-5': ('Genesis', 25, 5, 6),
    'gen-25-11': ('Genesis', 25, 11, 11),
    'rashi-25-11': rashi(25, 11, 0),
    'sanhedrin-89b': ('Sanhedrin', '89b', 13, 13),
    'horayot-11b': ('Horayot', '11b', 9, 11),
    'megillah-14a-2': ('Megillah', '14a', 17, 17),
    'samuel1-2-1': ('I Samuel', 2, 1, 1),
    'samuel2-7-16': ('II Samuel', 7, 16, 16),
    'rambam-kings-1-7': kings(7),
    'rambam-kings-1-8': kings(8),
    'rambam-kings-1-9': kings(9),
    'rambam-vessels-1-7': vessels(7),
    'rambam-vessels-1-11': vessels(11),
    'ex-30-31': ('Exodus', 30, 31, 31),
    'chron1-22-9': ('I Chronicles', 22, 9, 10),
    'chron1-28-4': ('I Chronicles', 28, 4, 5),
    'ps-78-70': ('Psalms', 78, 70, 70),
    'ps-89-31': ('Psalms', 89, 31, 34),
    'neh-9-7': ('Nehemiah', 9, 7, 7),
    'nedarim-31a': ('Nedarim', '31a', 7, 7),
    'berakhot-16b': ('Berakhot', '16b', 12, 12),
    'ps-132-14': ('Psalms', 132, 14, 14),
    # «Нифлаот Ребе» · Толдот: «Пепел Ицхака» (Ликутей сихот, т. 25, Толдот 3)
    'gen-26-2': ('Genesis', 26, 2, 3),
    'rashi-26-2': rashi(26, 2, 0),
    'bereshit-rabbah-64-3': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 64, 3, BR_DE),
    'gen-22-13': ('Genesis', 22, 13, 13),
    'rashi-22-13': rashi(22, 13, 4),
    'rashi-lev-26-42': ('custom', 'Раши, Ваикра 26:42', 'Rashi, Leviticus 26:42', 'Raschi, Wajikra 26,42', 'Rashi on Leviticus 26:42:2', 'Commentary',
                        RASHI_LEV + 'Hebrew/' + RASHI_ED, RASHI_LEV + 'English/' + RASHI_ED, None, [25, 41, 1]),
    'zevachim-62a': ('Zevachim', '62a', 4, 4),
    'lev-6-3': ('Leviticus', 6, 3, 4),
    'rashi-lev-6-4': ('custom', 'Раши, Ваикра 6:4', 'Rashi, Leviticus 6:4', 'Raschi, Wajikra 6,4', 'Rashi on Leviticus 6:4:2', 'Commentary',
                      RASHI_LEV + 'Hebrew/' + RASHI_ED, RASHI_LEV + 'English/' + RASHI_ED, None, [5, 3, 1]),
    'ex-29-37': ('Exodus', 29, 37, 37),
    'gen-8-21': ('Genesis', 8, 21, 21),
    'menachot-43b': ('Menachot', '43b', 10, 10),
    'avot-2-12': ('custom', 'Пиркей авот 2:12', 'Pirkei Avot 2:12', 'Pirke Awot 2,12', 'Pirkei Avot 2:12', 'Mishnah',
                  AVOT + 'Hebrew/Torat Emet 357.json', AVOT + 'English/The Mishna with Obadiah Bartenura by Rabbi Shraga Silverstein.json',
                  (AVOT + 'English/Mischnajot mit deutscher Übersetzung und Erklärung. Berlin 1887-1933 [de].json', [1, 11]), [1, 11]),
    'prov-3-6': ('Proverbs', 3, 6, 6),
    'pdre-31': ('custom', 'Пиркей де-рабби Элиэзер, гл. 31', 'Pirkei DeRabbi Eliezer 31', 'Pirke de-Rabbi Elieser, Kap. 31', 'Pirkei DeRabbi Eliezer 31:10', 'Midrash',
                PDRE + 'Hebrew/Pirke DeRabbi Eliezer, Sefaria Vocalized Edition.json', PDRE + 'English/Pirke de Rabbi Eliezer, trans. Rabbi Gerald Friedlander, London, 1916.json', None, [30, 9]),
    'pdre-33': ('custom', 'Пиркей де-рабби Элиэзер, гл. 33', 'Pirkei DeRabbi Eliezer 33', 'Pirke de-Rabbi Elieser, Kap. 33', 'Pirkei DeRabbi Eliezer 33:1', 'Midrash',
                PDRE + 'Hebrew/Pirke DeRabbi Eliezer, Sefaria Vocalized Edition.json', PDRE + 'English/Pirke de Rabbi Eliezer, trans. Rabbi Gerald Friedlander, London, 1916.json', None, [32, 0]),
    'gen-26-12': ('Genesis', 26, 12, 12),
    'hosea-10-12': ('Hosea', 10, 12, 12),
    'berakhot-26b': ('Berakhot', '26b', 3, 3),
    'rambam-kings-9-1': rambam(MT_KINGS, 'Законы царей', 'Laws of Kings', 'Gesetze der Könige', 'Mishneh Torah, Kings and Wars', 9, 1, MT_KINGS_DE),
    # «Нифлаот Ребе» · Ваеце: «Вернусь с миром» (Ликутей сихот, т. 25, 10 кислева)
    'gen-28-20': ('Genesis', 28, 20, 21),
    'gen-31-24': ('Genesis', 31, 24, 24),
    'gen-31-29': ('Genesis', 31, 29, 29),
    'gen-31-44': ('Genesis', 31, 44, 44),
    'gen-32-2': ('Genesis', 32, 2, 2),
    'rashi-11-32': rashi(11, 32, 1),
    'ps-55-19': ('Psalms', 55, 19, 19),
    'sanhedrin-24a': ('Sanhedrin', '24a', 17, 17),
    'berakhot-58a': ('Berakhot', '58a', 2, 2),
    'ex-23-2': ('Exodus', 23, 2, 2),
    'sanhedrin-36a': ('Sanhedrin', '36a', 15, 15),
    'tanya-ih-26': ('custom', 'Тания, Игерет ґа-кодеш 26', 'Tanya, Iggeret HaKodesh 26', 'Tanja, Iggeret HaKodesch 26', 'Tanya, Part IV; Iggeret HaKodesh 26:2', 'Chasidut',
                    'Chasidut/Chabad/Tanya/Hebrew/Kehot Publication Society.json',
                    'Chasidut/Chabad/Tanya/English/Kehot Publication Society English Translation.json', None,
                    ['Part IV; Iggeret HaKodesh', 25, 1]),
    # Бааль ґа-Турим · Ваишлах (урок №10)
    'gen-32-5': ('Genesis', 32, 5, 5),
    'gen-32-6': ('Genesis', 32, 6, 6),
    'gen-32-11': ('Genesis', 32, 11, 11),
    'gen-32-12': ('Genesis', 32, 12, 12),
    'gen-32-14': ('Genesis', 32, 14, 14),
    'gen-32-25': ('Genesis', 32, 25, 27),
    'gen-33-3': ('Genesis', 33, 3, 4),
    'gen-33-9': ('Genesis', 33, 9, 9),
    'gen-36-31': ('Genesis', 36, 31, 31),
    'prov-24-16': ('Proverbs', 24, 16, 16),
    'rashi-32-5': rashi(32, 5, 0),
    'rashi-33-4': rashi(33, 4, 1),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(32, 14), (32, 26), (32, 27), (33, 3), (33, 4), (33, 9), (36, 31)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(32, 5, 0), (32, 6, 0), (32, 6, 1), (32, 11, 1), (32, 12, 0), (32, 25, 1), (32, 25, 2)]},
    # «Нифлаот Ребе» · Ваишлах: «Чудо в глазах народов» (Ликутей сихот, т. 25, 19 кислева)
    'gen-32-29': ('Genesis', 32, 29, 29),
    'gen-34-25': ('Genesis', 34, 25, 25),
    'rambam-kings-9-14': rambam(MT_KINGS, 'Законы царей', 'Laws of Kings', 'Gesetze der Könige', 'Mishneh Torah, Kings and Wars', 9, 14, MT_KINGS_DE),
    'ps-118-23': ('Psalms', 118, 23, 23),
    'prov-5-16': ('Proverbs', 5, 16, 16),
    'megillah-29a': ('Megillah', '29a', 3, 3),
    'micah-7-15': ('Micah', 7, 15, 15),
    'deut-4-20': ('Deuteronomy', 4, 20, 20),
    'ex-5-2': ('Exodus', 5, 2, 2),
    'ex-7-5': ('Exodus', 7, 5, 5),
    'gen-41-16': ('Genesis', 41, 16, 16),
    'judges-8-16': ('Judges', 8, 16, 16),
    'zeph-3-9': ('Zephaniah', 3, 9, 9),
    'isaiah-40-5': ('Isaiah', 40, 5, 5),
    'isaiah-61-5': ('Isaiah', 61, 5, 5),
    'deut-4-35': ('Deuteronomy', 4, 35, 35),
    'rambam-yesodei-1-1': rambam(MT_YESODEI, 'Основы Торы', 'Foundations of the Torah', 'Grundlagen der Tora', 'Mishneh Torah, Foundations of the Torah', 1, 1, MT_KINGS_DE),
    'rambam-yesodei-1-4': rambam(MT_YESODEI, 'Основы Торы', 'Foundations of the Torah', 'Grundlagen der Tora', 'Mishneh Torah, Foundations of the Torah', 1, 4, MT_KINGS_DE),
    # Бааль ґа-Турим · Ваешев (урок №11)
    'gen-37-1': ('Genesis', 37, 1, 2),
    'gen-37-3': ('Genesis', 37, 3, 4),
    'gen-37-14': ('Genesis', 37, 14, 14),
    'gen-38-14': ('Genesis', 38, 14, 14),
    'gen-38-25': ('Genesis', 38, 25, 25),
    'gen-38-29': ('Genesis', 38, 29, 29),
    'gen-39-4': ('Genesis', 39, 4, 4),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(38, 29), (39, 4)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(37, 1, 2), (37, 2, 0), (37, 2, 1), (37, 3, 1), (37, 3, 2), (37, 3, 3), (37, 3, 4), (37, 3, 5), (37, 4, 0), (37, 4, 1), (37, 14, 2), (38, 14, 0), (38, 25, 1)]},
    # Бааль ґа-Турим · Микец (урок №12)
    'gen-41-1': ('Genesis', 41, 1, 2),
    'gen-41-45': ('Genesis', 41, 45, 45),
    'gen-42-6': ('Genesis', 42, 6, 7),
    'gen-42-11': ('Genesis', 42, 11, 11),
    'gen-42-15': ('Genesis', 42, 15, 17),
    'gen-43-11': ('Genesis', 43, 11, 11),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(41, 2), (41, 5), (41, 34), (41, 40), (41, 45), (41, 50), (42, 6), (42, 15), (42, 17), (43, 11)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(41, 1, 0), (42, 7, 0), (42, 7, 1), (42, 11, 0), (42, 11, 2), (42, 11, 3)]},
    # Бааль ґа-Турим · Ваигаш (урок №13)
    'gen-44-18': ('Genesis', 44, 18, 18),
    'gen-45-19': ('Genesis', 45, 19, 21),
    'gen-45-24': ('Genesis', 45, 24, 24),
    'gen-45-26': ('Genesis', 45, 26, 27),
    'gen-46-2': ('Genesis', 46, 2, 4),
    'gen-46-5': ('Genesis', 46, 5, 5),
    'gen-47-6': ('Genesis', 47, 6, 6),
    'rashi-45-24': rashi(45, 24, 0),
    'rashi-45-27': rashi(45, 27, 0),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(44, 29), (45, 11), (45, 26), (45, 27), (46, 2), (46, 23), (47, 7)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(44, 18, 0), (44, 18, 1), (44, 20, 1), (45, 24, 0), (45, 24, 1), (46, 4, 0), (47, 6, 0)]},
}

# «Нифлаот Ребе» · Микец (`21-rebbe-miketz`): «Ликутей сихот», т. 25, Микец 2 — вопрос к Раши на «וא-ל ש-די יתן לכם רחמים» (Берешит 43:14)
SOURCES.update({
    'gen-43-12': ('Genesis', 43, 12, 14),
    'rashi-43-14': rashi(43, 14, 0),
    'gen-21-17': ('Genesis', 21, 17, 17),
    'rashi-21-17': rashi(21, 17, 0),
    'gen-28-3': ('Genesis', 28, 3, 3),
    'gen-42-2': ('Genesis', 42, 2, 2),
    'rashi-42-2': rashi(42, 2, 0),
    'gen-42-21': ('Genesis', 42, 21, 21),
    'gen-42-28': ('Genesis', 42, 28, 28),
    'gen-42-36': ('Genesis', 42, 36, 36),
    'gen-42-38': ('Genesis', 42, 38, 38),
    'deut-15-18': ('Deuteronomy', 15, 18, 18),
    'gen-42-29': ('Genesis', 42, 29, 34),
    'bereshit-rabbah-92-3': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 92, 3, BR_DE),
    'bereshit-rabbah-82-6': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 82, 6, BR_DE),
    'rambam-chanukah-3-1': rambam(MT_CHANUKAH, 'Законы Мегилы и Хануки', 'Laws of Megillah and Chanukah', 'Gesetze über Megilla und Chanukka',
                                  'Mishneh Torah, Scroll of Esther and Hanukkah', 3, 1),
    'niddah-31a': ('Niddah', '31a', 14, 16),
})

# «Нифлаот Ребе» · Ваигаш (`23-rebbe-vayigash`): «Ликутей сихот», т. 30, Ваигаш 1 — «ערבות» Йеґуды (Берешит 44:32, 43:9),
# Бава Батра 173б, «все Израиль — поручители друг за друга» (Швуот 39а), десятое тевета, два «дерева» (Йехезкель 37)
SOURCES.update({
    'gen-44-32': ('Genesis', 44, 32, 32),
    'rashi-44-32': rashi(44, 32, 0),
    'gen-43-8': ('Genesis', 43, 8, 9),
    'bava-batra-173b': ('Bava Batra', '173b', 8, 11),
    'prov-6-1': ('Proverbs', 6, 1, 3),
    'shevuot-39a': ('Shevuot', '39a', 21, 21),
    'tanya-32': ('custom', 'Тания, гл. 32', 'Tanya, ch. 32', 'Tanja, Kap. 32', 'Tanya, Part I; Likkutei Amarim 32:2', 'Chasidut',
                 'Chasidut/Chabad/Tanya/Hebrew/Kehot Publication Society.json',
                 'Chasidut/Chabad/Tanya/English/Kehot Publication Society English Translation.json', None,
                 ['Part I; Likkutei Amarim', '', 31, 1]),
    'samuel2-7-23': ('II Samuel', 7, 23, 23),
    'deut-29-9': ('Deuteronomy', 29, 9, 10),
    'gen-49-10': ('Genesis', 49, 10, 10),
    'ezekiel-24-2': ('Ezekiel', 24, 2, 2),
    'kings2-25-1': ('II Kings', 25, 1, 1),
    'ps-122-3': ('Psalms', 122, 3, 3),
    'hosea-4-17': ('Hosea', 4, 17, 17),
    'lev-19-17': ('Leviticus', 19, 17, 18),
    'avot-1-12': ('custom', 'Пиркей авот 1:12', 'Pirkei Avot 1:12', 'Pirke Awot 1,12', 'Pirkei Avot 1:12', 'Mishnah',
                  AVOT + 'Hebrew/Torat Emet 357.json', AVOT + 'English/The Mishna with Obadiah Bartenura by Rabbi Shraga Silverstein.json',
                  (AVOT + 'English/Mischnajot mit deutscher Übersetzung und Erklärung. Berlin 1887-1933 [de].json', [0, 11]), [0, 11]),
    'ezekiel-37-16': ('Ezekiel', 37, 16, 22),
})

# Бааль ґа-Турим · Ваехи (урок №14, `24-baal-haturim-vayechi`): Берешит 47:28–50:26
SOURCES.update({
    'gen-47-28': ('Genesis', 47, 28, 28),
    'gen-47-29': ('Genesis', 47, 29, 29),
    'gen-31-32': ('Genesis', 31, 32, 32),
    'gen-48-22': ('Genesis', 48, 22, 22),
    'gen-49-1': ('Genesis', 49, 1, 2),
    'gen-49-3': ('Genesis', 49, 3, 4),
    'gen-49-21': ('Genesis', 49, 21, 21),
    'gen-49-27': ('Genesis', 49, 27, 27),
    'chron1-5-1': ('I Chronicles', 5, 1, 1),
    'jer-31-34': ('Jeremiah', 31, 34, 35),
    'judges-5-1': ('Judges', 5, 1, 1),
    'rashi-47-29': rashi(47, 29, 0),
    'rashi-47-29-4': rashi(47, 29, 3),
    'rashi-48-22-3': rashi(48, 22, 2),
    'rashi-49-1': rashi(49, 1, 0),
    'rashi-49-10-3': rashi(49, 10, 2),
    **{f'bht-{c}-{v}': bht(c, v) for c, v in [(48, 22), (49, 1), (49, 3), (49, 27), (50, 24)]},
    **{f'bht-{c}-{v}-{k + 1}': bht_one(c, v, k) for c, v, k in [(47, 28, 0), (47, 28, 1), (47, 28, 3), (47, 29, 1), (47, 29, 3), (49, 2, 1), (49, 10, 1), (49, 21, 1)]},
})

# «Нифлаот Ребе» · Ваехи (`25-rebbe-vayechi`): «Ликутей сихот», т. 25, Ваехи 2 — «Биньямин — волк, терзающий» (Берешит 49:27, Раши),
# Шофтим 21:21, Шмуэль I 14:47, Эстер 8:1, 8:7, Берешит Раба 99:3, Берешит 50:19–20
SOURCES.update({
    'rashi-49-27': rashi(49, 27, 0),
    'rashi-49-27-2': rashi(49, 27, 1),
    'rashi-49-27-3': rashi(49, 27, 2),
    'judges-21-21': ('Judges', 21, 21, 21),
    'samuel1-14-47': ('I Samuel', 14, 47, 47),
    'esther-8-1': ('Esther', 8, 1, 1),
    'esther-8-7': ('Esther', 8, 7, 7),
    'bereshit-rabbah-99-3': rabbah('Bereshit Rabbah', 'Берешит Раба', 'Bereshit Rabbah', 'Bereschit Rabba', 99, 3, BR_DE),
    'gen-50-20': ('Genesis', 50, 19, 20),
})

# «Бааль ґа-Турим: Шмот» (`26-baal-haturim-shemot`) — первый урок книги Шмот: комментарии на Шмот 1:1–5:3 (английского
# «Кицур Бааль ґа-Турим» к этим стихам на Sefaria нет — переводы проекта), Раши, Брахот 8а–б (дважды Писание и один раз
# перевод), Сота 12б (дочь фараона), Рут 1:1, Мишлей 4:2, Пасхальная Агада (знаки рабби Йеґуды; рабби Элиэзер — каждая казнь
# из четырёх) и Шмот Раба 8:3 (посох: сорок сэа, на нём вырезаны казни)
HAGGADAH = 'Liturgy/Haggadah/Pesach Haggadah/'
def haggadah_plagues(k):
    return ('custom', 'Пасхальная Агада, «Десять казней»', 'Pesach Haggadah, The Ten Plagues', 'Pessach-Haggada, Die zehn Plagen',
            f'Pesach Haggadah, Magid, The Ten Plagues {k + 1}', 'Haggadah', HAGGADAH + 'Hebrew/Pesach Haggadah.json', HAGGADAH + 'English/Sefaria Edition.json', None,
            ['Magid', 'The Ten Plagues', k])
SOURCES.update({
    **{f'ex-{c}-{v}': ('Exodus', c, v, v) for c, v in [(1, 1), (1, 7), (1, 10), (1, 14), (2, 1), (2, 2), (2, 5), (3, 7), (3, 18), (3, 20), (4, 2), (4, 17)]},
    'ex-3-2': ('Exodus', 3, 2, 4),
    **{f'bht-ex-{c}-{v}': bht_in('Exodus', c, v) for c, v in [(1, 7), (1, 14), (2, 1), (3, 20), (4, 2), (4, 17), (5, 3)]},
    **{f'bht-ex-{c}-{v}-{k + 1}': bht_in('Exodus', c, v, k) for c, v, k in [(1, 1, 0), (1, 1, 1), (1, 1, 2), (1, 10, 0), (2, 2, 0), (2, 5, 0), (3, 7, 0)]},
    'rashi-ex-1-1': rashi_in('Exodus', 1, 1, 0),
    'rashi-ex-1-7': rashi_in('Exodus', 1, 7, 1),
    'rashi-ex-2-2': rashi_in('Exodus', 2, 2, 0),
    'rashi-ex-3-2': rashi_in('Exodus', 3, 2, 1),
    'berakhot-8a-30': [('Berakhot', '8a', 29, 29), ('Berakhot', '8b', 0, 0)],
    'sotah-12b': ('Sotah', '12b', 1, 1),
    'ruth-1-1': ('Ruth', 1, 1, 1),
    'prov-4-2': ('Proverbs', 4, 2, 2),
    'haggadah-simanim': haggadah_plagues(16),
    'haggadah-four-plagues': haggadah_plagues(18),
    'shemot-rabbah-8-3': rabbah('Shemot Rabbah', 'Шмот Раба', 'Shemot Rabbah', 'Schemot Rabba', 8, 3, SR_DE),
})

# «Бааль ґа-Турим по дням» (src/core/turimDaily.ts): the verse of every Baal HaTurim comment, one verse each — `torah-<ch>-<v>`,
# with vowel points (Tanach with Nikkud) and the Names as on Sefaria
SOURCES['torah-26-20-22'] = ('Genesis', 26, 20, 22)
# «Бааль ґа-Турим: Ваэра» (`27-baal-haturim-vaera`): комментарии на Шмот 6:3–9:29 (английского «Кицур Бааль ґа-Турим» на Sefaria
# нет — переводы проекта), Раши, Йехезкель 29:3 («большой змей»), Псахим 53б (лягушки и печь), Сота 11а (три советника)
SOURCES.update({
    'ex-6-2': ('Exodus', 6, 2, 4), 'ex-6-5': ('Exodus', 6, 5, 7),
    **{f'ex-{c}-{v}': ('Exodus', c, v, v) for c, v in [(6, 9), (7, 3), (7, 9), (7, 16), (8, 1), (9, 17), (9, 29), (20, 15)]},
    'ex-12-40': ('Exodus', 12, 40, 41),
    **{f'bht-ex-{c}-{v}': bht_in('Exodus', c, v) for c, v in [(6, 5), (7, 3), (7, 9), (7, 16), (8, 1), (9, 17), (9, 29)]},
    **{f'bht-ex-{c}-{v}-{k + 1}': bht_in('Exodus', c, v, k) for c, v, k in [(6, 3, 2), (6, 4, 0), (6, 4, 1), (6, 6, 0), (6, 6, 1), (6, 9, 0)]},
    'rashi-ex-6-9': rashi_in('Exodus', 6, 9, 1),
    'rashi-ex-20-15': rashi_in('Exodus', 20, 15, 1),
    'num-20-25': ('Numbers', 20, 25, 25),
    'ezekiel-29-3': ('Ezekiel', 29, 3, 3),
    'pesachim-53b': ('Pesachim', '53b', 7, 7),
    'sotah-11a-12': ('Sotah', '11a', 11, 11),
})
# «Нифлаот Ребе» · Шмот (src/lessons/28-rebbe-shemot, «Ликутей сихот», т. 26, Шмот 3)
SOURCES.update({
    'ex-1-22': ('Exodus', 1, 22, 22),
    'ex-3-8': ('Exodus', 3, 8, 8),
    'ex-3-13': ('Exodus', 3, 13, 13),
    'ex-3-14': ('Exodus', 3, 14, 14),
    'ex-3-15': ('Exodus', 3, 15, 15),
    'gen-50-25': ('Genesis', 50, 25, 25),
    'isaiah-63-9': ('Isaiah', 63, 9, 9),
    'ps-135-13': ('Psalms', 135, 13, 13),
    'rashi-1-1-3': rashi(1, 1, 2),
    'rashi-ex-2-23-2': rashi_in('Exodus', 2, 23, 1),
    'rashi-ex-3-14': rashi_in('Exodus', 3, 14, 0),
    'rashi-ex-3-15': rashi_in('Exodus', 3, 15, 0),
    'rashi-ex-3-15-2': rashi_in('Exodus', 3, 15, 1),
    'rashi-ex-20-21-5': rashi_in('Exodus', 20, 21, 4),
    'berakhot-9b-6': ('Berakhot', '9b', 5, 5),
    'pesachim-50a-19': ('Pesachim', '50a', 18, 18),
    'pesachim-50a-21': ('Pesachim', '50a', 20, 20),
})
# «Нифлаот Ребе» · Ваэра (src/lessons/29-rebbe-vaera, «Ликутей сихот», т. 26, Ваэра 2)
SOURCES.update({
    'ex-4-3': ('Exodus', 4, 3, 4),
    'ex-4-6': ('Exodus', 4, 6, 7),
    'ex-7-10': ('Exodus', 7, 10, 12),
    'ex-7-12': ('Exodus', 7, 12, 12),
    'ex-7-15': ('Exodus', 7, 15, 15),
    'ex-7-17': ('Exodus', 7, 17, 17),
    'ex-9-24': ('Exodus', 9, 24, 24),
    'rashi-ex-7-9': rashi_in('Exodus', 7, 9, 0),
    'rashi-ex-7-12': rashi_in('Exodus', 7, 12, 0),
    'rashi-ex-9-8-4': rashi_in('Exodus', 9, 8, 3),
    'rashi-ex-9-24': rashi_in('Exodus', 9, 24, 0),
    'shabbat-97a-7': ('Shabbat', '97a', 6, 6),
    'shemot-rabbah-9-7': rabbah('Shemot Rabbah', 'Шмот Раба', 'Shemot Rabbah', 'Schemot Rabba', 9, 7, SR_DE)[:8] + (None, [8, 6]),
    'pesachim-116b-3': ('Pesachim', '116b', 2, 2),
    'yoma-9b-8': ('Yoma', '9b', 7, 7),
    'tanya-32-5': ('custom', 'Тания, гл. 32', 'Tanya, ch. 32', 'Tanja, Kap. 32', 'Tanya, Part I; Likkutei Amarim 32:5', 'Chasidut',
                   'Chasidut/Chabad/Tanya/Hebrew/Kehot Publication Society.json',
                   'Chasidut/Chabad/Tanya/English/Kehot Publication Society English Translation.json', None,
                   ['Part I; Likkutei Amarim', '', 31, 4]),
    'tanya-32-6': ('custom', 'Тания, гл. 32', 'Tanya, ch. 32', 'Tanja, Kap. 32', 'Tanya, Part I; Likkutei Amarim 32:6', 'Chasidut',
                   'Chasidut/Chabad/Tanya/Hebrew/Kehot Publication Society.json',
                   'Chasidut/Chabad/Tanya/English/Kehot Publication Society English Translation.json', None,
                   ['Part I; Likkutei Amarim', '', 31, 5]),
})
# «Бааль ґа-Турим: Бо» (`30-baal-haturim-bo`): комментарии на Шмот 10:1–13:10 (переводы — проекта), Раши, Мишна Рош ґа-Шана 1:1
# (новый год царей), Йехезкель 24:17 («пеэр» — тфилин)
SOURCES.update({
    'ex-10-7': ('Exodus', 10, 7, 9), 'ex-12-3': ('Exodus', 12, 3, 4),
    **{f'ex-{c}-{v}': ('Exodus', c, v, v) for c, v in [(10, 1), (10, 10), (10, 14), (10, 28), (20, 11), (12, 2), (12, 13), (12, 15), (12, 22), (12, 42), (13, 9), (13, 10)]},
    **{f'bht-ex-{c}-{v}': bht_in('Exodus', c, v) for c, v in [(10, 10), (10, 14), (12, 13), (12, 15), (12, 42)]},
    **{f'bht-ex-{c}-{v}-{k + 1}': bht_in('Exodus', c, v, k) for c, v, k in [(10, 1, 1), (10, 7, 1), (10, 8, 0), (10, 28, 0), (12, 2, 0), (12, 4, 0), (12, 22, 1), (13, 10, 0)]},
    'rashi-ex-10-10': rashi_in('Exodus', 10, 10, 1),
    'rashi-ex-12-6': rashi_in('Exodus', 12, 6, 0),
    'rashi-ex-12-42': rashi_in('Exodus', 12, 42, 1),
    'num-14-29': ('Numbers', 14, 29, 30),
    'ezekiel-24-17': ('Ezekiel', 24, 17, 17),
    'mishnah-rh-1-1': ('custom', 'Мишна, Рош ґа-Шана 1:1', 'Mishnah Rosh Hashanah 1:1', 'Mischna, Rosch HaSchana 1,1', 'Mishnah Rosh Hashanah 1:1', 'Mishnah',
                       'Mishnah/Seder Moed/Mishnah Rosh Hashanah/Hebrew/Torat Emet 357.json', 'Mishnah/Seder Moed/Mishnah Rosh Hashanah/English/Mishnah Yomit by Dr. Joshua Kulp.json',
                       ('Mishnah/Seder Moed/Mishnah Rosh Hashanah/English/Mischnajot mit deutscher Übersetzung und Erklärung. Berlin 1887-1933 [de].json', [0, 0]), [0, 0]),
})
# «Беседы Ребе по дням» · Ваеце (src/lessons/16-rebbe-vayetze, `daily`): стихи бесед и слова Раши, о которых говорит Ребе
SOURCES['torah-28-20-22'] = ('Genesis', 28, 20, 22)
for _c, _v in [(28, 13), (29, 28), (29, 32), (30, 43), (31, 6), (31, 17), (32, 2)]:
    SOURCES.setdefault(f'torah-{_c}-{_v}', ('Genesis', _c, _v, _v))
SOURCES.update({
    'rashi-28-10-2': rashi(28, 10, 1),
    'rashi-28-11-2': rashi(28, 11, 1),
    'rashi-28-13-3': rashi(28, 13, 2),
    'rashi-29-32': rashi(29, 32, 0),
    'rashi-31-17': rashi(31, 17, 0),
    'rashi-32-2': rashi(32, 2, 0),
})
# «נקרה» — слово стиха 3:18, о котором комментарий, записанный на Sefaria у 5:3 (там в Торе — «נקרא»): день «по дням» — на 3:18
SOURCES.setdefault('torah-ex-3-18', ('Exodus', 3, 18, 18))
_BOOK_OF_TAG = {tag: book for book, tag in TORAH_TAG.items()}
for _id in [k for k in SOURCES if k.startswith('bht-')]:
    _p = _id.split('-')[1:]
    _book, _tag = ('Genesis', '') if _p[0].isdigit() else (_BOOK_OF_TAG[_p[0]], _p[0] + '-')
    if _tag: _p = _p[1:]
    _c, _v = int(_p[0]), int(_p[1])
    SOURCES.setdefault(f'torah-{_tag}{_c}-{_v}', (_book, _c, _v, _v))

# Misprints of an edition, corrected in the Hebrew (shown on the site as «исправлена опечатка: X → Y»):
# only an obvious letter slip that the commentary itself contradicts (חמם — the word of the verse is חמס).
FIXES = {
    'bht-6-11-2': [('חמם', 'חמס')],
    'bht-25-27': [('משכנכנסו', 'משנכנסו')],
    'bht-45-24-2': [('אליהם אל תרגזו', 'אלהם אל תרגזו')],
    'bht-ex-6-3-3': [('כדא. תא', 'כדאיתא'), ('עיצמם', 'עצמם')],
    'bht-ex-6-4-1': [('שנ. ם', 'שנים')],
    'bht-ex-6-6-1': [('שהוליר', 'שהוליד')],
    'bht-ex-2-1': [('יע". אותה הליכה', 'וע"י אותה הליכה')],
}

# Gematriot of a comment that don't add up in our spelling are not quoted (CLAUDE.md: a number that doesn't add up
# is left out of the lesson): the phrase is cut from the Hebrew and replaced by «…»; the project's translations
# (src/sources/ru|en|de.ts) leave it out the same way.
CUTS = {
    'bht-4-18': [('ושהד"י בגימטריא מטטרון ', '… ')],
    'bht-7-11': [(' וארובות השמים. בגימטריא שלקח שני כוכבים מכימה:', ' …')],
    'bht-12-2-3': [(', ואברכך, בגימטריא אברהם:', ' …')],
    'bht-15-5-1': [('<b>ויוצא אתו החוצה</b> בגימטריא איצטגנינותך: כה יהיה זרעך', '… <b>כה יהיה זרעך</b>')],
    'bht-18-7-2': [(' ואל הבקר רץ. בגימטריא רץ למערה:', ' …')],
    'bht-18-18-2': [(' וזה שנאמר ס"י כ"ן יבורך גבר:', ' …')],
    'bht-25-27': [('<b> יושב אוהלים</b> עולה ת"י שכך שרתה שכינה באהל: יעקב', '… <b>יעקב</b>'), (' ובגימטריא [וירחך] לא יאסף', '')],
    'bht-18-19': [('אשר יצוה בגימטריא תורה ובגימטריא ברית', 'אשר יצוה … בגימטריא ברית')],
    'bht-33-4': [(' דור חרבות שני"ו בגימטריא עשו:', ' …')],
    'bht-44-18-1': [(' ובגימטריא גם נכנס לפיוס דלשלשה דברים נכנס (וערש"י)', ' …')],
    'bht-37-2-1': [('<b>דבתם רעה</b> בגימטריא שהם אכלו באבר מן החי. דבתם.', '… <b>דבתם</b>')],
    'bht-47-28-1': [('וירבו מאד ויחי יעקב. בגימטריא ראה ס\' רבוא וזהו שנאמר בראותו ילדיו בראותו אותיות רבואות, ילדיו. עולה ס\', לומר שראה ס\' רבוא מילדיו ד"א וירבו מאד ויחי יעקב מלמד שראה ל\' רבוא דלקמן קאמר במאד מאד והוא ס\' רבוא והכא לא כתיב אלא חד מאד דהיינו החצי וכן כתיכ לקמן ו\' לשונות והם פרו וישרצו וירבו ויעצמו במאד מאד והכא לא כתיבי אלא תלתא ויפרו וירבו מאד ולהאי לישנא דרוש הכי כי בראותו ילדיו כ"י עולה ל\' שראה ל\' רבואות מילדיו. ד"א ', '… ')],
    'bht-ex-6-6-2': [(' והוצאתי והצלתי וגאלתי ולקחתי בגימ\' זה עני בישראל לא יפחתו לו מארבע כוסות:', ' …')],
    'bht-ex-12-2-1': [(" מתחילים עיבור החודש בג' לכן ג\"פ חודש בפסוק ונושאין ונותנין בה\' שאלו הג\"פ א' חודש ב' מהם חדשי חדשים שהם חמשה וגומרים בז' שד\"פ כתיב עוד חודש בפרשה וכשתסיר ג\"פ חודש שבפסוק ישארו ז' תיבות דשבעה עולים לעיבור השנה:", ' …')],
    'bht-49-27': [('<b>ולערב יחלק שלל</b> בגימטריא והם הקרבנות. ', '… ')],
}

# A long paragraph of a midrash quoted only from these words on (the project's translations — the same part)
HE_FROM = {
    'shemot-rabbah-9-7': 'בְּאוֹתָהּ שָׁעָה אָמַר הַקָּדוֹשׁ',
}

# Chapter headings of an English edition that sit inside the quoted paragraph (Friedlander's PdRE 33) are cut
EN_CUTS = {
    'pdre-33': ['<b>ELISHA AND THE SHUNAMMITE WOMAN </b> '],
}

# Misprints of an English edition (brackets that changed places next to a Hebrew word): [as printed, corrected]
EN_FIXES = {
    'isaiah-63-9': [('days of old. .', 'days of old.')],
    'rashi-ex-3-15': [('read as אדני;', 'read as אדנ״י;')],
    'pesachim-50a-19': [('<i>Adonai</i>', '<i>Ado-nai</i>')],
    'rashi-48-22-3': [('(cf. Deuteronomy 60:17; Joseph therefore was to be regarded as the first-born)', '(Joseph therefore was to be regarded as the first-born)'), ('“For thou wilt make them שכם”', '(Psalms 21:13) “For thou wilt make them שכם”'), ('(Deuteronomy 60:8)', '(Psalms 60:8)')],
    'rashi-45-27': [('.(פג ', '')],
    'ex-6-2': [('יהוה', 'ה׳')],
    'rashi-42-2': [('(רד״ו (210 (Genesis Rabbah 91:2)', 'רד״ו (210) (Genesis Rabbah 91:2)')],
}

KIND = {
    'Torah': ('Тора', 'Torah'), 'Prophets': ('Пророки', 'Prophets'), 'Writings': ('Писания', 'Writings'),
    'Talmud': ('Гемара', 'Gemara'), 'Midrash': ('Мидраш', 'Midrash'), 'Chasidut': ('Хасидут', 'Chassidut'), 'Zohar': ('Зоґар', 'Zohar'),
    'Commentary': ('Комментарий', 'Commentary'), 'Targum': ('Таргум', 'Targum'),
    'Halakhah': ('Ґалаха', 'Halachah'), 'Mishnah': ('Мишна', 'Mishnah'), 'Haggadah': ('Агада', 'Haggadah'),
}
EN_BOOK = {'I Kings': 'I Kings', 'II Kings': 'II Kings'}
KIND_DE = {'Torah': 'Tora', 'Prophets': 'Propheten', 'Writings': 'Schriften', 'Talmud': 'Gemara', 'Midrash': 'Midrasch', 'Chasidut': 'Chassidut', 'Zohar': 'Sohar', 'Commentary': 'Kommentar', 'Targum': 'Targum', 'Halakhah': 'Halacha', 'Mishnah': 'Mischna', 'Haggadah': 'Haggada'}
DE_NAME = {
    'Genesis': 'Bereschit', 'Exodus': 'Schemot', 'Leviticus': 'Wajikra', 'Numbers': 'Bamidbar', 'Deuteronomy': 'Dewarim', 'Ezekiel': 'Jecheskel', 'Amos': 'Amos', 'I Chronicles': 'Diwre HaJamim I',
    'I Samuel': 'Schmuel I', 'II Samuel': 'Schmuel II', 'Nehemiah': 'Nechemja', 'Horayot': 'Horajot', 'I Kings': 'I Könige', 'II Kings': 'Melachim II', 'Isaiah': 'Jeschajahu', 'Jeremiah': 'Jirmejahu', 'Micah': 'Micha', 'Obadiah': 'Owadja', 'Psalms': 'Tehillim', 'Job': 'Ijob', 'Proverbs': 'Mischle', 'Ecclesiastes': 'Kohelet',
    'Berakhot': 'Berachot', 'Shabbat': 'Schabbat', 'Yevamot': 'Jewamot', 'Sotah': 'Sota', 'Chullin': 'Chullin',
    'Sukkah': 'Sukka', 'Chagigah': 'Chagiga', 'Megillah': 'Megilla', 'Ketubot': 'Ketubbot', 'Yoma': 'Joma', 'Pesachim': 'Pessachim', 'Nedarim': 'Nedarim', 'Bava Metzia': 'Bawa Mezia', 'Bava Batra': 'Bawa Batra', 'Shevuot': 'Schewuot', 'Sanhedrin': 'Sanhedrin', 'Niddah': 'Nidda', 'Zevachim': 'Sewachim', 'Menachot': 'Menachot', 'Hosea': 'Hoschea', 'Judges': 'Schoftim', 'Ruth': 'Rut', 'Esther': 'Ester', 'Zephaniah': 'Zefanja',
}

_cache = {}
def load(path):
    if path not in _cache:
        url = BASE + urllib.parse.quote(path)
        sys.stderr.write(f'  ↓ {path}\n')
        for attempt in range(5):  # the export sometimes drops connections: retry with backoff
            try:
                with urllib.request.urlopen(url, timeout=180) as r:
                    _cache[path] = json.load(r)
                break
            except OSError:
                if attempt == 4: raise
                time.sleep(2 ** (attempt + 1))
    return _cache[path]

def daf_index(daf):  # '61a' → 120 (Sefaria Talmud arrays start at 1a)
    n, side = int(daf[:-1]), daf[-1]
    return (n - 1) * 2 + (1 if side == 'b' else 0)

MARKS = '\u0591-\u05C7'
HOLY = re.compile(r'^[והבכלמש]*אלה(ים|יכם|יכן|ינו|יך|יו|יה|יהם|י)$')

def letter_at(w, k):
    """where the k-th letter (from 0) of a word stands in it — its vowel points come after it"""
    seen = -1
    for j, ch in enumerate(w):
        if '\u05D0' <= ch <= '\u05EA':
            seen += 1
            if seen == k:
                return j
    return len(w)

def respect_names(s):
    """יהוה → ה׳; אלהים and its forms → אלקים; «ה׳ צבאות» → «ה׳ צב-אות». In a verse with vowel points the points stay:
    לַיהוָה → לַה׳ (the prefix as written), אֱלֹהִים → אֱלֹקִים, צְבָאוֹת → צְבָ-אוֹת. «אלהי זהב» (an idol) is left as is."""
    # words joined by a maqaf (U+05BE, inside MARKS) are separate words: «דִּי־הֲוָה» is not the Name
    words = re.split(r'([^א-ת' + MARKS + r'׳״]+|\u05BE)', s)
    for i, w in enumerate(words):
        plain = re.sub('[' + MARKS + ']', '', w)
        if re.fullmatch('[והבכלמש]*יהוה', plain):  # the Name, perhaps with a prefix — not «ירמיהוה…» glued in a scan
            # the prefix stays as written; so does the end of the verse (׃ — it is inside MARKS)
            words[i] = w[:letter_at(w, len(plain) - 4)] + 'ה׳' + ('׃' if w.endswith('׃') else '')
        elif plain == 'צבאות' and i >= 2 and (
            re.sub('[' + MARKS + ']', '', words[i - 2]) in ('ה׳', 'בה׳', 'לה׳', 'אלקי', 'אלהי')
            or (re.sub('[' + MARKS + ']', '', words[i - 2]) in ('ה', 'בה', 'לה') and words[i - 1].startswith("'"))):
            # «ה׳ צבאות» — the Name Tzevaot is written with a hyphen
            words[i] = w[:letter_at(w, 2)] + '-' + w[letter_at(w, 2):]
        elif HOLY.match(plain) and not (plain.endswith('אלהי') and i + 2 < len(words) and re.sub('[' + MARKS + ']', '', words[i + 2]) == 'זהב'):
            # replace the ה of אלה… with ק, keeping vowel points
            pos = plain.index('אלה') + 2
            k = -1
            for j, ch in enumerate(w):
                if '\u05D0' <= ch <= '\u05EA':
                    k += 1
                    if k == pos:
                        words[i] = w[:j] + 'ק' + w[j + 1:]
                        break
    return ''.join(words)

def strip_notes(t):
    """Footnotes of an edition (<sup class="footnote-marker">N</sup><i class="footnote">…</i>) — whole, with nested <i>
    (E. Touger's Rambam: «<i>Horiot</i> 12a explains…»); a plain regex would stop at the first </i>."""
    out, pos = [], 0
    for m in re.finditer(r'<sup[^>]*>[^<]*</sup>\s*<i class="footnote">', t):
        if m.start() < pos: continue
        out.append(t[pos:m.start()])
        depth, i = 1, len(t)
        for tag in re.finditer(r'<(/?)i\b[^>]*>', t[m.end():]):
            depth += -1 if tag.group(1) else 1
            if depth == 0:
                i = m.end() + tag.end()
                break
        pos = i
    out.append(t[pos:])
    return ''.join(out)

def clean(s, lang, names=True):
    """names=False — иврит стиха Танаха как на Sefaria: Имена в полном написании (יְהֹוָה, אֱלֹהִים), без замен."""
    # a footnote: its marker and text (the marker must not reach over the verse to the next footnote)
    s = strip_notes(s)
    s = re.sub(r'<sup[^>]*>[^<]*</sup>\s*<i class="footnote">.*?</i>', '', s, flags=re.S)
    s = re.sub(r'<sup(?: class="endFootnote")?>-[a-z]</sup>', '', s)  # JPS 1985: «-a» closing a footnoted phrase
    s = re.sub(r'<i data-overlay[^>]*></i>', '', s)
    s = re.sub(r'<br\s*/?>', ' ', s)
    s = re.sub(r'<(?!/?(b|i)>)[^>]+>', '', s)          # keep only <b> and <i>
    s = re.sub(r'\s+', ' ', s).strip()
    if lang == 'he' and names:
        s = respect_names(s)
        # the Name Adnut, marked in the Tanach text with a joiner (א‍דני): written with a hyphen, like ה׳ —
        # with vowel points too (אֲדֹ-נָי); a joiner left anywhere else is not a letter and goes
        s = re.sub('(א[' + MARKS + ']*)\u200d([' + MARKS + ']*ד[' + MARKS + ']*)(?=נ)', r'\1\2-', s)
        s = s.replace('\u200d', '')
    if lang == 'ru':
        s = re.sub(r'\bБог(а|у|ом|е)?\b', lambda m: 'Б-г' + (m.group(1) or ''), s)
        s = re.sub(r'\bГосподь\b', 'Г-сподь', s)
        s = re.sub(r'\bГоспод(а|у|ом|е|и)\b', lambda m: 'Г-спод' + m.group(1), s)
        s = re.sub(r'\bБож(ий|ья|ье|ьи|ьего|ьей|ьему|ьим|ьих|ественн\w*)\b', lambda m: 'Б-ж' + m.group(1), s)
    if lang == 'en':
        s = re.sub(r'\bGod\b', 'G-d', s)
        s = re.sub(r'\bGOD\b', 'G-D', s)
        s = re.sub(r'\b(LORD|Lord)\b', 'L-rd', s)
    if lang == 'de':
        s = re.sub(r'\bGott(es|e)?\b', lambda m: 'G-tt' + (m.group(1) or ''), s)
        s = re.sub(r'\bGottes(?=[a-zäöüß])', 'G-ttes', s)  # Gottesgestalt → G-ttesgestalt
        s = re.sub(r'\bGöttlich', 'G-ttlich', s)
    return s

def meta(d):
    return {'title': d.get('versionTitle'), 'license': d.get('license'), 'source': d.get('versionSource')}

def tanakh_or_talmud(book, sec, a, b):
    folder, ru_name, kind = BOOK[book]
    if kind == 'Talmud':
        he_d, en_d = load(folder + BAVLI_HE), load(folder + BAVLI_EN)
        i = daf_index(sec)
        pick = lambda d: d['text'][i][a:b + 1]
        ru_d = None
        de_d = load(folder + BAVLI_DE)
    else:
        he_d, en_d = load(folder + TANAKH_NIKKUD), load(folder + TANAKH_EN)
        pick = lambda d: d['text'][sec - 1][a - 1:b]
        ru_d = load(folder + TORAH_RU) if kind == 'Torah' else None
        de_f = TORAH_DE if kind == 'Torah' else BOOK_DE.get(book, BERNFELD_DE)
        de_d = load(folder + de_f) if de_f else None
    return kind, ru_name, he_d, en_d, ru_d, de_d, pick

def label(book, sec, a, b, ru_name):
    rng = f'{a}' if a == b else f'{a}–{b}'
    de_name = DE_NAME[book]
    if isinstance(sec, str):
        n, side = sec[:-1], sec[-1]
        return f'{ru_name} {n}{"а" if side == "a" else "б"}', f'{book} {sec}', f'{de_name} {sec}'
    return f'{ru_name} {sec}:{rng}', f'{book} {sec}:{rng}', f'{de_name} {sec},{rng}'

# ───────────────────────── helper commands: ls / find ─────────────────────────

def cmd_ls(prefix):
    q = urllib.parse.urlencode({'prefix': 'json/' + prefix, 'delimiter': '/', 'fields': 'prefixes,items(name,size)'})
    with urllib.request.urlopen('https://storage.googleapis.com/storage/v1/b/sefaria-export/o?' + q, timeout=60) as r:
        d = json.load(r)
    for x in d.get('prefixes', []):
        print('📁', x[len('json/'):])
    for i in d.get('items', []):
        print('📄', i['name'][len('json/'):], f"({int(i.get('size', 0)) // 1024} KB)")

def _walk(x, path=()):
    if isinstance(x, str):
        yield path, x
    elif isinstance(x, list):
        for i, y in enumerate(x):
            yield from _walk(y, path + (i,))
    elif isinstance(x, dict):
        for k, y in x.items():
            yield from _walk(y, path + (k,))

def _daf(i):  # 120 → '61a'
    return f"{i // 2 + 1}{'ab'[i % 2]}"

def cmd_find(book, words):
    path = book if book.endswith('.json') else book.rstrip('/') + '/Hebrew/merged.json'
    d = load(path)
    talmud = path.startswith('Talmud/Bavli/')
    tanakh = path.startswith('Tanakh/')
    name = path.split('/')[-3]
    n = 0
    for p, txt in _walk(d['text']):
        plain = re.sub('[' + MARKS + ']', '', re.sub(r'<[^>]+>', '', txt))
        if not all(w in plain for w in words):
            continue
        n += 1
        if talmud and len(p) == 2:
            where = f"{name} {_daf(p[0])}:{p[1] + 1}   →  ('{name}', '{_daf(p[0])}', {p[1]}, {p[1]})"
        elif tanakh and len(p) == 2:
            where = f"{name} {p[0] + 1}:{p[1] + 1}   →  ('{name}', {p[0] + 1}, {p[1] + 1}, {p[1] + 1})"
        else:
            where = f"path {list(p)}   →  ('custom', …, {list(p)})"
        print(f'── {where}')
        print('  ', plain[:300])
        if n >= 20:
            print('… (first 20 matches)')
            break
    if not n:
        print('nothing found')

# the helpers above are shared with scripts/fetch-tanakh.py, which imports this file
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] in ('ls', 'find'):
        if sys.argv[1] == 'ls':
            cmd_ls(sys.argv[2] if len(sys.argv) > 2 else '')
        else:
            cmd_find(sys.argv[2], sys.argv[3:])
        sys.exit(0)

    # ───────────────────────── fetch all SOURCES (or `only` the listed ones) ─────────────────────────
    only, kept = None, {}
    if len(sys.argv) > 1:
        assert sys.argv[1] == 'only' and len(sys.argv) > 2, 'usage: fetch-sources.py [only <id> …] | ls <folder> | find <book> <words…>'
        only = set(sys.argv[2:])
        assert only <= set(SOURCES), f'not in SOURCES: {sorted(only - set(SOURCES))}'
        kept = json.loads(OUT.read_text(encoding='utf-8'))
    out = {}
    for sid, spec in SOURCES.items():
        if only is not None and sid not in only:
            # as fetched before; the file keeps the order of SOURCES
            assert sid in kept, f'{sid} is not in sefaria.json yet — name it after `only` too'
            out[sid] = kept[sid]
            continue
        if isinstance(spec, tuple) and spec[0] == 'custom':
            _, t_ru, t_en, t_de, ref, kind, he_p, en_p, de_p, path = spec
            he_d, en_d = load(he_p), load(en_p)
            de_d = load(de_p[0]) if de_p else None
            def at(d, path=path):
                x = d['text']
                for k in path:
                    if isinstance(x, list) and k >= len(x): return []  # the edition has no text here (Kitzur Ba'al HaTurim 15:17 in English)
                    x = x[k]
                return [x] if isinstance(x, str) else x
            he, en, ru, versions = at(he_d), at(en_d), None, {'he': meta(he_d), 'en': meta(en_d)}
            de = at(de_d, de_p[1]) if de_d else None
            if de_d: versions['de'] = meta(de_d)
            titles = (t_ru, t_en, t_de)
        else:
            pieces = spec if isinstance(spec, list) else [spec]
            he, en, ru, de, versions, t_ru, t_en, t_de, ref_parts = [], [], [], [], {}, [], [], [], []
            for (book, sec, a, b) in pieces:
                kind, ru_name, he_d, en_d, ru_d, de_d, pick = tanakh_or_talmud(book, sec, a, b)
                he += pick(he_d); en += pick(en_d)
                if ru_d is not None: ru += pick(ru_d)
                if de is not None:
                    if de_d is None: de = None
                    else: de += pick(de_d)
                versions = {'he': meta(he_d), 'en': meta(en_d), **({'ru': meta(ru_d)} if ru_d else {}), **({'de': meta(de_d)} if de_d else {})}
                lr, le, ld = label(book, sec, a, b, ru_name)
                t_ru.append(lr); t_en.append(le); t_de.append(ld)
                # Sefaria numbers Talmud segments from 1; the pieces above use 0-based indices
                sa, sb = (a + 1, b + 1) if kind == 'Talmud' else (a, b)
                ref_parts.append(f'{book} {sec}:{sa}' + (f'-{sb}' if sb != sa else ''))
            if len(pieces) > 1 and all(pc[0] == pieces[0][0] for pc in pieces):
                # one book, several dapim/chapters: «Шабат 145б–146а»
                titles = tuple(t[0] + '–' + t[-1].rsplit(' ', 1)[1] for t in (t_ru, t_en, t_de))
            else:
                titles = (' — '.join(t_ru), ' — '.join(t_en), ' — '.join(t_de))
            ref = ref_parts[0] if len(ref_parts) == 1 else ref_parts[0] + '-' + ref_parts[-1].split(' ', 1)[1]
            ru = ru or None
        out[sid] = {
            'kind': {'ru': KIND[kind][0], 'en': KIND[kind][1], 'de': KIND_DE[kind]},
            'title': {'ru': titles[0], 'en': titles[1], 'de': titles[2]},
            'ref': ref,
            'url': 'https://www.sefaria.org/' + urllib.parse.quote(ref.replace(' ', '_').replace(':', '.'), safe='_.,;-'),
            # `torah-*` — текст Танаха: Имена в полном написании, как на Sefaria (CLAUDE.md)
            'he': [clean(s, 'he', names=not sid.startswith('torah-')) for s in he if s],
            'en': [clean(s, 'en') for s in en if s],
            **({'ru': [clean(s, 'ru') for s in ru if s]} if ru else {}),
            # German keeps empty segments, so that line i stays next to Hebrew line i
            **({'de': [clean(s, 'de') if s else '' for s in de]} if de else {}),
            'versions': versions,
        }
        for wrong, right in FIXES.get(sid, []):
            # a misprint of the edition: corrected in the text, shown under the quote on the site
            assert any(wrong in h for h in out[sid]['he']), f'{sid}: misprint {wrong} not found'
            out[sid]['he'] = [h.replace(wrong, right) for h in out[sid]['he']]
            out[sid].setdefault('fixes', []).append([wrong, right])
        for cut in EN_CUTS.get(sid, []):
            assert sum(cut in e for e in out[sid]['en']) == 1, f'{sid}: English cut {cut} not found'
            out[sid]['en'] = [e.replace(cut, '') for e in out[sid]['en']]
        for wrong, right in EN_FIXES.get(sid, []):
            assert sum(wrong in e for e in out[sid]['en']) == 1, f'{sid}: English misprint {wrong} not found'
            out[sid]['en'] = [e.replace(wrong, right) for e in out[sid]['en']]
        if sid in HE_FROM:
            h = out[sid]['he'][0]
            assert h.count(HE_FROM[sid]) == 1, f'{sid}: the first words not found'
            out[sid]['he'] = ['… ' + h[h.index(HE_FROM[sid]):]]
        for cut, rest in CUTS.get(sid, []):
            assert sum(cut in h for h in out[sid]['he']) == 1, f'{sid}: cut {cut} not found'
            out[sid]['he'] = [h.replace(cut, rest) for h in out[sid]['he']]
        sys.stderr.write(f'✓ {sid}: {len(out[sid]["he"])} he / {len(out[sid]["en"])} en' + (f' / {len(out[sid]["ru"])} ru' if ru else '') + (f' / {len(out[sid]["de"])} de' if de else '') + '\n')

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'wrote {OUT} ({len(out)} sources)')
