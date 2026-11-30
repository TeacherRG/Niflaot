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
  vforms — {код: [[форма, номер глагола, букв приставки, букв окончания], …]} — ступень «Глагол» (владелец, 30.11.2026: «у курса нет
           грамматики — вав-перевёртыш, времена»): настоящие формы каля из Пророков и Писаний (весь текст, .cache/oshb/wlc —
           python3 scripts/fetch-words.py fetch) — рассказ (וַיִּקְטֹל), прошедшее, будущее; без других приставок и окончаний.
Пишет public/lashon/forms.json. Запуск: python3 scripts/lashon-forms.py (без сети).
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


def clean(w: str) -> str:
    return CANT.sub('', w).replace('׀', '').strip()


def tokens(text: str) -> list[str]:
    # как HeVerse (src/components/WordPop.tsx): по пробелам и макафу, ׃ в конце — не часть слова
    return [clean(p.rstrip('׃')) for p in re.split(r'[ ־]+', text) if p and not re.fullmatch(r'[ ־]+', p)]


# «Глагол»: код урока → морфология Open Scriptures (каль: q; w — вав-перевёртыш, p — прошедшее, i — будущее; лицо, род, число)
VERB_CODES = {
    'w3ms': 'Vqw3ms', 'w3fs': 'Vqw3fs', 'w3mp': 'Vqw3mp', 'w1cs': 'Vqw1cs',
    'p3fs': 'Vqp3fs', 'p3cp': 'Vqp3cp', 'p2ms': 'Vqp2ms', 'p1cs': 'Vqp1cs', 'p1cp': 'Vqp1cp',
    'i3ms': 'Vqi3ms', 'i2ms': 'Vqi2ms', 'i1cs': 'Vqi1cs', 'i1cp': 'Vqi1cp', 'i3mp': 'Vqi3mp',
    # биньяны — «он сделал» (прошедшее, 3 л. ед. ч.) каждого: פִּעֵל, הִפְעִיל, נִפְעַל, הִתְפַּעֵל (владелец, 30.11.2026: «дальше — биньяны»)
    'piel': 'Vpp3ms', 'hifil': 'Vhp3ms', 'nifal': 'VNp3ms', 'hitpael': 'Vtp3ms',
}
# буквы биньяна спереди: הִ, נִ, הִתְ; у פִּעֵל — точка в средней букве, приставки нет
B_PRE = {'piel': 0, 'hifil': 1, 'nifal': 1, 'hitpael': 2}
# буквы окончания прошедшего — длинные первыми
P_SUF = {'p3fs': ['ה'], 'p3cp': ['ו'], 'p2ms': ['תה', 'ת'], 'p1cs': ['תי'], 'p1cp': ['נו']}
TORAH = {'Gen', 'Exod', 'Lev', 'Num', 'Deut'}
VTOP = 1500  # глаголы — из 1500 самых частых слов


def verb_forms(meta, tr, rank):
    wlc = ROOT / '.cache' / 'oshb' / 'wlc'
    if not wlc.exists():
        print('  no .cache/oshb (python3 scripts/fetch-words.py fetch) — no «Глагол» forms')
        return {}, {}
    verbs = {
        w['id']: w for w in meta['words'][:VTOP]
        if w.get('pos', '').startswith('v') and not w.get('aram') and w['id'] not in NAMES_OF_G and all(w['id'] in tr[l] for l in tr)
    }
    want = {m: c for c, m in VERB_CODES.items()}
    found: dict[str, dict[str, tuple[str, int, int]]] = {c: {} for c in VERB_CODES}
    for f in sorted(wlc.glob('*.xml')):
        if f.stem in TORAH or not f.stem[0].isalnum():
            continue
        for lem, morph, text in re.findall(r'<w lemma="([^"]*)" morph="([^"]*)"[^>]*>([^<]*)</w>', f.read_text(encoding='utf-8')):
            segs, lems = morph.lstrip('H').split('/'), lem.split('/')
            # рассказ: ו + глагол; прошедшее и будущее — один глагол, ни приставок, ни окончаний
            if len(segs) == 2 and segs[0] == 'C' and segs[1].startswith('Vqw'):
                verb, num = segs[1], lems[1]
            elif len(segs) == 1 and (segs[0][:3] in ('Vqp', 'Vqi') or segs[0] in ('Vpp3ms', 'Vhp3ms', 'VNp3ms') or segs[0].startswith('Vtp')):
                # הִתְפַּעֵל — every person of the past («он», «они», «я»…): «он сделал» alone is rare in the Prophets and Writings
                verb, num = ('Vtp3ms' if segs[0].startswith('Vtp') else segs[0]), lems[0]
            else:
                continue
            code = want.get(verb)
            n = re.match(r'\d+', num.strip())
            if not code or not n or n[0] not in verbs:
                continue
            form = clean(text.replace('/', ''))
            letters = CONS.sub('', form).translate(FIN)
            if code in B_PRE:
                pre, suf = B_PRE[code], 0
                # the binyan's letters must stand in front (הִשְׁלִיךְ, נִלְחַם, הִתְפַּלֵּל) — not a weak root that hid them
                if code != 'piel' and not letters.startswith({'hifil': 'ה', 'nifal': 'נ', 'hitpael': 'הת'}[code]):
                    continue
                # a פִּעֵל of a root with נ in front (נִשָּׂא) looks like a נִפְעַל — not a form to learn the difference on
                if code == 'piel' and letters.startswith('נ'):
                    continue
                if code == 'hitpael' and not letters.startswith('הת'):
                    continue
            elif code[0] == 'w':
                pre, suf = 2, (1 if code == 'w3mp' and letters.endswith('ו') else 0)
            elif code[0] == 'i':
                pre, suf = 1, (1 if code == 'i3mp' and letters.endswith('ו') else 0)
            else:
                pre = 0
                suf = next((len(e) for e in P_SUF[code] if letters.endswith(e)), 0)
            if (code in P_SUF and not suf) or (code in ('w3mp', 'i3mp') and not suf) or len(letters) - pre - suf < 1:
                continue
            found[code].setdefault(n[0], (form, pre, suf))
    out, used = {}, set()
    for code, d in found.items():
        best = sorted(d.items(), key=lambda x: rank[x[0]])[:PER]
        out[code] = [[form, num, pre, suf] for num, (form, pre, suf) in best]
        used.update(num for num, _ in best)
    words = {n: [verbs[n].get('inf') or verbs[n]['he'], tr['ru'][n], tr['en'][n], tr['de'][n]] for n in used}
    return out, words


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
                # «Найди в стихе»: короткий стих переведённого дня, в нём — слово с приставкой
                if (
                    VERSE_MIN <= len(words) <= VERSE_MAX
                    and (any(pcs) or any(sfx))
                    and v.get('ru') and v.get('de') and v.get('en')
                    and 'יהוה' not in re.sub('[֑-ׇ]', '', v['he'])
                    and key not in seen_verse
                ):
                    seen_verse.add(key)
                    verses.append([key, ' '.join(words), pcs, v['ru'], v['en'], v['de'], sfx])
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
    vforms, vwords = verb_forms(meta, tr, rank)
    out = {
        'source': 'Open Scriptures Hebrew Bible (CC BY 4.0) — the parse of the daily passages and of the whole Prophets and Writings; the project dictionary',
        'forms': out_forms,
        'sforms': out_sforms,
        'words': {n: [ok_base[n].get('infinitive') or ok_base[n].get('inf') or ok_base[n]['he'], tr['ru'][n], tr['en'][n], tr['de'][n]] for n in sorted(used, key=lambda x: rank[x])},
        'verses': verses,
        'vforms': vforms,
    }
    for n, v in vwords.items():
        out['words'].setdefault(n, v)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print(f'{OUT.relative_to(ROOT)}: ' + ', '.join(f'{k} {len(v)}' for k, v in out_forms.items()) + '; suffixes: ' + ', '.join(f'{k} {len(v)}' for k, v in out_sforms.items()) + '; verbs: ' + ', '.join(f'{k} {len(v)}' for k, v in vforms.items()) + f'; words {len(out["words"])}, verses {len(verses)}')


if __name__ == '__main__':
    main()
