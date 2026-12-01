#!/usr/bin/env python3
"""
«Святой язык» → «Тексты» (владелец, 01.12.2026: курс «стих → корень → форма»: слова и грамматика — из знакомых текстов, от молитвы к пророкам;
план — Модэ ани, Шма, Берешит 1, Лех леха… до Йоны, ≈ 500 слов).

Каждый текст — стихи как в Open Scriptures (.cache/oshb: python3 scripts/fetch-words.py fetch; Модэ ани и «Барух шем» — не из Танаха,
разметка вручную, `MANUAL`), по словам:
  [слово (огласовки, без кантилляции), номер слова словаря ('' — нет в словаре; Имя — 'H'), приставки (c d b l m k s),
   букв приставок, окончание-местоимение (1cs…3fp), букв окончания, форма глагола (w3m, i3m, p1…), форма имени (npm npf nc)]
  words — новые слова словаря этого текста (по порядку, слова прошлых текстов не повторяются);
  extra — «спутники»: `EXTRA` самых частых слов Танаха, которых нет ни в одном пройденном тексте (у них — стих-пример из «Моих слов»).
Переводы стихов, названия и темы грамматики — src/lashon/texts.ts. Пишет public/lashon/texts.json. Запуск: python3 scripts/lashon-texts.py
"""
import importlib.util
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OSHB = ROOT / '.cache' / 'oshb' / 'wlc'
OUT = ROOT / 'public' / 'lashon' / 'texts.json'


def module(name: str):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), ROOT / 'scripts' / f'{name}.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


fw = module('fetch-words')
lf = module('lashon-forms')
MERGE = fw.MERGE

# тексты по порядку курса (владелец, 01.12.2026: «сосредоточиться на сидуре — не случайно мудрецы ставят алеф-бет в начале сидура,
# а не Торы; в нём и так большая часть — Танах»): id и строки сидура сайта — [id строки, раздел, строка] (public/reading/siddur/
# shacharit-he.json); строка с несколькими стихами («׃» — «:») делится на стихи: id-1, id-2…
SIDDUR = ROOT / 'public' / 'reading' / 'siddur' / 'shacharit-he.json'
TEXTS = [
    ('modeh', [('modeh', 0, 0)]),
    ('netilat', [('netilat', 1, 0)]),
    ('shachar-1', [(f'shachar-{k}', 1, k) for k in range(3, 11)]),
    ('shachar-2', [('shachar-11', 1, 11), ('shachar-12', 1, 12), ('shachar-13', 1, 13), ('shachar-17', 1, 17)]),
    ('torah', [('torah-1', 1, 20), ('torah-2', 1, 22)]),
    ('shema', [('shema', 6, 9), ('baruch-shem', 6, 10), ('veahavta', 6, 11)]),
]
# слова сидура, чьей формы нет в Танахе (или она там с другой приставкой, в другом написании): разбор вручную —
# [номер, приставки, букв приставок, окончание, букв окончания, глагол, имя]; слова языка мудрецов (שֶׁהֶחֱזַרְתָּ, לְהַבְחִין, צָרְכִּי) — без номера, перевод в GLOSS
FIX = {
    'מוֹדֶה': ['3034', '', 0, '', 0, 'pt', ''],
    'פּוֹקֵחַ': ['6491', '', 0, '', 0, 'pt', ''],
    'רוֹקַע': ['7554', '', 0, '', 0, 'pt', ''],
    'עוֹטֵר': ['5849', '', 0, '', 0, 'pt', ''],
    'אוֹזֵר': ['247', '', 0, '', 0, 'pt', ''],
    'עֲרֻמִּים': ['6174', '', 0, '', 0, '', 'npm'],
    'בְּחֶמְלָה': ['2551', 'b', 1, '', 0, '', ''],
    'בְּתִפְאָרָה': ['8597', 'b', 1, '', 0, '', ''],
    'מֵעַפְעַפָּי': ['6079', 'm', 1, '1cs', 1, '', ''],
    'הַמַּעֲבִיר': ['5674', 'd', 1, '', 0, 'pt', ''],
    'זוֹקֵף': ['2210', '', 0, '', 0, 'pt', ''],
    'מַלְבִּישׁ': ['3847', '', 0, '', 0, 'pt', ''],  # «одевающий» — глагол לָבַשׁ, не מַלְבּוּשׁ «одеяние»
    'הַנּוֹתֵן': ['5414', 'd', 1, '', 0, 'pt', ''],
    'הַמֵּכִין': ['3559', 'd', 1, '', 0, 'pt', ''],
    'כְּפוּפִים': ['3721', '', 0, '', 0, '', 'npm'],
    'שֶׁעָשָׂה': ['6213', 's', 1, '', 0, '', ''],
    'קִדְּשָׁנוּ': ['6942', '', 0, '1cp', 2, '', ''],  # «освятил нас» — глагол קִדֵּשׁ, не קֹדֶשׁ «святость»
    'בְּמִצְוֹתָיו': ['4687', 'b', 1, '3ms', 2, '', ''],
    'וְצִוָּנוּ': ['6680', 'c', 1, '1cp', 2, '', ''],
    'תּוֹרָתוֹ': ['8451', '', 0, '3ms', 1, '', ''],
    # другое значение, чем в словаре Танаха: שֶׂכְוִי в благословении — «петух» (Рош ґа-Шана 26а), נְטִילַת — «омовение» (язык мудрецов)
    'לַשֶּׂכְוִי': ['', 'l', 1, '', 0, '', ''],
    'נְטִילַת': ['', '', 0, '', 0, '', 'nc'],
}
# «спутники» на текст
EXTRA = 8
NAMES_OF_G = lf.NAMES_OF_G - {'430'}  # אֱלֹקִים — слово словаря («Б-г; также: судьи»), его учат; Четырёхбуквенное и другие Имена — нет
# кантилляция, метег, пасек, соф пасук — убрать; огласовки и дагеш — оставить
CANT = re.compile('[\u0591-\u05AF\u05BD\u05C0\u05C3\u05C6]')
LETTER = re.compile('[א-ת]')


def letters(w: str) -> int:
    return len(LETTER.findall(w))


def oshb_verses(book: str) -> dict[str, list[tuple[str, str, str]]]:
    """«глава:стих» → слова: (текст с «/» между частями, lemma, morph)"""
    x = (OSHB / f'{book}.xml').read_text(encoding='utf-8')
    out = {}
    for vm in re.finditer(r'<verse osisID="[^.]+\.(\d+)\.(\d+)">(.*?)</verse>', x, re.S):
        ws = []
        for m in re.finditer(r'<w( type="x-ketiv")?[^>]*? lemma="([^"]*)"[^>]*?morph="([^"]*)"[^>]*>(.*?)</w>', vm[3], re.S):
            if m[1]:
                continue
            ws.append((re.sub(r'<[^>]+>', '', m[4]), m[2], m[3]))
        out[f'{vm[1]}:{vm[2]}'] = ws
    return out


def token(text: str, lemma: str, morph: str, dict_ids: set[str]) -> list:
    parts = [CANT.sub('', p) for p in text.split('/')]
    he = ''.join(parts)
    segs = re.sub(r'^[HA]', '', morph).split('/')
    lems = lemma.split('/')
    nums = [x for x in lems if re.match(r'\d', x)]
    num = re.match(r'\d+', nums[-1])[0] if nums else ''
    num = MERGE.get(num, num)
    # приставки — буквы lemma перед номером (c — ו, d — артикль, b l k m s — предлоги и ש)
    pre_codes = ''.join(x for x in lems[: len(lems) - 1] if x in ('c', 'd', 'b', 'l', 'k', 'm', 's'))
    main = len(lems) - 1 if nums else len(lems)
    pre_len = sum(letters(p) for p in parts[: min(main, len(parts) - 1)])
    sfx, suf_len = '', 0
    if segs and segs[-1].startswith('Sp') and len(parts) > 1:
        sfx = segs[-1][2:5]
        suf_len = letters(parts[-1])
    vb = ''
    verb = [x for x in segs if x.startswith('V')]
    if verb and len(verb[0]) >= 6:
        t, pgn = verb[0][2], verb[0][3:6]
        pre = segs[: segs.index(verb[0])]
        if (t == 'w' and pre == ['C']) or (t in 'ipr' and not pre):
            code = lf.VERB_CODES.get((t, pgn), '')
            if code and lf.shape_ok(code, lf.letters_of(he)):
                vb = code
    nm, _ = lf.noun_code(segs)
    # мн. число — и у прилагательного, и у причастия (עִוְרִים «слепые», אֲסוּרִים «узники»): ־ִים / ־וֹת на конце
    if not nm:
        last = segs[-1] if segs else ''
        g = re.match(r'(?:A[ac]|V[a-zA-Z][rs])([mf])p[a]$', last)
        if g:
            nm = 'npm' if g[1] == 'm' else 'npf'
    # אֱלֹהִים о Всевышнем — «множественное величия», значение — единственное число: не пример мн. числа (как в «Грамматическом разборе»)
    if num == '430':
        nm = 'nc' if nm == 'nc' else ''
    if num in NAMES_OF_G or num == '3068':
        wid = 'H'
    else:
        wid = num if num in dict_ids else ''
    return [he, wid, pre_codes, pre_len, sfx if sfx in lf.SUFFIXES else '', suf_len, vb, nm]


def nfd(w: str) -> str:
    # один порядок знаков: в сидуре и в Танахе огласовка и точка над ש записаны в разном порядке (שְׁ / שְׁ)
    return unicodedata.normalize('NFD', w)


def skeleton(w: str) -> str:
    """буквы без ו и י внутри слова: полное и краткое написание — одно (פּוֹקֵחַ = פֹּקֵחַ)"""
    c = re.sub('[^א-ת]', '', w)
    return c[:1] + re.sub('[וי]', '', c[1:-1]) + c[-1:] if len(c) > 2 else c


def tanakh_forms() -> tuple[dict, dict]:
    """форма в Танахе (огласовки, без кантилляции) → самый частый разбор (текст с «/», lemma, morph); буквы → номера слов"""
    exact: dict[str, dict[tuple[str, str, str], int]] = {}
    cons: dict[str, dict[str, int]] = {}
    for f in sorted(OSHB.glob('*.xml')):
        for m in re.finditer(r'<w( type="x-ketiv")?[^>]*? lemma="([^"]*)"[^>]*?morph="([^"]*)"[^>]*>(.*?)</w>', f.read_text(encoding='utf-8'), re.S):
            if m[1]:
                continue
            t = nfd(CANT.sub('', re.sub(r'<[^>]+>', '', m[4])))
            plain = t.replace('/', '')
            k = (t, m[2], m[3])
            exact.setdefault(plain, {})
            exact[plain][k] = exact[plain].get(k, 0) + 1
            nums = re.findall(r'\d+', m[2])
            if nums:
                c = skeleton(plain)
                cons.setdefault(c, {})
                cons[c][nums[-1]] = cons[c].get(nums[-1], 0) + 1
    return {w: max(d, key=d.get) for w, d in exact.items()}, cons


def siddur_words(line: str) -> list[list[str]]:
    """строка сидура → стихи (по «:») → слова: без пометок ⟦…⟧, знаков препинания и кантилляции; макаф делит слова"""
    line = re.sub(r'⟦[^⟧]*⟧', '', line)
    out = []
    for part in re.split(r':', line):
        ws = [CANT.sub('', re.sub(r'[^\u05D0-\u05EA\u05B0-\u05C7]', '', w)) for w in re.split(r'[\s־]+', part)]
        ws = [w for w in ws if re.search('[א-ת]', w)]
        if ws:
            out.append(ws)
    return out


def main() -> None:
    meta = json.loads((ROOT / 'src' / 'tanakh' / 'words.json').read_text())
    tr = {l: json.loads((ROOT / 'src' / 'tanakh' / 'words' / f'{l}.json').read_text()) for l in ('ru', 'en', 'de')}
    dict_ids = {w['id'] for w in meta['words'] if all(w['id'] in tr[l] for l in tr)}
    top = [w['id'] for w in meta['words'] if not w.get('aram') and w['id'] in dict_ids and w['id'] not in NAMES_OF_G]
    exact, cons = tanakh_forms()
    siddur = json.loads(SIDDUR.read_text())['sections']
    unknown: dict[str, int] = {}

    def tok(w: str) -> list:
        # the Name as the siddur writes it
        if re.sub('[^א-ת]', '', w) == 'יי':
            return [w, 'H', '', 0, '', 0, '', '']
        f = next((v for k, v in FIX.items() if nfd(k) == nfd(w)), None)
        if f:
            return [w, f[0] if f[0] in dict_ids else '', f[1], f[2], f[3], f[4], f[5], f[6]]
        if nfd(w) in exact:
            t, lemma, morph = exact[nfd(w)]
            x = token(t, lemma, morph, dict_ids)
            x[0] = w
            return x
        c = cons.get(skeleton(w), {})
        # one word by these letters — or one that stands for nearly all of them
        best = max(c, key=c.get) if c else None
        if best and c[best] >= 0.9 * sum(c.values()):
            n = MERGE.get(best, best)
            return [w, 'H' if n in NAMES_OF_G or n == '3068' else n if n in dict_ids else '', '', 0, '', 0, '', '']
        unknown[w] = unknown.get(w, 0) + 1
        return [w, '', '', 0, '', 0, '', '']

    learned: set[str] = set()
    texts = []
    for tid, lines in TEXTS:
        verses = []
        for lid, sec, k in lines:
            parts = siddur_words(siddur[sec]['lines'][k])
            for i, ws in enumerate(parts):
                verses.append([lid if len(parts) == 1 else f'{lid}-{i + 1}', [tok(w) for w in ws]])
        new = []
        for _, ws in verses:
            for w in ws:
                if w[1] and w[1] != 'H' and w[1] in dict_ids and w[1] not in learned and w[1] not in new:
                    new.append(w[1])
        learned.update(new)
        extra = [i for i in top if i not in learned][:EXTRA]
        learned.update(extra)
        texts.append({'id': tid, 'verses': verses, 'words': new, 'extra': extra})
    out = {'source': 'Siddur Tehillat HaShem (Sefaria export, the site\'s siddur); the parse — Open Scriptures Hebrew Bible (CC BY 4.0) by the same form in the Tanakh; the project dictionary', 'texts': texts}
    # the words with no parse — they need a translation in GLOSS (src/lashon/texts.ts)
    (ROOT / '.cache').mkdir(exist_ok=True)
    (ROOT / '.cache' / 'lashon-texts-unknown.json').write_text(json.dumps(unknown, ensure_ascii=False, indent=0))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print(f'{OUT.relative_to(ROOT)}: ' + '; '.join(f"{t['id']} {len(t['verses'])} st., words {len(t['words'])} + {len(t['extra'])}" for t in texts) + f'; all {len(learned)}')


if __name__ == '__main__':
    main()
