#!/usr/bin/env python3
"""«Святое чтение»: 13 принципов Рамбама, Шаар ґа-битахон, Десять заповедей — пословный перевод.

Иврит — в public/reading/<id>.json (`verses`), перевод — scripts/data/reading-texts/<id>.txt:
строка на кусок текста между пробелами (как `tokens` в src/core/reading.ts): «иврит без огласовок | ru | en | de | uk»;
«# N» — абзац N; «–» — слово переведено вместе с соседним; @am / @br — повторы «Ани маамин».
Сборщик сверяет каждую строку со словом текста по буквам и пишет `gloss` в public/reading/<id>.json.
  python3 scripts/build-reading-texts.py
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IDS = ['ani-maamin', 'bitachon', 'dibrot', 'noach', 'haazinu', 'shmad']
# «Игерет ґа-шмад»: текст издания без огласовок и знаков — огласовки, знаки и абзацы проекта стоят в самом файле перевода
# (первое поле — слово с огласовками и знаком «,» «.» «:» «?»), абзацы текста (`verses`) пишутся из него
VOCAL = {'shmad'}
# у «Аазину» текст — public/reading/torah/haazinu.json (`v`), перевод пишется туда же, в `gloss`
PATHS = {'haazinu': 'torah/haazinu.json'}
LANGS = ['ru', 'en', 'de', 'uk']
MACROS = {
    '@am': ['אני | я | I | ich | я', 'מאמין | верю | believe | glaube | вірю',
            'באמונה | верой | with faith | mit Glauben | вірою', 'שלמה | полной | complete | vollkommenem | повною'],
    '@br': ['שהבורא | что Творец | that the Creator | dass der Schöpfer | що Творець',
            'יתברך | да будет благословенно | blessed be | gesegnet sei | хай буде благословенне',
            'שמו | Имя Его | His Name | Sein Name | Ім\'я Його'],
    '@bt': ['אני | я | I | ich | я', 'בטוח | полагаюсь | trust | vertraue | покладаюся',
            'בכל | всем | with all | von ganzem | усім', 'לבי | сердцем | my heart | Herzen | серцем',
            'רק | только | only | nur | лише', 'בבורא | на Творца | in the Creator | auf den Schöpfer | на Творця',
            'יתברך | да будет благословенно | blessed be | gesegnet sei | хай буде благословенне',
            'שמו | Имя Его | His Name | Sein Name | Ім\'я Його'],
}


def letters(s: str) -> str:
    return re.sub(r'[^א-ת־]', '', s.replace('-', '־'))


def chunks(v: str) -> list[str]:
    return [x for x in v.split() if re.search(r'[א-ת]', x)]


def parse(path: Path) -> list[list[list[str]]]:
    paras: list[list[list[str]]] = []
    for raw in path.read_text(encoding='utf8').splitlines():
        line = raw.strip()
        if not line:
            continue
        if re.fullmatch(r'#\s*\d+', line):
            paras.append([])
            continue
        if line.startswith('#'):
            continue
        for l in MACROS.get(line, [line]):
            parts = [p.strip() for p in l.split('|')]
            if len(parts) != 1 + len(LANGS):
                sys.exit(f'{path.name}: «{l}» — нужно {1 + len(LANGS)} полей')
            paras[-1].append(parts)
    return paras


# «Семь заповедей потомков Ноаха»: где в тексте каждая заповедь — [абзац, слова] → `marks` = [[абзац, с, по, номер]]
# (на странице — номер 1–7, выделение, заглавные; владелец, 14.12.2026)
MARKS = {'noach': [[0, 'עבודה זרה'], [0, 'ברכת השם'], [0, 'שפיכות דמים'], [0, 'גלוי עריות'], [0, 'הגזל'], [0, 'הדינים'], [0, 'אבר מן החי']]}


def find_marks(id_: str, verses: list[str]) -> list[list[int]]:
    out = []
    for n, (vi, words) in enumerate(MARKS.get(id_, []), 1):
        want = words.split()
        ch = [letters(x) for x in chunks(verses[vi])]
        at = next((i for i in range(len(ch)) if ch[i:i + len(want)] == want), None)
        if at is None:
            sys.exit(f'{id_}: заповедь {n} «{words}» не найдена в абзаце {vi + 1}')
        out.append([vi, at, at + len(want) - 1, n])
    return out


errors = 0
for id_ in IDS:
    out = ROOT / 'public' / 'reading' / PATHS.get(id_, f'{id_}.json')
    data = json.loads(out.read_text(encoding='utf8'))
    paras = parse(ROOT / 'scripts' / 'data' / 'reading-texts' / f'{id_}.txt')
    if id_ in VOCAL:
        data['verses'] = [' '.join(r[0] for r in rows) for rows in paras]
    data_verses = data['verses'] if 'verses' in data else data['v']
    if len(paras) != len(data_verses):
        sys.exit(f'{id_}: абзацев в переводе {len(paras)}, в тексте {len(data_verses)}')
    gloss = {l: [] for l in LANGS}
    for i, (v, rows) in enumerate(zip(data_verses, paras)):
        ch = chunks(v)
        if len(ch) != len(rows):
            print(f'{id_} {i + 1}: слов в тексте {len(ch)}, в переводе {len(rows)}')
            errors += 1
        for j, (w, row) in enumerate(zip(ch, rows)):
            if letters(w) != letters(row[0]):
                print(f'{id_} {i + 1}.{j + 1}: в тексте {letters(w)}, в переводе {row[0]}')
                errors += 1
                break
        for k, l in enumerate(LANGS):
            gloss[l].append(['' if r[1 + k] == '–' else r[1 + k] for r in rows])
    data['gloss'] = gloss
    if id_ in MARKS:
        data['marks'] = find_marks(id_, data['verses'])
    # части текста с заголовками: [с какого абзаца, 1 — главная / 0 — второстепенная (на странице свёрнута), заголовок]
    plan = ROOT / 'scripts' / 'data' / 'reading-texts' / f'{id_}-outline.json'
    if plan.exists():
        parts = json.loads(plan.read_text(encoding='utf8'))
        starts = [p[0] for p in parts]
        assert starts[0] == 1 and starts == sorted(set(starts)) and starts[-1] <= len(data['verses']), f'{id_}: outline'
        data['outline'] = [{'from': p[0], 'main': p[1], 't': p[2]} for p in parts]
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    print(f'{id_}: {len(paras)} абзацев, {sum(len(p) for p in paras)} слов')
sys.exit(1 if errors else 0)
