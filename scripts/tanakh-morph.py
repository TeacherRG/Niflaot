#!/usr/bin/env python3
"""
Грамматический разбор отрывка дня Пророков и Писаний (владелец, 01.12.2026: «в Невиим вкладку грамматического разбора: слово, перевод
слова, разбор глагола и так далее»): по каждому слову нашего текста — разбор Open Scriptures (.cache/oshb: `fetch-words.py fetch`):
часть речи, биньян, время, лицо, род, число, состояние, приставки и окончания. Слова сопоставляются по буквам, как в `fetch-words.py`
(`cmd_parse`): кетив и кери — оба, по порядку текста.

Пишет public/tanakh/morph/<дата>.json = {neviim: {«книга глава:стих»: ["<морфология>|<буквы по частям>" | 0, …]}, ketuvim: …};
морфология — как в OSHB (`HC/Vqw3ms`, первая буква — язык: H иврит, A арамейский), буквы по частям — слово без огласовок, части через «/»
(«ו/יאמר»). Читает src/core/morph.ts. Запуск: python3 scripts/tanakh-morph.py (без сети).
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OSHB = ROOT / '.cache' / 'oshb' / 'wlc'
DAYS = ROOT / 'public' / 'tanakh'
OUT = DAYS / 'morph'
BOOKS = {
    'Josh': 'joshua', 'Judg': 'judges', '1Sam': 'i-samuel', '2Sam': 'ii-samuel', '1Kgs': 'i-kings', '2Kgs': 'ii-kings',
    'Isa': 'isaiah', 'Jer': 'jeremiah', 'Ezek': 'ezekiel', 'Hos': 'hosea', 'Joel': 'joel', 'Amos': 'amos',
    'Obad': 'obadiah', 'Jonah': 'jonah', 'Mic': 'micah', 'Nah': 'nahum', 'Hab': 'habakkuk', 'Zeph': 'zephaniah',
    'Hag': 'haggai', 'Zech': 'zechariah', 'Mal': 'malachi', 'Ps': 'psalms', 'Prov': 'proverbs', 'Job': 'job',
    'Song': 'song-of-songs', 'Ruth': 'ruth', 'Lam': 'lamentations', 'Eccl': 'ecclesiastes', 'Esth': 'esther',
    'Dan': 'daniel', 'Ezra': 'ezra', 'Neh': 'nehemiah', '1Chr': 'i-chronicles', '2Chr': 'ii-chronicles',
}
FINAL = str.maketrans('ךםןףץ', 'כמנפצ')
NORM = str.maketrans('ק', 'ה')  # как в fetch-words.py: Имя в тексте и в OSHB пишется по-разному
MARKS = re.compile(r'[֑-ׇ]')



# большая, маленькая и подвешенная буква (שְׁמַ֖<seg type="x-large">ע</seg>, Дварим 6:4) — внутри слова WLC отдельным тегом:
# разворачиваем, иначе такое слово пропадает (сверка с Sefaria, 08.12.2026: в 6:4 не было שְׁמַע и אֶחָד)
def unseg(x: str) -> str:
    return re.sub(r'<seg type="x-(?:large|small|suspended)">([^<]*)</seg>', r'\1', x)

def letters(he: str) -> str:
    return re.sub(r'[^א-ת]', '', he).translate(FINAL)


def verses():
    out = {}
    W = re.compile(r'<verse osisID="([^"]+)">|</verse>|<w( type="x-ketiv")?[^>]*? lemma="([^"]*)"[^>]*?morph="([^"]*)"[^>]*>([^<]*)</w>')
    for b, slug in BOOKS.items():
        ref, ws = None, []
        for m in W.finditer(unseg((OSHB / f'{b}.xml').read_text(encoding='utf-8'))):
            if m[1]:
                _, c, v = m[1].split('.')
                ref, ws = f'{slug} {c}:{v}', []
                continue
            if m[0] == '</verse>':
                out[ref] = ws
                continue
            seg = '/'.join(re.sub(r'[^א-ת]', '', p) for p in m[5].split('/'))
            ws.append((letters(MARKS.sub('', m[5])).translate(NORM), f'{m[4]}|{seg}'))
    return out


def main() -> None:
    pv = verses()
    OUT.mkdir(parents=True, exist_ok=True)
    tot = hit = 0
    for f in sorted(DAYS.glob('????-??-??.json')):
        day = json.loads(f.read_text(encoding='utf-8'))
        res = {}
        for s in ('neviim', 'ketuvim'):
            vs = {}
            for v in day.get(s, {}).get('verses', []):
                key = f"{v['b']} {v['c']}:{v['v']}"
                ws = pv.get(key, [])
                row, i = [], 0
                for p in [p for p in re.split(r'[ ־]+', v['he'].replace('׃', '').strip()) if p]:
                    L = letters(p).translate(NORM)
                    code = 0
                    if L:
                        tot += 1
                        for j in range(i, min(i + 4, len(ws))):
                            if ws[j][0] == L:
                                code, i = ws[j][1], j + 1
                                hit += 1
                                break
                    row.append(code)
                vs[key] = row
            res[s] = vs
        (OUT / f.name).write_text(json.dumps(res, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f'morph: {hit} of {tot} words ({hit / max(tot, 1) * 100:.1f}%) → {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
