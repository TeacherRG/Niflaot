"""«Рассказы Танаха» по-немецки: собирает public/stories/de/index.json из русского index.json и названий переводов и ставит
в каждый перевод место в Танахе (`src`). Запускать после правки названия или мест: python3 scripts/stories-de.py"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / 'public/stories'
NAME = {b['slug']: b['name']['de'] for b in json.loads((ROOT / 'src/tanakh/books.json').read_text())['books']}
BOOKS = {
    'Йеґошуа': 'Jehoschua', 'Шофтим': 'Schoftim', 'Шмуэль I': 'Schmuel I', 'Шмуэль II': 'Schmuel II', 'Млахим I': 'Melachim I', 'Млахим II': 'Melachim II',
    'Йешаяґу': 'Jeschajahu', 'Йирмеяґу': 'Jirmejahu', 'Йехезкель': 'Jecheskel', 'Трей-Асар': 'Trej Assar (die Zwölf)', 'Теґилим': 'Tehillim', 'Мишлей': 'Mischle',
    'Иов': 'Ijow', 'Шир ґа-Ширим и Коґелет': 'Schir HaSchirim und Kohelet', 'Рут': 'Rut', 'Эстер': 'Esther', 'Даниэль': 'Daniel', 'Эзра и Нехемья': 'Esra und Nechemja',
    'Эйха и Диврей ґа-ямим': 'Echa und Diwre HaJamim',
}


def place(r):
    b, c1, v1, c2, v2 = r
    if c1 == c2:
        return f'{NAME[b]} {c1},{v1}' + (f'–{v2}' if v2 != v1 else '')
    return f'{NAME[b]} {c1},{v1} – {c2},{v2}'


index = json.loads((DIR / 'index.json').read_text())
for b in index['books']:
    b['title'] = BOOKS[b['title']]
    for s in b['stories']:
        f = DIR / f"de/{s['n']}.json"
        d = json.loads(f.read_text())
        s['t'] = d['title']
        d['src'] = ' · '.join(place(r) for r in s['r'])
        f.write_text(json.dumps(d, ensure_ascii=False, indent=1))
(DIR / 'de/index.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
