"""Переводы «Рассказов Танаха» (de, en, uk): собирает public/stories/<язык>/index.json из русского index.json и названий переводов и
ставит в каждый перевод место в Танахе (`src`). Запускать после правки названия или мест: python3 scripts/stories-tr.py"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / 'public/stories'
NAMES = json.loads((ROOT / 'src/tanakh/books.json').read_text())['books']
BOOKS = {
    'de': {
        'Йеґошуа': 'Jehoschua', 'Шофтим': 'Schoftim', 'Шмуэль I': 'Schmuel I', 'Шмуэль II': 'Schmuel II', 'Млахим I': 'Melachim I', 'Млахим II': 'Melachim II',
        'Йешаяґу': 'Jeschajahu', 'Йирмеяґу': 'Jirmejahu', 'Йехезкель': 'Jecheskel', 'Трей-Асар': 'Trej Assar (die Zwölf)', 'Теґилим': 'Tehillim', 'Мишлей': 'Mischle',
        'Иов': 'Ijow', 'Шир ґа-Ширим и Коґелет': 'Schir HaSchirim und Kohelet', 'Рут': 'Rut', 'Эстер': 'Esther', 'Даниэль': 'Daniel', 'Эзра и Нехемья': 'Esra und Nechemja',
        'Эйха и Диврей ґа-ямим': 'Echa und Diwre HaJamim', 'Берейшит': 'Bereschit', 'Ноах': 'Noach', 'Лех леха': 'Lech Lecha', 'Вайера': 'Wajera', 'Хаей Сара': 'Chaje Sara', 'Толдот': 'Toldot', 'Ваеце': 'Wajeze', 'Ваишлах': 'Wajischlach', 'Ваешев': 'Wajeschew', 'Микец': 'Mikez', 'Ваигаш': 'Wajigasch', 'Ваехи': 'Wajechi',
        'Шмот': 'Schemot', 'Ваэра': 'Waera', 'Бо': 'Bo',
    },
    'uk': {
        'Йеґошуа': 'Єгошуа', 'Шофтим': 'Шофтім', 'Шмуэль I': 'Шмуель I', 'Шмуэль II': 'Шмуель II', 'Млахим I': 'Млахім I', 'Млахим II': 'Млахім II',
        'Йешаяґу': 'Єшаягу', 'Йирмеяґу': 'Їрмеягу', 'Йехезкель': 'Єхезкель', 'Трей-Асар': 'Трей-Асар', 'Теґилим': 'Тегілім', 'Мишлей': 'Мішлей',
        'Иов': 'Іов', 'Шир ґа-Ширим и Коґелет': 'Шир га-Ширім і Коелет', 'Рут': 'Рут', 'Эстер': 'Естер', 'Даниэль': 'Даніель', 'Эзра и Нехемья': 'Езра і Нехемья',
        'Эйха и Диврей ґа-ямим': 'Ейха і Діврей га-ямім', 'Берейшит': 'Берешіт', 'Ноах': 'Ноах', 'Лех леха': 'Лех леха', 'Вайера': 'Ваєра', 'Хаей Сара': 'Хаєй Сара', 'Толдот': 'Толдот', 'Ваеце': 'Ваєце', 'Ваишлах': 'Ваїшлах', 'Ваешев': 'Ваєшев', 'Микец': 'Мікец', 'Ваигаш': 'Ваїґаш', 'Ваехи': 'Ваєхі',
        'Шмот': 'Шмот', 'Ваэра': 'Ваера', 'Бо': 'Бо',
    },
    'en': {
        'Йеґошуа': 'Joshua', 'Шофтим': 'Judges', 'Шмуэль I': 'I Samuel', 'Шмуэль II': 'II Samuel', 'Млахим I': 'I Kings', 'Млахим II': 'II Kings',
        'Йешаяґу': 'Isaiah', 'Йирмеяґу': 'Jeremiah', 'Йехезкель': 'Ezekiel', 'Трей-Асар': 'Trei Asar (the Twelve)', 'Теґилим': 'Tehillim', 'Мишлей': 'Mishlei',
        'Иов': 'Job', 'Шир ґа-Ширим и Коґелет': 'Song of Songs and Kohelet', 'Рут': 'Ruth', 'Эстер': 'Esther', 'Даниэль': 'Daniel', 'Эзра и Нехемья': 'Ezra and Nehemiah',
        'Эйха и Диврей ґа-ямим': 'Eichah and Chronicles', 'Берейшит': 'Bereishit', 'Ноах': 'Noach', 'Лех леха': 'Lech Lecha', 'Вайера': 'Vayeira', 'Хаей Сара': 'Chayei Sarah', 'Толдот': 'Toldot', 'Ваеце': 'Vayetzei', 'Ваишлах': 'Vayishlach', 'Ваешев': 'Vayeshev', 'Микец': 'Miketz', 'Ваигаш': 'Vayigash', 'Ваехи': 'Vayechi',
        'Шмот': 'Shemot', 'Ваэра': 'Va’era', 'Бо': 'Bo',
    },
}

for lang, books in BOOKS.items():
    name = {b['slug']: b['name'][lang] for b in NAMES}
    sep = ',' if lang == 'de' else ':'

    def place(r):
        b, c1, v1, c2, v2 = r
        if c1 == c2:
            return f'{name[b]} {c1}{sep}{v1}' + (f'–{v2}' if v2 != v1 else '')
        return f'{name[b]} {c1}{sep}{v1} – {c2}{sep}{v2}'

    index = json.loads((DIR / 'index.json').read_text())
    for b in index['books']:
        b['title'] = books[b['title']]
        for s in b['stories']:
            f = DIR / f"{lang}/{s['n']}.json"
            d = json.loads(f.read_text())
            s['t'] = d['title']
            if b['section'] != 'torah':  # у «Рассказов Торы» — мидраши, их пишет переводчик
                d['src'] = ' · '.join(place(r) for r in s['r'])
            f.write_text(json.dumps(d, ensure_ascii=False, indent=1))
    (DIR / f'{lang}/index.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
