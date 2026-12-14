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
IDS = ['ani-maamin', 'bitachon', 'dibrot', 'noach']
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
    return re.sub(r'[^א-ת־]', '', s)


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


errors = 0
for id_ in IDS:
    out = ROOT / 'public' / 'reading' / f'{id_}.json'
    data = json.loads(out.read_text(encoding='utf8'))
    paras = parse(ROOT / 'scripts' / 'data' / 'reading-texts' / f'{id_}.txt')
    if len(paras) != len(data['verses']):
        sys.exit(f'{id_}: абзацев в переводе {len(paras)}, в тексте {len(data["verses"])}')
    gloss = {l: [] for l in LANGS}
    for i, (v, rows) in enumerate(zip(data['verses'], paras)):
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
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    print(f'{id_}: {len(paras)} абзацев, {sum(len(p) for p in paras)} слов')
sys.exit(1 if errors else 0)
