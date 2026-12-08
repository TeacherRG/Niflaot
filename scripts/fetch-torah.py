#!/usr/bin/env python3
"""
Текст Торы для «Чтения Торы» в сидуре (владелец, 07.12.2026: «раздел чтения Торы с автоматической вставкой необходимых отрывков —
Тора на Хануку и т. д.»): пять книг с огласовками и знаками кантилляции — Westminster Leningrad Codex из Open Scriptures Hebrew Bible
(github.com/openscriptures/morphhb, текст — общественное достояние; тот же кодекс, что tanach.us на Sefaria). Читается кери (как
вслух), ктив убран; Имена — в полном написании, как в тексте Танаха на сайте.

    python3 scripts/fetch-torah.py        # → public/reading/torah/text/<Genesis|Exodus|…>.json = {"глава:стих": "текст"}

Разметка — в .cache/oshb/wlc (её же качает `fetch-words.py fetch`); нет файла — скачивается.
"""
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / '.cache' / 'oshb' / 'wlc'
OUT = ROOT / 'public' / 'reading' / 'torah' / 'text'
BOOKS = {'Gen': 'Genesis', 'Exod': 'Exodus', 'Lev': 'Leviticus', 'Num': 'Numbers', 'Deut': 'Deuteronomy'}
RAW = 'https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc'



# большая, маленькая и подвешенная буква (שְׁמַ֖<seg type="x-large">ע</seg>, Дварим 6:4) — внутри слова WLC отдельным тегом:
# разворачиваем, иначе такое слово пропадает (сверка с Sefaria, 08.12.2026: в 6:4 не было שְׁמַע и אֶחָד)
def unseg(x: str) -> str:
    return re.sub(r'<seg type="x-(?:large|small|suspended)">([^<]*)</seg>', r'\1', x)

def verse_text(body: str) -> str:
    # ктив → кери: слово-ктив и за ним <note type="variant">…<rdg type="x-qere">…</rdg></note>
    body = re.sub(r'<w [^>]*type="x-ketiv"[^>]*>[^<]*</w>\s*<note type="variant">.*?<rdg type="x-qere">(.*?)</rdg>\s*</note>',
                  r'\1', body, flags=re.S)
    body = re.sub(r'<note\b.*?</note>', ' ', body, flags=re.S)  # прочие примечания издания
    out = ''
    for m in re.finditer(r'<w\b[^>]*>([^<]*)</w>|<seg type="([^"]+)">([^<]*)</seg>', body):
        if m.group(1) is not None:
            out += ('' if out.endswith('־') or not out else ' ') + m.group(1).replace('/', '')
        elif m.group(2) == 'x-maqqef':
            out += '־'
        elif m.group(2) == 'x-sof-pasuq':
            out += '׃'
        # пасек, פ / ס (открытый и закрытый абзац) — не слова
    return re.sub(r'\s+', ' ', out).strip()


# Десять заповедей: в кодексе — по «нижним» знакам (каждая заповедь — стих), в еврейской нумерации (Корен, Sefaria, Hebcal)
# «לא תרצח · לא תנאף · לא תגנב · לא תענה» — один стих: Шмот 20:13–16 → 20:13 (20 — 23 стиха), Дварим 5:17–20 → 5:17 (5 — 30 стихов)
MERGE = {'Exodus': ('20', 13, 16), 'Deuteronomy': ('5', 17, 20)}


def jewish_numbering(name: str, verses: dict) -> dict:
    if name not in MERGE:
        return verses
    ch, first, last = MERGE[name]
    if f'{ch}:{last + 1}' not in verses:  # уже в еврейской нумерации
        return verses
    out = {}
    shift = last - first
    for k, v in verses.items():
        c, n = k.split(':')
        n = int(n)
        if c != ch or n < first:
            out[k] = v
        elif n <= last:
            key = f'{ch}:{first}'
            out[key] = (out[key].rstrip('׃') + ' ' + v) if key in out else v  # внутри одного стиха — без «׃»
        else:
            out[f'{ch}:{n - shift}'] = v
    return out


# опечатки кодекса — по «Tanach with Ta'amei Hamikra» Sefaria (сверка compare-torah-sefaria.py, владелец, 08.12.2026: «исправь по Sefaria»)
TYPOS = {
    ('Genesis', '2:10'): ('\u05e8\u05bc\u0599', '\u05e8\u0599'),                                # וְנָהָרּ֙ → וְנָהָר֙
    ('Genesis', '34:28'): ('\u05d4\u05bc\u05b6\u0591\u05dd', '\u05d4\u05b6\u0591\u05dd'),        # חֲמֹרֵיהֶּ֑ם → חֲמֹרֵיהֶ֑ם
    ('Exodus', '4:18'): ('\u05dc\u05b2\u05db\u05b8\u05d4', '\u05dc\u05b0\u05db\u05b8\u05d4'),  # אֵ֣לֲכָה → אֵ֣לְכָה
}


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    for osis, name in BOOKS.items():
        src = CACHE / f'{osis}.xml'
        if not src.exists():
            urllib.request.urlretrieve(f'{RAW}/{osis}.xml', src)
        x = unseg(src.read_text(encoding='utf-8'))
        verses = {}
        for m in re.finditer(rf'<verse osisID="{osis}\.(\d+)\.(\d+)">(.*?)</verse>', x, flags=re.S):
            verses[f'{m.group(1)}:{m.group(2)}'] = verse_text(m.group(3))
        verses = jewish_numbering(name, verses)
        for (book, k), (old, new) in TYPOS.items():
            if book == name:
                if old not in verses[k]:
                    raise SystemExit(f'{name} {k}: нет «{old}» — опечатку уже исправили?')
                verses[k] = verses[k].replace(old, new)
        # в кодексе у нескольких стихов нет «׃» (Шмот 2:5, 14:25…) — конец стиха ставим сами
        for k, v in verses.items():
            if not v:
                raise SystemExit(f'{name} {k}: пустой стих')
            if not v.endswith('׃'):
                verses[k] = v + '׃'
        (OUT / f'{name}.json').write_text(json.dumps(verses, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
        print(f'{name}: {len(verses)} стихов')


if __name__ == '__main__':
    main()
