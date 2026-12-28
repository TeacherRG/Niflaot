#!/usr/bin/env python3
"""
«Святой язык» → линия «Формы», ступень «Приставки» (владелец, 28.11.2026: «три линии — слова, формы, текст»).

Из разбора слов отрывков дня (public/tanakh/words/<дата>.json: у каждого слова «приставки|номер|окончание», Open Scriptures)
и текста дней (public/tanakh/<дата>.json) собирает настоящие формы Пророков и Писаний с приставками ו ה ב ל מ כ ש:
  forms  — {код приставок: [[форма, номер слова], …]} — слово без окончания, основа — частое переведённое слово (не глагол);
           слово после приставки — с теми же буквами и огласовками, что на его карточке (same_word; владелец, 03.12.2026:
           שֶׁבִּן при בֵּן — «ошибка в огласовке»), форма огласована как отдельное слово (standalone);
  words  — {номер: [основная форма, ru, en, de]} — для разбора «приставка + слово»;
  verses — [[место, иврит, [коды приставок по словам], ru, en, de]] — короткие стихи переведённых дней для «Найди в стихе».
           «?» в коде — двойник: слово только похоже на слово с приставкой или окончанием, а тема у него другая
           (לִי — 'l?': предлог с окончанием; תּוֹצִיאֵנִי — '1cs?': глагол); у приставок «?» стоит после буквы-двойника
           (וְלוֹ — 'cl?': ו настоящая), у окончаний — в конце — prefix_kind, ending_kind (владелец, 03.12.2026: «задание
           не должно пересекаться с другими грамматическими темами»);
           Стих с Именем Всевышнего в задания не идёт вовсе (владелец, 03.12.2026; как в линии слов) — holy_form, NAMES_OF_G;
  sforms — {код окончания: [[форма, номер слова, букв окончания], …]} — ступень «Окончания» (владелец, 29.11.2026: «продолжи
           работу над курсом»): частое существительное с окончанием-местоимением (בֵּיתוֹ «его дом»), без приставок; по разбору —
           тоже существительное или прилагательное (ending_kind): תַּחְתֶּיךָ «под тобой», שְׁנֵיהֶם «они оба», причастия — нет;
  у стиха седьмым — коды окончаний по словам ('' — нет).
  vforms — {код: [[форма, номер глагола, букв спереди, букв на конце], …]} — ступень «Глагол в тексте» (владелец, 30.11.2026,
           замечание методиста: «не учат глагол»): будущее (кто — буква спереди), вав переводящий (וַ + будущее = прошлое),
           прошедшее (кто — буквы на конце); время и лицо — по разбору Open Scriptures (.cache/oshb: fetch-words.py fetch);
  у стиха восьмым — коды глагольных форм по словам ('' — нет).
Пишет public/lashon/forms.json. Запуск: python3 scripts/lashon-forms.py (без сети; для глагола — .cache/oshb).
Нет .cache/oshb — пересобираются только приставки и окончания; глагольные ступени и стихи остаются из прежнего файла
(приставки и окончания слов в этих стихах размечаются заново — по public/tanakh/morph, он в репозитории).
"""
import collections
import json
import re
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hebrew_infinitive as hi  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
TANAKH = ROOT / 'public' / 'tanakh'
OUT = ROOT / 'public' / 'lashon' / 'forms.json'

# приставки, которые учим: c — ו «и», d — ה артикль, b — ב «в», l — ל «к», m — מ «из», k — כ «как», s — ש «который»
SINGLE = ['c', 'd', 'b', 'l', 'm', 'k', 's']
COMBOS = ['cd', 'cb', 'cl', 'cm', 'ck']
TOP = 600  # основа — из 600 самых частых слов
PER = 30  # примеров на приставку
VERSE_MIN, VERSE_MAX = 4, 10
VERSE_LONG = 14  # = VERSE_FIND_MAX в src/core/lashon.ts
# …תֶּם «вы …-ли»: в переведённых днях стихов с ним короче 16 слов нет — для него до 18 (Йеґошуа 9:22)
VERSE_P2P = 18
# окончания-местоимения (Open Scriptures: лицо, род, число) и их буквы на конце слова — длинные варианты первыми
SUFFIXES = {
    '1cs': ['י'], '2ms': ['ך'], '2fs': ['ך'], '3ms': ['יו', 'הו', 'ו'], '3fs': ['יה', 'ה'],
    '1cp': ['ינו', 'נו'], '2mp': ['יכם', 'כם'], '2fp': ['יכן', 'כן'], '3mp': ['יהם', 'הם', 'ם'], '3fp': ['יהן', 'הן', 'ן'],
}
# слова, в которых приставка срослась со словом: ученик видит одно слово (כַּמָּה «сколько», не «как что»)
NOT_PREFIX = {'כמה', 'למה', 'לכן', 'ככה', 'כמו', 'כמעט'}  # לֵאמֹר — инфинитив, двойник «l?» (prefix_kind)
NOT_SUFFIX = {'3605'}  # כֹּל: כֻּלּוֹ — «весь он», не «его всё»
FIN = str.maketrans('ךםןףץ', 'כמנפצ')



# большая, маленькая и подвешенная буква (שְׁמַ֖<seg type="x-large">ע</seg>, Дварим 6:4) — внутри слова WLC отдельным тегом:
# разворачиваем, иначе такое слово пропадает (сверка с Sefaria, 08.12.2026: в 6:4 не было שְׁמַע и אֶחָד)
def unseg(x: str) -> str:
    return re.sub(r'<seg type="x-(?:large|small|suspended)">([^<]*)</seg>', r'\1', x)

def suffix_len(w: str, code: str) -> int:
    """сколько букв в конце формы — окончание (по его вариантам)"""
    c = CONS.sub('', w).translate(FIN)
    for e in SUFFIXES[code]:
        if c.endswith(e.translate(FIN)) and len(c) > len(e) + 1:
            return len(e)
    return 0

# Имена Всевышнего (номера Стронга; 113 — אָדוֹן) — ни в примерах, ни в стихах заданий: в игре Имя не место
NAMES_OF_G = {'430', '410', '433', '426', '3068', '3069', '3050', '136', '113', '7706', '6635'}
LORD = '113'  # אָדוֹן «господин»: не Имя (стих с ним остаётся), но ни примером, ни верным ответом не бывает
CONS = re.compile('[\u0591-\u05C7]')


def consonants(w: str) -> str:
    # для сравнения формы и основы: только буквы, без ו и י внутри слова (полное и краткое написание)
    c = CONS.sub('', w)
    return c[:1] + re.sub('[וי]', '', c[1:])


# знаки кантилляции, метег, пасек, соф пасук — убрать; огласовки — оставить
CANT = re.compile('[֑-ֽֿ֯׀׃-׆]')


# ——— «Глагол в тексте» ———
OSHB = ROOT / '.cache' / 'oshb' / 'wlc'
OSHB_BOOKS = {
    'Josh': 'joshua', 'Judg': 'judges', '1Sam': 'i-samuel', '2Sam': 'ii-samuel', '1Kgs': 'i-kings', '2Kgs': 'ii-kings',
    'Isa': 'isaiah', 'Jer': 'jeremiah', 'Ezek': 'ezekiel', 'Hos': 'hosea', 'Joel': 'joel', 'Amos': 'amos',
    'Obad': 'obadiah', 'Jonah': 'jonah', 'Mic': 'micah', 'Nah': 'nahum', 'Hab': 'habakkuk', 'Zeph': 'zephaniah',
    'Hag': 'haggai', 'Zech': 'zechariah', 'Mal': 'malachi', 'Ps': 'psalms', 'Prov': 'proverbs', 'Job': 'job',
    'Song': 'song-of-songs', 'Ruth': 'ruth', 'Lam': 'lamentations', 'Eccl': 'ecclesiastes', 'Esth': 'esther',
    'Dan': 'daniel', 'Ezra': 'ezra', 'Neh': 'nehemiah', '1Chr': 'i-chronicles', '2Chr': 'ii-chronicles',
}
# (время, лицо-род-число) по разбору OSHB → код формы; w — вав переводящий, i — будущее, p — прошедшее
VERB_CODES = {
    ('w', '3ms'): 'w3m', ('w', '3fs'): 'wt', ('w', '2ms'): 'wt', ('w', '1cs'): 'w1', ('w', '3mp'): 'w3p', ('w', '1cp'): 'w1p',
    ('i', '3ms'): 'i3m', ('i', '3fs'): 'it', ('i', '2ms'): 'it', ('i', '1cs'): 'i1', ('i', '1cp'): 'i1p', ('i', '3mp'): 'i3p',
    ('p', '3fs'): 'p3f', ('p', '2ms'): 'p2m', ('p', '1cs'): 'p1', ('p', '3cp'): 'p3p', ('p', '1cp'): 'p1p', ('p', '2mp'): 'p2p',
    # וְ + прошедшее = будущее или повеление (вав переводящий прошедшего; в разборе OSHB — время q; владелец, 16.12.2026)
    ('q', '3ms'): 'q3m', ('q', '2ms'): 'q2m', ('q', '1cs'): 'q1', ('q', '3cp'): 'q3p', ('q', '2mp'): 'q2p',
}
# буквы формы: спереди (приставка лица / вав + приставка), на конце (окончание лица); проверка по буквам — не по разбору
VERB_SHAPE = {
    'w3m': ('וי', ''), 'wt': ('ות', ''), 'w1': ('וא', ''), 'w3p': ('וי', 'ו'), 'w1p': ('ונ', ''),
    'i3m': ('י', ''), 'it': ('ת', ''), 'i1': ('א', ''), 'i1p': ('נ', ''), 'i3p': ('י', 'ו'),
    'p3f': ('', 'ה'), 'p2m': ('', 'ת'), 'p1': ('', 'תי'), 'p3p': ('', 'ו'), 'p1p': ('', 'נו'), 'p2p': ('', 'תם'),
    'q3m': ('ו', ''), 'q2m': ('ו', 'ת'), 'q1': ('ו', 'תי'), 'q3p': ('ו', 'ו'), 'q2p': ('ו', 'תם'),
}


def letters_of(w: str) -> str:
    return re.sub('[^א-ת]', '', w).translate(FIN)


def shape_ok(code: str, L: str) -> bool:
    pre, suf = (x.translate(FIN) for x in VERB_SHAPE[code])
    if not L.startswith(pre) or not L.endswith(suf) or len(L) < len(pre) + len(suf) + 2:
        return False
    # «он / она будет» — не со множественным окончанием ־ו / ־נה
    if code in ('i3m', 'it', 'w3m', 'wt', 'q3m') and (L.endswith('ו') or L.endswith('נה')):
        return False
    # «и он …» — не с окончанием другого лица (וְהָלַכְתָּ — «ты»)
    if code == 'q3m' and (L.endswith('ת') or L.endswith('תי') or L.endswith('תם')):
        return False
    return True


# ——— «Предлоги с окончаниями», «Биньяны», «Повелительное наклонение» (владелец, 01.12.2026: «следующие ступени линии «Формы»») ———
# предлог (лемма OSHB) → код: לְ, בְּ, אֶת (кого), אֶל, עַל, מִן, עִם, אֵת «с» (אִתִּי)
PREPS = {'l': 'l', 'b': 'b', 'm': 'min', 'k': 'k', '853': 'et', '413': 'el', '5921': 'al', '4480': 'min', '5973': 'im', '854': 'it'}
PGN = ['1cs', '2ms', '2fs', '3ms', '3fs', '1cp', '2mp', '3mp', '3fp']
# биньяны (буква основы в разборе OSHB) → код
BINYANS = {'q': 'q', 'N': 'N', 'p': 'p', 'h': 'h', 't': 't', 'P': 'P', 'H': 'H'}
# страдательные пуаль и ґуфаль: заголовок словаря — у их действительного биньяна (דִּבֶּר → דֻּבַּר, הִגִּיד → הֻגַּד)
HEAD_OF = {'P': 'p', 'H': 'h'}
# будущее время в биньянах (владелец, 01.12.2026: «доведи курс до конца»)
FUT_BINYANS = 'Nph t'.replace(' ', '')
GUTTURAL = set('אהחער')
# лемма → сколько раз в каждом биньяне ({'Hq': 51, 'Hp': 3}); заголовок словаря — в каком биньяне (hi.binyan)
STEMS: dict = collections.defaultdict(collections.Counter)
HEAD_BINYAN = {'qal': 'q', 'niph': 'N', 'piel': 'p', 'hiph': 'h', 'hitp': 't'}

DAGESH = '\u05BC'


def clusters(w: str) -> list[str]:
    return re.findall('[א-ת][\u05B0-\u05C7]*', w)


def no_lead_dagesh(w: str) -> str:
    """форма как отдельное слово: точка в первой букве, пришедшая от слова перед ней (נִּמְרְצוּ после макафа), — не часть формы;
    а בגדכפת в начале отдельного слова — с точкой (פִלַּג после гласной → פִּלַּג)"""
    if not w:
        return w
    cs = clusters(w)
    if w[0] in 'בגדכפת':
        return w if DAGESH in cs[0] else w[0] + DAGESH + w[1:]
    return w if DAGESH not in cs[0] else w[0] + w[1:].replace(DAGESH, '', 1)


# ——— «Приставки»: какая форма годится в пример (владелец, 03.12.2026: שֶׁבִּן при בֵּן — «ошибка в огласовке») ———
VOWELS = set('\u05B0\u05B1\u05B2\u05B3\u05B4\u05B5\u05B6\u05B7\u05B8\u05B9\u05BA\u05BB')
SEGOL = '\u05B6'
# артикль меняет гласную самого слова только у этих слов из 600 частых: הָאָרֶץ, הָעָם, הָהָר — с артиклем это и есть их форма
WITH_ARTICLE = {'776': 'אָרֶץ', '5971': 'עָם', '2022': 'הָר'}


def _marks(c: str) -> tuple[str, frozenset]:
    return c[0], frozenset(c[1:])


def same_word(stem: list[str], head: str) -> bool:
    """слово после приставки — как на его карточке: те же буквы и те же огласовки. Сопряжённая форма (בֶּן־, יַד, דְּבַר, עָרֵי),
    форма в паузе (נָפֶשׁ, כָּסֶף) и редкая (בִּן в Йона 4:10) — настоящие, но рядом с карточкой выглядят ошибкой.
    Точка в первой букве не в счёт: её ставит и снимает сама приставка (הַמֶּלֶךְ, בְּבַיִת)"""
    a, b = [_marks(c) for c in stem], [_marks(c) for c in clusters(head)]
    if not a or len(a) != len(b):
        return False
    a[0], b[0] = (a[0][0], a[0][1] - {DAGESH}), (b[0][0], b[0][1] - {DAGESH})
    return a == b


def has_article(pre: str, front: list[str]) -> bool:
    """в приставках есть артикль: сама ה или её гласная под ב / ל / כ (בָּאָרֶץ, לָעָם)"""
    return pre.endswith('d') or (front[-1][0] in 'בלכ' and bool(set(front[-1][1:]) & set('\u05B6\u05B7\u05B8')))


def standalone(front: list[str]) -> bool:
    """приставки огласованы как у отдельного слова: у буквы одна гласная (וִּכְיוֹם в Ґошеа 2:17 — хирик и точка сразу — нет),
    ש — только שֶׁ; первая буква ב / כ — с точкой (כְאָב после гласной — нет), у остальных точки от слова перед ними нет (לָּךְ)"""
    for c in front:
        marks = set(c[1:])
        vowels = marks & VOWELS
        if (len(vowels) + (DAGESH in marks) if c[0] == 'ו' else len(vowels)) != 1 or (c[0] == 'ש' and vowels != {SEGOL}):
            return False
    return front[0][0] == 'ו' or (DAGESH in front[0]) == (front[0][0] in 'בכ')


# ——— одно задание — одна тема (владелец, 03.12.2026: в «Найдите слово с приставкой ל» верным было לִי — «после ламеда должно
# быть целое слово, לִי — местоимение; задание не должно пересекаться с другими грамматическими темами») ———
# разбор Open Scriptures по словам нашего текста (scripts/tanakh-morph.py) — лежит в репозитории, сеть не нужна
GRAMMAR = TANAKH / 'morph'
# буква разметки сайта ↔ кусок разбора: ו — союз, ה — артикль (не вопросительное הֲ), ב ל כ מ — предлог (Rd — с артиклем), ש — «который»
PREFIX_SEG = {'c': ('C',), 'd': ('Td',), 'b': ('R', 'Rd'), 'l': ('R', 'Rd'), 'm': ('R', 'Rd'), 'k': ('R', 'Rd'), 's': ('Tr',)}


def segments(x) -> list[str] | None:
    """куски разбора слова: «HR/Sp1cs|ל/י» → ['R', 'Sp1cs']; разбора нет — None"""
    return re.sub(r'^[HA]', '', x.split('|')[0]).split('/') if isinstance(x, str) else None


def prefix_kind(pre: str, segs: list[str] | None) -> str:
    """слово с приставками в задании «Найдите в стихе слово с приставкой»:
    ''  — приставка настоящая: после последней стоит целое слово (לְצוּר; וְלוֹ — для ו);
    '?' — двойник: последняя буква только похожа на приставку, а слово — из другой темы: предлог с окончанием (לִי = לְ + ־ִי,
          בּוֹ — ступень «Предлоги с окончаниями») или инфинитив после ב ל כ מ (לֵאמֹר, בְּשׁוּב: у глагола ל — часть словарной формы);
    '!' — разбор не сходится с разметкой (вопросительное הֲ вместо артикля, арамейский) или его нет — стих в задания не идёт"""
    if not segs or len(segs) <= len(pre) or any(segs[i] not in PREFIX_SEG[x] for i, x in enumerate(pre)):
        return '!'
    stem = segs[len(pre)]
    return '?' if stem[0] == 'S' or (pre[-1] in 'blkm' and stem[0] == 'V' and stem[2:3] == 'c') else ''


def ending_kind(num: str, segs: list[str] | None) -> str:
    """слово с окончанием-местоимением в задании «Найдите в стихе слово с окончанием»:
    ''  — «мой, твой, его» у существительного или прилагательного (מָעוּזִּי, חֲסִידְךָ);
    '?' — двойник: то же окончание в другой теме — у глагола оно «меня, его» (תּוֹצִיאֵנִי), у предлога — «мне» (לִי), у אֵת, הִנֵּה,
          числа (שְׁנֵיהֶם «оба они»); כֻּלָּם — «все они» (NOT_SUFFIX);
    '!' — разбора нет — стих в задания не идёт"""
    if not segs or len(segs) < 2 or not segs[-1].startswith('Sp'):
        return '!'
    host = segs[-2]
    return '' if (host[0] == 'N' or host.startswith('Aa')) and num not in NOT_SUFFIX else '?'


def holy_form(w: str) -> bool:
    """слово выглядит как Имя Всевышнего — по буквам и огласовке, какой бы номер у него ни был: אֱלֹהִים и его формы, אֱלוֹהַּ,
    אֲדֹנָי (נ с камацем; אֲדֹנִי «господин мой» — нет), אֵל (א с цере; אֶל «к», אַל «не» — нет), אֵלִי «Б-г мой» (אֵלַי «ко мне» — нет),
    יָהּ, שַׁדַּי (שָׂדַי «моё поле» — нет), צְבָאוֹת. И «אֵל» из названия места: בֵּית־אֵל делится по макафу, плитка «אֵל» стоит одна"""
    s = unicodedata.normalize('NFD', w)
    L = ''.join(c for c in s if 'א' <= c <= 'ת')
    pre = '[ובלכמהש]*'
    return bool(
        re.fullmatch(pre + '(אלהים|אלהי[א-ת]{0,3}|אלוה|יהוה)', L)
        or L == 'צבאות'
        or (re.fullmatch(pre + 'אדני', L) and re.search('נ[^א-ת]*\u05B8', s))
        or (re.fullmatch(pre + 'אל', L) and re.search('א[^א-ת]*\u05B5[^א-ת]*ל[^א-ת]*$', s))
        or (re.fullmatch(pre + 'אלי', L) and re.search('א[^א-ת]*\u05B5[^א-ת]*ל[^א-ת]*\u05B4[^א-ת]*י[^א-ת]*$', s))
        or (L == 'יה' and '\u05B8' in s)
        or (re.fullmatch(pre + 'שדי', L) and '\u05C1' in s and re.search('ד[^א-ת]*\u05BC', s))
    )


def real_prefix(codes: list[str]) -> bool:
    """в стихе есть хоть одна настоящая приставка — буква без «?» после неё (וְלוֹ — 'cl?': ו настоящая, ל — двойник)"""
    return any(re.search(r'[a-z](?![?])', x) for x in codes)


def real_ending(codes: list[str]) -> bool:
    """в стихе есть хоть одно настоящее окончание «мой, твой, его» — код без «?»"""
    return any(x and not x.endswith('?') for x in codes)


def binyan_easy(code: str, w: str) -> int:
    """прошедшее 3-го лица без приставок: биньян виден по буквам — сколько букв спереди его признак (−1 — не видно)"""
    w = clean(w)
    cs, L = clusters(w), letters_of(w)
    if len(cs) < 3:
        return -1
    if code == 'N':
        return 1 if L[0] == 'נ' and '\u05B4' in cs[0] else -1
    if code == 'h':
        return 1 if L[0] == 'ה' else -1
    if code == 't':
        if L.startswith('הת'):
            return 2
        return 1 if L[0] == 'ה' and L[2] == 'ת' and L[1] in 'שסצז' else -1
    if code == 'p':
        return 0 if L[1] not in GUTTURAL and DAGESH in cs[1] and L[0] not in 'נה' else -1
    if code == 'P':  # пуаль: кубуц и точка в следующей букве — דֻּבַּר, причастие מְקֻדָּשׁ
        at = 1 if L[0] == 'מ' and '\u05B0' in cs[0] else 0
        return at if '\u05BB' in cs[at] and L[at + 1] not in GUTTURAL and DAGESH in cs[at + 1] else -1
    if code == 'H':  # ґуфаль: הֻ / הָ спереди — הֻגַּד, הָשְׁלַךְ; причастие מֻשְׁלָךְ
        return 1 if L[0] in 'המ' and ('\u05BB' in cs[0] or ('\u05B8' in cs[0] and L[0] == 'ה')) else -1
    # каль: ничего спереди, без точки во второй букве — не спутать с נִפְעַל / הִפְעִיל / פִּעֵל
    return 0 if L[0] not in 'נהת' and DAGESH not in cs[1] else -1


def future_easy(code: str, w: str, vav: bool) -> int:
    """будущее «он …» (и וַיּ…): признак биньяна виден у буквы лица — сколько букв спереди его показывают (−1 — не видно)"""
    w = clean(w)
    cs = clusters(w)
    if vav:
        cs = cs[1:]
    L = ''.join(c[0] for c in cs)
    if len(cs) < 3 or L[0] != 'י':
        return -1
    lead = 1 if vav else 0
    if code == 'N':  # יִכָּ… : хирик у буквы лица и точка в первой букве корня
        return lead + 1 if '\u05B4' in cs[0] and DAGESH in cs[1] and L[1] not in GUTTURAL else -1
    if code == 'p':  # יְדַבֵּר: шва у буквы лица
        return lead + 1 if '\u05B0' in cs[0] else -1
    if code == 'h':  # יַגִּיד: патах у буквы лица
        return lead + 1 if '\u05B7' in cs[0] else -1
    if code == 't':  # יִתְפַּלֵּל / יִשְׁתַּחֲוֶה
        if L[1] == 'ת':
            return lead + 2
        return lead + 1 if L[2] == 'ת' and L[1] in 'שסצז' else -1
    return -1


def imperative_code(pgn: str, w: str) -> str:
    L = letters_of(w)
    v = re.sub('[^א-ת\u05B0-\u05C7]', '', clean(w))
    if pgn == '2fs' and L.endswith('י'):
        return 'v2f'
    if pgn == '2mp' and L.endswith('ו'):
        return 'v2p'
    if pgn == '2ms':
        if v.endswith('\u05B8ה'):
            return 'vah'
        if L[-1] not in 'וי':
            return 'v2m'
    return ''


def oshb_verbs() -> dict[str, list[tuple[str, str, str, bool, dict]]]:
    """«книга глава:стих» → по словам OSHB: (буквы, код глагола или '', номер, без окончания-местоимения, прочее)
    прочее: pp — предлог с окончанием (код, без приставок, букв окончания), bn — биньян (код, букв признака или −1), im — повелительное"""
    out: dict[str, list] = {}
    STEMS.clear()
    if not OSHB.exists():
        return out
    prev = ''
    W = re.compile(r'<verse osisID="([^"]+)">|</verse>|<w( type="x-ketiv")?[^>]*? lemma="([^"]*)"[^>]*?morph="([^"]*)"[^>]*>([^<]*)</w>')
    for b, slug in OSHB_BOOKS.items():
        key, ws = None, []
        for m in W.finditer(unseg((OSHB / f'{b}.xml').read_text(encoding='utf-8'))):
            if m[1]:
                _, c, v = m[1].split('.')
                key, ws, prev = f'{slug} {c}:{v}', [], ''
                continue
            if m[0] == '</verse>':
                out[key] = ws
                continue
            if m[2]:  # кетив — у нас в скобках кери
                continue
            segs = re.sub(r'^[HA]', '', m[4]).split('/')
            lem = m[3].split('/')
            nums = [x for x in lem if re.match(r'\d', x)]
            num = re.match(r'\d+', nums[-1])[0] if nums else ''
            code, plain, qal = '', True, False
            verb = [x for x in segs if x.startswith('V')]
            if verb and len(verb[0]) >= 6:
                t, pgn, qal = verb[0][2], verb[0][3:6], verb[0][1] == 'q'
                pre = [x for x in segs[: segs.index(verb[0])]]
                plain = not segs[segs.index(verb[0]) + 1:]
                if (t in 'wq' and pre == ['C']) or (t in 'ip' and not pre):
                    code = VERB_CODES.get((t, pgn), '')
            ext: dict = {}
            if len(segs) >= 2 and segs[-1].startswith('Sp') and segs[-2] in ('R', 'To') and len(lem) >= len(segs) - 1:
                prep = PREPS.get(lem[len(segs) - 2].split(' ')[0])
                if prep and segs[-1][2:5] in PGN:
                    ext['pp'] = (f'{prep}-{segs[-1][2:5]}', len(segs) == 2, len(letters_of(m[5].split('/')[-1])))
            if verb and len(verb[0]) >= 2:
                STEMS[num]['H' + verb[0][1]] += 1
            if verb and len(verb[0]) >= 3 and verb[0][1] in BINYANS:
                bare = segs == verb
                passive = verb[0][1] in 'PH'
                shown = (verb[0][2] == 'p' and verb[0][3:6] in ('3ms', '3cp')) or (passive and verb[0][2] in 'rs')
                easy = binyan_easy(verb[0][1], m[5]) if bare and shown else -1
                ext['bn'] = (BINYANS[verb[0][1]], easy)
                if verb[0][2] == 'v' and len(verb[0]) >= 6:
                    after = segs[segs.index(verb[0]) + 1:]
                    # ־ָה добавочное: в разборе — отдельный кусок Sh (לְכָ/ה)
                    ic = 'vah' if verb[0][3:6] == '2ms' and after == ['Sh'] else imperative_code(verb[0][3:6], m[5])
                    if ic:
                        ext['im'] = (ic, (bare or after == ['Sh']) and segs[0] == verb[0] and verb[0][1] == 'q')
                # будущее в биньяне: «он …» без окончаний; וַ — вав переводящий
                if verb[0][1] in FUT_BINYANS and verb[0][2] in 'iw' and len(verb[0]) >= 6:
                    before = segs[: segs.index(verb[0])]
                    plain_f = not segs[segs.index(verb[0]) + 1:] and before == (['C'] if verb[0][2] == 'w' else [])
                    easy_f = future_easy(verb[0][1], m[5], verb[0][2] == 'w') if plain_f and verb[0][3:6] == '3ms' else -1
                    ext['bf'] = (verb[0][1], easy_f)
                # запрет: אַל / לֹא + будущее 2-го лица — «не делай!» / «не будешь…»
                if prev in ('408', '3808') and verb[0][2] in 'ij' and verb[0][3:6] in ('2ms', '2mp', '2fs') and segs[0] == verb[0]:
                    ext['ng'] = ('al' if prev == '408' else 'lo', segs == verb, verb[0][1])
            prev = num if nums and len(lem) == 1 else ''
            # в примеры — только простой биньян (каль): у других значение другое (וָאָבִיא «и я привёл», не «пришёл»)
            ws.append((letters_of(m[5]), code, num, plain and qal, ext))
    return out


def clean(w: str) -> str:
    return CANT.sub('', w).replace('׀', '').strip()


def tokens(text: str) -> list[str]:
    # как HeVerse (src/components/WordPop.tsx): по пробелам и макафу, ׃ в конце — не часть слова
    return [clean(p.rstrip('׃')) for p in re.split(r'[ ־]+', text) if p and not re.fullmatch(r'[ ־]+', p)]


def main() -> None:
    meta = json.loads((ROOT / 'src' / 'tanakh' / 'words.json').read_text())
    tr = {l: json.loads((ROOT / 'src' / 'tanakh' / 'words' / f'{l}.json').read_text()) for l in ('ru', 'en', 'de')}
    rank = {w['id']: i for i, w in enumerate(meta['words'])}
    # основа — существительное или прилагательное (не глагол, не служебное слово), не Имя Всевышнего
    noun = lambda pos: bool(pos) and pos.split()[0] in ('n', 'n-m', 'n-f', 'a', 'a-m') and 'pr' not in pos
    usable = lambda w: not w.get('aram') and w['id'] not in NAMES_OF_G and all(w['id'] in tr[l] for l in tr) and '-' not in w['he'] and '׳' not in w['he']
    ok_base = {w['id']: w for w in meta['words'][:TOP] if noun(w.get('pos', '')) and usable(w)}
    # у ש существительных почти нет (שֶׁטּוֹב — и всё): её основа — любое частое слово, кроме глагола и имени: שֶׁהוּא, שֶׁלֹּא, שֶׁגַּם
    ok_word = {w['id']: w for w in meta['words'][:TOP] if w.get('pos') and w['pos'].split()[0] != 'v' and '-pr' not in w['pos'] and usable(w)}
    forms: dict[str, dict[str, str]] = {c: {} for c in SINGLE + COMBOS}
    sforms: dict[str, dict[str, tuple[str, int]]] = {c: {} for c in SUFFIXES}
    verses = []
    seen_verse = set()
    fresh: dict[str, tuple[list[str], list[str], bool]] = {}  # стих → приставки и окончания слов (с «?» у двойников), стих не брать
    ov = oshb_verbs()
    # глагол — переведённый, с инфинитивом, не Имя
    ok_verb = {w['id']: w for w in meta['words'] if w.get('inf') and not w.get('aram') and w['id'] not in NAMES_OF_G and all(w['id'] in tr[l] for l in tr)}
    vforms: dict[str, dict[str, tuple[str, int, int]]] = {c: {} for c in VERB_SHAPE}
    pcount: dict[tuple[str, str], dict[str, int]] = {}
    psuf: dict[str, int] = {}
    pcodes: dict[str, set] = {}
    bforms: dict[str, dict[str, tuple[str, int]]] = {c: {} for c in BINYANS.values()}
    iforms: dict[str, dict[str, str]] = {c: {} for c in ('v2m', 'v2f', 'v2p', 'vah')}
    fforms: dict[str, dict[str, tuple[str, int]]] = {c: {} for c in FUT_BINYANS}
    nforms: dict[str, dict[str, str]] = {c: {} for c in ('al', 'lo')}
    head_cache: dict[str, str] = {}

    def head_binyan(n: str) -> str:
        if n not in head_cache:
            head_cache[n] = HEAD_BINYAN.get(hi.binyan(ok_verb[n]['he'], STEMS[n]), '')
        return head_cache[n]
    for f in sorted(TANAKH.glob('2*.json')):
        day = json.loads(f.read_text())
        wf = TANAKH / 'words' / f.name
        if not wf.exists():
            continue
        parse = json.loads(wf.read_text())
        gf = GRAMMAR / f.name
        grammar = json.loads(gf.read_text()) if gf.exists() else {}
        for sec in ('neviim', 'ketuvim'):
            p = parse.get(sec, {}).get('v', {})
            for v in day[sec]['verses']:
                key = f"{v['b']} {v['c']}:{v['v']}"
                words = tokens(v['he'])
                codes = p.get(key)
                if not codes or len(codes) != len(words):
                    continue
                gram = grammar.get(sec, {}).get(key) or []
                gram = gram if len(gram) == len(words) else [0] * len(words)
                pcs = []
                sfx = []
                odd = False  # разбор слова с приставкой или окончанием не сходится — стих в задания не идёт
                named = False  # в стихе есть Имя Всевышнего — стих не поле задания (как в линии слов: в игре Имя не место)
                for w, c, g in zip(words, codes, gram):
                    named = named or holy_form(w)
                    if not isinstance(c, str):
                        pcs.append('')
                        sfx.append('')
                        continue
                    pre, num, *rest = c.split('|') + ['']
                    suf = rest[0] if rest else ''
                    pre = pre if all(x in SINGLE for x in pre) and letters_of(w) not in {letters_of(x) for x in NOT_PREFIX} else ''
                    # одно задание — одна тема: двойник помечен «?» (לִי — 'l?', תּוֹצִיאֵנִי — '1cs?') — верным ответом он не будет,
                    # и стих с двойником для этого пункта не берётся (carriers в src/core/lashonForms.ts)
                    segs = segments(g)
                    pk = prefix_kind(pre, segs) if pre else ''
                    ek = ending_kind(num, segs) if suf in SUFFIXES else ''
                    odd = odd or '!' in (pk, ek)
                    # Имя — и по номеру слова (אֲדוֹן כָּל הָאָרֶץ, אֵלִים); צָבָא «войско» — не Имя, Имя — только צְבָאוֹת
                    named = named or (num in NAMES_OF_G and num != LORD and (num != '6635' or letters_of(w).endswith('צבאות')))
                    # אָדוֹן «господин» — не Имя, стих остаётся («מִי אָדוֹן לָנוּ»); но верным ответом слово не бывает: אֲדֹנִי
                    # «господин мой» отличается от Имени одной огласовкой — у него двойник каждая приставка ('c?l?') и окончание
                    lord = num == LORD
                    pcs.append(''.join(x + ('?' if lord or (pk and i == len(pre) - 1) else '') for i, x in enumerate(pre)))
                    sfx.append(suf + ('?' if ek or lord else '') if suf in SUFFIXES else '')
                    # «Окончания»: без приставок, частое существительное, окончание видно буквами; основа — начало формы;
                    # по разбору — тоже существительное или прилагательное (ek): תַּחְתֶּיךָ «под тобой» — предлог с окончанием,
                    # שְׁנֵיהֶם «они оба» — число: в словаре они «существительные», а окончание у них не «твой, их»
                    if not pre and suf in SUFFIXES and not ek and num in ok_base and num not in NOT_SUFFIX and '־' not in w:
                        n = suffix_len(w, suf)
                        stem = consonants(CONS.sub('', w)[: len(CONS.sub('', w)) - n]).translate(FIN)
                        head = consonants(ok_base[num]['he']).translate(FIN).rstrip('ה')
                        if n and head and stem.startswith(head[:-1] if len(head) > 2 else head):
                            sforms[suf].setdefault(w, (num, n))
                    # основа без изменений (не смихут, не пауза): слово после приставок — как на его карточке, с огласовками
                    cs = clusters(w)
                    pool = ok_word if pre == 's' else ok_base
                    if pre in forms and num in pool and not suf and ''.join(cs) == w and len(cs) - len(pre) > 1:
                        front, stem = cs[: len(pre)], cs[len(pre):]
                        whole = same_word(stem, pool[num]['he']) or (num in WITH_ARTICLE and has_article(pre, front) and same_word(stem, WITH_ARTICLE[num]))
                        if whole and standalone(front):
                            forms[pre].setdefault(w, num)
                # глаголы стиха: слово нашего текста ↔ слово OSHB по буквам (по порядку, с заглядыванием вперёд)
                vbs, i = [], 0
                ext = {'pp': [], 'bn': [], 'im': [], 'bf': []}
                ows = ov.get(key, [])
                for w in words:
                    L, hit = letters_of(w), ''
                    for x in ext.values():
                        x.append('')
                    for j in range(i, min(i + 4, len(ows))):
                        ol, oc, onum, plain, ex = ows[j]
                        if ol == L:
                            i = j + 1
                            if oc and shape_ok(oc, L):
                                hit = oc
                                if plain and onum in ok_verb and re.fullmatch('[א-ת\u05B0-\u05C7]+', w):
                                    pre, suf = VERB_SHAPE[oc]
                                    # וּ спереди — шурук, не точка от слова перед ним: не убирать
                                    vforms[oc].setdefault(w if w.startswith('ו') else no_lead_dagesh(w), (onum, len(pre), len(suf)))
                            pure = re.fullmatch('[א-ת\u05B0-\u05C7]+', w)
                            if 'pp' in ex:
                                code, bare, n = ex['pp']
                                ext['pp'][-1] = code
                                if bare and pure:
                                    prep, pgn = code.split('-')
                                    pcount.setdefault((prep, pgn), {}).setdefault(w, 0)
                                    pcount[(prep, pgn)][w] += 1
                                    psuf[w] = n
                                    pcodes.setdefault(w, set()).add(code)
                            if 'bn' in ex:
                                code, easy = ex['bn']
                                ext['bn'][-1] = code + ('!' if easy >= 0 else '')
                                # перевод словаря — значение заголовка: пример — только если заголовок в том же биньяне (צִוָּה, не עִשּׂוּ «делать»)
                                if easy >= 0 and pure and onum in ok_verb and head_binyan(onum) in ((HEAD_OF[code], 'q') if code in HEAD_OF else (code,)):
                                    bforms[code].setdefault(no_lead_dagesh(w), (onum, easy))
                            if 'bf' in ex:
                                code, easy = ex['bf']
                                ext['bf'][-1] = code + ('!' if easy >= 0 else '')
                                if easy >= 0 and pure and onum in ok_verb and head_binyan(onum) == code:
                                    fforms[code].setdefault(w, (onum, easy))
                            if 'ng' in ex:
                                code, bare, stem = ex['ng']
                                k = len(ext['im']) - 1
                                # частица — слово перед глаголом в нашем тексте
                                if k > 0 and letters_of(words[k - 1]) in ('אל', 'לא'):
                                    ext['im'][-1] = ext['im'][k - 1] = code
                                    if bare and pure and onum in ok_verb and head_binyan(onum) == stem and re.fullmatch('[א-ת\u05B0-\u05C7]+', words[k - 1]):
                                        nforms[code].setdefault(f'{words[k - 1]} {no_lead_dagesh(w)}', onum)
                            if 'im' in ex:
                                code, qal = ex['im']
                                ext['im'][-1] = code
                                if qal and pure and onum in ok_verb and (code != 'vah' or (not letters_of(ok_verb[onum]['he']).endswith('ה') and w.endswith('\u05B8ה'))):
                                    iforms[code].setdefault(no_lead_dagesh(w), onum)
                            break
                    vbs.append(hit)
                marks = {k: x for k, x in ext.items() if any(x)}
                fresh[key] = (pcs, sfx, odd or named)
                # …תֶּם «вы …-ли» и повелительное — редки в коротких стихах: для них стих может быть длиннее (до VERSE_LONG слов)
                most = VERSE_P2P if {'p2p', 'q2m', 'q2p'} & set(vbs) else VERSE_LONG if 'im' in marks or 'bf' in marks else VERSE_MAX
                # «Найди в стихе»: короткий стих переведённого дня, в нём — слово с приставкой
                if (
                    VERSE_MIN <= len(words) <= most
                    and not odd
                    and not named
                    and (real_prefix(pcs) or real_ending(sfx) or any(vbs) or marks)
                    and v.get('ru') and v.get('de') and v.get('en')
                    and 'יהוה' not in re.sub('[֑-ׇ]', '', v['he'])
                    and key not in seen_verse
                ):
                    seen_verse.add(key)
                    verses.append([key, ' '.join(words), pcs, v['ru'], v['en'], v['de'], sfx, vbs] + ([marks] if marks else []))
    out_forms = {}
    used = set()
    for code, d in forms.items():
        # частые основы первыми, каждая основа — один раз на приставку
        by_base: dict[str, str] = {}
        for w, num in d.items():
            by_base.setdefault(num, w)
        best = sorted(by_base.items(), key=lambda x: rank[x[0]])[:PER]
        out_forms[code] = [[w, num] for num, w in best]
        used.update(num for num, _ in best)
    out_sforms = {}
    for code, d in sforms.items():
        by_base: dict[str, tuple[str, int]] = {}
        for w, (num, n) in d.items():
            by_base.setdefault(num, (w, n))
        best = sorted(by_base.items(), key=lambda x: rank[x[0]])[:PER]
        out_sforms[code] = [[w, num, n] for num, (w, n) in best]
        used.update(num for num, _ in best)
    vrank = {w['id']: i for i, w in enumerate(meta['words'])}
    out_vforms = {}
    used_v = set()
    for code, d in vforms.items():
        by_base: dict[str, tuple[str, int, int]] = {}
        for w, x in d.items():
            by_base.setdefault(x[0], (w, x[1], x[2]))
        best = sorted(by_base.items(), key=lambda x: vrank[x[0]])[:PER]
        out_vforms[code] = [[w, num, a, b] for num, (w, a, b) in best]
        used_v.update(num for num, _ in best)
    # предлоги: на лицо — самая частая форма; форма, которая бывает двумя лицами (מִמֶּנּוּ — «от него» и «от нас»), — нет
    out_pforms: dict[str, list] = {}
    for (prep, pgn), d in pcount.items():
        # первая буква — как в словаре: לָּךְ (точка от слова перед ним) — нет; בָךְ — после בָּךְ
        def proper(w: str) -> int:
            c = clean(w)
            return int((DAGESH in clusters(c)[0]) == (c[0] in 'בגדכפת'))
        ok = [(proper(w), n, w) for w, n in d.items() if len(pcodes[w]) == 1 and n >= 3]
        if ok:
            w = max(ok)[2]
            # точка, пришедшая от слова перед ним (לָּךְ после макафа), — не часть формы
            w = no_lead_dagesh(w)
            psuf.setdefault(w, psuf[max(ok)[2]])
            out_pforms.setdefault(prep, []).append([w, pgn, psuf[w]])
    # предлог — если у него не меньше 4 лиц (כְּ — одна форма, не учим)
    out_pforms = {k: sorted(v, key=lambda x: PGN.index(x[1])) for k, v in out_pforms.items() if len(v) >= 4}
    out_bforms, out_iforms = {}, {}
    for code, d in bforms.items():
        by_base: dict[str, tuple[str, int]] = {}
        for w, (num, pre) in d.items():
            by_base.setdefault(num, (w, pre))
        best = sorted(by_base.items(), key=lambda x: vrank[x[0]])[:PER]
        out_bforms[code] = [[w, num, pre] for num, (w, pre) in best]
        used_v.update(num for num, _ in best)
    out_fforms, out_nforms = {}, {}
    for code, d in fforms.items():
        by_base3: dict[str, tuple[str, int]] = {}
        for w, (num, pre) in d.items():
            by_base3.setdefault(num, (w, pre))
        best3 = sorted(by_base3.items(), key=lambda x: vrank[x[0]])[:PER]
        out_fforms[code] = [[w, num, pre] for num, (w, pre) in best3]
        used_v.update(num for num, _ in best3)
    for code, d in nforms.items():
        by_base4: dict[str, str] = {}
        for w, num in d.items():
            by_base4.setdefault(num, w)
        best4 = sorted(by_base4.items(), key=lambda x: vrank[x[0]])[:PER]
        out_nforms[code] = [[w, num] for num, w in best4]
        used_v.update(num for num, _ in best4)
    for code, d in iforms.items():
        by_base2: dict[str, str] = {}
        for w, num in d.items():
            by_base2.setdefault(num, w)
        best2 = sorted(by_base2.items(), key=lambda x: vrank[x[0]])[:PER]
        out_iforms[code] = [[w, num] for num, w in best2]
        used_v.update(num for num, _ in best2)
    out = {
        'source': 'Open Scriptures Hebrew Bible (CC BY 4.0) — the parse of the daily passages; the project dictionary',
        'forms': out_forms,
        'sforms': out_sforms,
        'vforms': out_vforms,
        'pforms': out_pforms,
        'bforms': out_bforms,
        'iforms': out_iforms,
        'fforms': out_fforms,
        'nforms': out_nforms,
        'words': {
            **{n: [ok_word[n].get('infinitive') or ok_word[n].get('inf') or ok_word[n]['he'], tr['ru'][n], tr['en'][n], tr['de'][n]] for n in sorted(used, key=lambda x: rank[x])},
            **{n: [ok_verb[n]['inf'], tr['ru'][n], tr['en'][n], tr['de'][n]] for n in sorted(used_v, key=lambda x: vrank[x])},
        },
        'verses': verses,
    }
    # нет разбора Open Scriptures (.cache/oshb: fetch-words.py fetch) — глагольные ступени и стихи с их разметкой не собрать:
    # они остаются из прежнего файла (раньше запуск без него молча стирал их), пересобираются приставки и окончания
    if not OSHB.exists() and OUT.exists():
        old = json.loads(OUT.read_text())
        verb_steps = ('vforms', 'bforms', 'iforms', 'fforms', 'nforms')
        for k in verb_steps + ('pforms',):
            out[k] = old[k]
        verbs = {x[1] for k in verb_steps for lst in old[k].values() for x in lst}
        out['words'].update({n: old['words'][n] for n in sorted(verbs, key=lambda x: vrank[x])})
        # стихи — прежние (глаголы и пометки в них — из разбора Open Scriptures); приставки и окончания слов размечаются заново,
        # стих с Именем или с несошедшимся разбором уходит
        verses = []
        for v in old['verses']:
            pcs, sfx, skip = fresh.get(v[0], (v[2], v[6], False))
            if not skip and len(pcs) == len(v[2]) and (real_prefix(pcs) or real_ending(sfx) or any(v[7]) or len(v) > 8):
                verses.append(v[:2] + [pcs] + v[3:6] + [sfx] + v[7:])
        out['verses'] = verses
        out_vforms, out_pforms, out_bforms, out_iforms, out_fforms, out_nforms = (out[k] for k in ('vforms', 'pforms', 'bforms', 'iforms', 'fforms', 'nforms'))
        print('нет .cache/oshb — глагольные ступени и стихи оставлены из прежнего файла (приставки и окончания слов в стихах размечены заново); целиком: fetch-words.py fetch и запустить снова')
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print(f'{OUT.relative_to(ROOT)}: ' + ', '.join(f'{k} {len(v)}' for k, v in out_forms.items()) + '; suffixes: ' + ', '.join(f'{k} {len(v)}' for k, v in out_sforms.items()) + '; verbs: ' + ', '.join(f'{k} {len(v)}' for k, v in out_vforms.items()) + '; preps: ' + ', '.join(f'{k} {len(v)}' for k, v in out_pforms.items()) + '; binyans: ' + ', '.join(f'{k} {len(v)}' for k, v in out_bforms.items()) + '; imper: ' + ', '.join(f'{k} {len(v)}' for k, v in out_iforms.items()) + '; future: ' + ', '.join(f'{k} {len(v)}' for k, v in out_fforms.items()) + '; neg: ' + ', '.join(f'{k} {len(v)}' for k, v in out_nforms.items()) + f'; words {len(out["words"])}, verses {len(verses)}')


if __name__ == '__main__':
    main()
