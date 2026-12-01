#!/usr/bin/env python3
"""
«Святой язык» → линия «Формы», ступень «Приставки» (владелец, 28.11.2026: «три линии — слова, формы, текст»).

Из разбора слов отрывков дня (public/tanakh/words/<дата>.json: у каждого слова «приставки|номер|окончание», Open Scriptures)
и текста дней (public/tanakh/<дата>.json) собирает настоящие формы Пророков и Писаний с приставками ו ה ב ל מ כ ש:
  forms  — {код приставок: [[форма, номер слова], …]} — слово без окончания, основа — частое переведённое слово (не глагол);
  words  — {номер: [основная форма, ru, en, de]} — для разбора «приставка + слово»;
  verses — [[место, иврит, [коды приставок по словам], ru, en, de]] — короткие стихи переведённых дней для «Найди в стихе».
  sforms — {код окончания: [[форма, номер слова, букв окончания], …]} — ступень «Окончания» (владелец, 29.11.2026: «продолжи
           работу над курсом»): частое существительное с окончанием-местоимением (בֵּיתוֹ «его дом»), без приставок;
  у стиха седьмым — коды окончаний по словам ('' — нет).
  vforms — {код: [[форма, номер глагола, букв спереди, букв на конце], …]} — ступень «Глагол в тексте» (владелец, 30.11.2026,
           замечание методиста: «не учат глагол»): будущее (кто — буква спереди), вав переводящий (וַ + будущее = прошлое),
           прошедшее (кто — буквы на конце); время и лицо — по разбору Open Scriptures (.cache/oshb: fetch-words.py fetch);
  у стиха восьмым — коды глагольных форм по словам ('' — нет).
  nforms — {код: [[форма, номер слова, букв окончания], …]} — ступень «Имя: число и смихут» (владелец, 01.12.2026, курс
           «стих → корень → форма», юнит «Берешит 1:6–31»): npm — мн. число на ־ִים, npf — на ־וֹת, nc — смихут, форма не та,
           что в словаре (בְּנֵי, דִּבְרֵי); по разбору Open Scriptures, без приставок и окончаний;
  у стиха девятым — коды имён по словам ('' — нет; смихут — любой, и с приставкой).
Пишет public/lashon/forms.json. Запуск: python3 scripts/lashon-forms.py (без сети; для глагола — .cache/oshb).
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TANAKH = ROOT / 'public' / 'tanakh'
OUT = ROOT / 'public' / 'lashon' / 'forms.json'

# приставки, которые учим: c — ו «и», d — ה артикль, b — ב «в», l — ל «к», m — מ «из», k — כ «как», s — ש «который»
SINGLE = ['c', 'd', 'b', 'l', 'm', 'k', 's']
COMBOS = ['cd', 'cb', 'cl', 'cm', 'ck']
TOP = 600  # основа — из 600 самых частых слов
PER = 30  # примеров на приставку
VERSE_MIN, VERSE_MAX = 4, 10
# окончания-местоимения (Open Scriptures: лицо, род, число) и их буквы на конце слова — длинные варианты первыми
SUFFIXES = {
    '1cs': ['י'], '2ms': ['ך'], '2fs': ['ך'], '3ms': ['יו', 'הו', 'ו'], '3fs': ['יה', 'ה'],
    '1cp': ['ינו', 'נו'], '2mp': ['יכם', 'כם'], '2fp': ['יכן', 'כן'], '3mp': ['יהם', 'הם', 'ם'], '3fp': ['יהן', 'הן', 'ן'],
}
NOT_SUFFIX = {'3605'}  # כֹּל: כֻּלּוֹ — «весь он», не «его всё»
FIN = str.maketrans('ךםןףץ', 'כמנפצ')


def suffix_len(w: str, code: str) -> int:
    """сколько букв в конце формы — окончание (по его вариантам)"""
    c = CONS.sub('', w).translate(FIN)
    for e in SUFFIXES[code]:
        if c.endswith(e.translate(FIN)) and len(c) > len(e) + 1:
            return len(e)
    return 0

# Имена Всевышнего (номера Стронга) — ни в примерах, ни в стихах заданий: в игре Имя не место
NAMES_OF_G = {'430', '410', '433', '426', '3068', '3069', '3050', '136', '113', '7706', '6635'}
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
    # причастие, м. р. ед. ч. («открывающий») — в благословениях сидура (владелец, 01.12.2026: курс по сидуру)
    ('r', 'msa'): 'pt',
    ('p', '3fs'): 'p3f', ('p', '2ms'): 'p2m', ('p', '1cs'): 'p1', ('p', '3cp'): 'p3p', ('p', '1cp'): 'p1p', ('p', '2mp'): 'p2p',
}
# буквы формы: спереди (приставка лица / вав + приставка), на конце (окончание лица); проверка по буквам — не по разбору
VERB_SHAPE = {
    'w3m': ('וי', ''), 'wt': ('ות', ''), 'w1': ('וא', ''), 'w3p': ('וי', 'ו'), 'w1p': ('ונ', ''),
    'i3m': ('י', ''), 'it': ('ת', ''), 'i1': ('א', ''), 'i1p': ('נ', ''), 'i3p': ('י', 'ו'),
    'pt': ('', ''),
    'p3f': ('', 'ה'), 'p2m': ('', 'ת'), 'p1': ('', 'תי'), 'p3p': ('', 'ו'), 'p1p': ('', 'נו'), 'p2p': ('', 'תם'),
}


def letters_of(w: str) -> str:
    return re.sub('[^א-ת]', '', w).translate(FIN)


def shape_ok(code: str, L: str) -> bool:
    pre, suf = (x.translate(FIN) for x in VERB_SHAPE[code])
    if not L.startswith(pre) or not L.endswith(suf) or len(L) < len(pre) + len(suf) + 2:
        return False
    # «он / она будет» — не со множественным окончанием ־ו / ־נה
    if code in ('i3m', 'it', 'w3m', 'wt') and (L.endswith('ו') or L.endswith('נה')):
        return False
    return True


def noun_code(segs: list[str]) -> tuple[str, bool]:
    """код имени по разбору OSHB (npm / npf / nc или '') и «без приставок и окончаний» — для примеров"""
    nn = [x for x in segs if x.startswith('Nc') and len(x) >= 5]
    if not nn:
        return '', False
    x = nn[0]
    i = segs.index(x)
    plain = i == 0 and i == len(segs) - 1
    g, n, st = x[2], x[3], x[4]
    if st == 'c':
        return 'nc', plain
    if st == 'a' and n == 'p':
        return ('npm' if g == 'm' else 'npf' if g == 'f' else ''), plain
    return '', False


def oshb_verbs() -> dict[str, list[tuple[str, str, str, bool, str, bool]]]:
    """«книга глава:стих» → по словам OSHB: (буквы, код глагола или '', номер, без окончания-местоимения, код имени, имя без приставок)"""
    out: dict[str, list] = {}
    if not OSHB.exists():
        return out
    W = re.compile(r'<verse osisID="([^"]+)">|</verse>|<w( type="x-ketiv")?[^>]*? lemma="([^"]*)"[^>]*?morph="([^"]*)"[^>]*>([^<]*)</w>')
    for b, slug in OSHB_BOOKS.items():
        key, ws = None, []
        for m in W.finditer((OSHB / f'{b}.xml').read_text(encoding='utf-8')):
            if m[1]:
                _, c, v = m[1].split('.')
                key, ws = f'{slug} {c}:{v}', []
                continue
            if m[0] == '</verse>':
                out[key] = ws
                continue
            if m[2]:  # кетив — у нас в скобках кери
                continue
            segs = re.sub(r'^[HA]', '', m[4]).split('/')
            nums = [x for x in m[3].split('/') if re.match(r'\d', x)]
            num = re.match(r'\d+', nums[-1])[0] if nums else ''
            code, plain, qal = '', True, False
            verb = [x for x in segs if x.startswith('V')]
            if verb and len(verb[0]) >= 6:
                t, pgn, qal = verb[0][2], verb[0][3:6], verb[0][1] == 'q'
                pre = [x for x in segs[: segs.index(verb[0])]]
                plain = not segs[segs.index(verb[0]) + 1:]
                if (t == 'w' and pre == ['C']) or (t in 'ipr' and not pre):
                    code = VERB_CODES.get((t, pgn), '')
            # в примеры — только простой биньян (каль): у других значение другое (וָאָבִיא «и я привёл», не «пришёл»)
            nc, nplain = noun_code(segs)
            ws.append((letters_of(m[5]), code, num, plain and qal, nc, nplain))
    return out


# «Имя: число и смихут»: буквы на конце формы (без приставок и окончаний-местоимений)
NOUN_SHAPE = {'npm': 'ימ', 'npf': 'ות', 'nc': ''}  # буквы — как letters_of: конечные = обычные


def noun_form(code: str, w: str, num: str, ok_base: dict) -> int:
    """пример для ступени: частое существительное; сколько букв на конце — окончание мн. числа (у смихута — 0); -1 — не берём"""
    if num not in ok_base or not re.fullmatch('[א-ת\u05B0-\u05C7]+', w):
        return -1
    L, base = letters_of(w), letters_of(ok_base[num]['he'])
    end = NOUN_SHAPE[code]
    if end:
        # מַיִם, שָׁמַיִם — не множественное от единственного; основа — начало формы (полное и краткое написание — одно)
        return len(end) if L.endswith(end) and len(L) > len(end) + 1 and re.sub('[וי]', '', L[: -len(end)])[:2] == re.sub('[וי]', '', base.rstrip('ה'))[:2] else -1
    # смихут — только если форма не та, что в словаре (בְּנֵי, דִּבְרֵי, מַלְכַּת), и единственное с ־ת вместо ־ה тоже
    return 0 if L != base and len(L) >= 2 else -1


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
    ok_base = {
        w['id']: w
        for w in meta['words'][:TOP]
        if noun(w.get('pos', '')) and not w.get('aram') and w['id'] not in NAMES_OF_G and all(w['id'] in tr[l] for l in tr)
        and '-' not in w['he'] and '׳' not in w['he']
    }
    forms: dict[str, dict[str, str]] = {c: {} for c in SINGLE + COMBOS}
    sforms: dict[str, dict[str, tuple[str, int]]] = {c: {} for c in SUFFIXES}
    verses = []
    seen_verse = set()
    ov = oshb_verbs()
    # глагол — переведённый, с инфинитивом, не Имя
    ok_verb = {w['id']: w for w in meta['words'] if w.get('inf') and not w.get('aram') and w['id'] not in NAMES_OF_G and all(w['id'] in tr[l] for l in tr)}
    vforms: dict[str, dict[str, tuple[str, int, int]]] = {c: {} for c in VERB_SHAPE}
    nforms: dict[str, dict[str, tuple[str, int]]] = {c: {} for c in NOUN_SHAPE}
    for f in sorted(TANAKH.glob('2*.json')):
        day = json.loads(f.read_text())
        wf = TANAKH / 'words' / f.name
        if not wf.exists():
            continue
        parse = json.loads(wf.read_text())
        for sec in ('neviim', 'ketuvim'):
            p = parse.get(sec, {}).get('v', {})
            for v in day[sec]['verses']:
                key = f"{v['b']} {v['c']}:{v['v']}"
                words = tokens(v['he'])
                codes = p.get(key)
                if not codes or len(codes) != len(words):
                    continue
                pcs = []
                sfx = []
                for w, c in zip(words, codes):
                    if not isinstance(c, str):
                        pcs.append('')
                        sfx.append('')
                        continue
                    pre, num, *rest = c.split('|') + ['']
                    suf = rest[0] if rest else ''
                    pre = pre if all(x in SINGLE for x in pre) else ''
                    pcs.append(pre)
                    sfx.append(suf if suf in SUFFIXES else '')
                    # «Окончания»: без приставок, частое существительное, окончание видно буквами; основа — начало формы
                    if not pre and suf in SUFFIXES and num in ok_base and num not in NOT_SUFFIX and '־' not in w:
                        n = suffix_len(w, suf)
                        stem = consonants(CONS.sub('', w)[: len(CONS.sub('', w)) - n]).translate(FIN)
                        head = consonants(ok_base[num]['he']).translate(FIN).rstrip('ה')
                        if n and head and stem.startswith(head[:-1] if len(head) > 2 else head):
                            sforms[suf].setdefault(w, (num, n))
                    # основа без изменений (не смихут): буквы формы без приставок = буквы основной формы
                    base = CONS.sub('', w)[len(pre):]
                    if pre in forms and num in ok_base and not suf and len(base) > 1 and 'וִּ' not in w and consonants(base) == consonants(ok_base[num]['he']):
                        forms[pre].setdefault(w, num)
                # глаголы стиха: слово нашего текста ↔ слово OSHB по буквам (по порядку, с заглядыванием вперёд)
                vbs, nms, i = [], [], 0
                ows = ov.get(key, [])
                for w in words:
                    L, hit, nhit = letters_of(w), '', ''
                    for j in range(i, min(i + 4, len(ows))):
                        ol, oc, onum, plain, nc, nplain = ows[j]
                        if ol == L:
                            i = j + 1
                            if nc:
                                nhit = nc
                                n = noun_form(nc, w, onum, ok_base) if nplain else -1
                                if n >= 0:
                                    nforms[nc].setdefault(w, (onum, n))
                            if oc and shape_ok(oc, L):
                                hit = oc
                                if plain and onum in ok_verb and re.fullmatch('[א-ת\u05B0-\u05C7]+', w):
                                    pre, suf = VERB_SHAPE[oc]
                                    vforms[oc].setdefault(w, (onum, len(pre), len(suf)))
                            break
                    vbs.append(hit)
                    nms.append(nhit)
                # «Найди в стихе»: короткий стих переведённого дня, в нём — слово с приставкой
                if (
                    VERSE_MIN <= len(words) <= VERSE_MAX
                    and (any(pcs) or any(sfx) or any(vbs) or any(nms))
                    and v.get('ru') and v.get('de') and v.get('en')
                    and 'יהוה' not in re.sub('[֑-ׇ]', '', v['he'])
                    and key not in seen_verse
                ):
                    seen_verse.add(key)
                    verses.append([key, ' '.join(words), pcs, v['ru'], v['en'], v['de'], sfx, vbs, nms])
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
    out_nforms = {}
    for code, d in nforms.items():
        by_base: dict[str, tuple[str, int]] = {}
        for w, (num, n) in d.items():
            by_base.setdefault(num, (w, n))
        best = sorted(by_base.items(), key=lambda x: rank[x[0]])[:PER]
        out_nforms[code] = [[w, num, n] for num, (w, n) in best]
        used.update(num for num, _ in best)
    out = {
        'source': 'Open Scriptures Hebrew Bible (CC BY 4.0) — the parse of the daily passages; the project dictionary',
        'forms': out_forms,
        'sforms': out_sforms,
        'vforms': out_vforms,
        'nforms': out_nforms,
        'words': {
            **{n: [ok_base[n].get('infinitive') or ok_base[n].get('inf') or ok_base[n]['he'], tr['ru'][n], tr['en'][n], tr['de'][n]] for n in sorted(used, key=lambda x: rank[x])},
            **{n: [ok_verb[n]['inf'], tr['ru'][n], tr['en'][n], tr['de'][n]] for n in sorted(used_v, key=lambda x: vrank[x])},
        },
        'verses': verses,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print(f'{OUT.relative_to(ROOT)}: ' + ', '.join(f'{k} {len(v)}' for k, v in out_forms.items()) + '; suffixes: ' + ', '.join(f'{k} {len(v)}' for k, v in out_sforms.items()) + '; verbs: ' + ', '.join(f'{k} {len(v)}' for k, v in out_vforms.items()) + '; nouns: ' + ', '.join(f'{k} {len(v)}' for k, v in out_nforms.items()) + f'; words {len(out["words"])}, verses {len(verses)}')


if __name__ == '__main__':
    main()
