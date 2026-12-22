#!/usr/bin/env python3
"""
Стихи Танаха в первоисточниках уроков — с огласовками (владелец, 22.12.2026: «все стихи Торы должны быть огласованы»;
08.12.2026: «везде Тора с огласовками»).

`src/sources/sefaria.json`: у источника вида «Тора / Пророки / Писания» строка `he` — один стих. Стих без огласовок
(«Tanach with Text Only») заменяется тем же стихом с огласовками, без знаков кантилляции: Westminster Leningrad Codex из
Open Scriptures Hebrew Bible (тот же кодекс, что tanach.us на Sefaria; знак в знак совпадает с «Tanach with Nikkud» —
сверено на всех `torah-*`). Тора — из `public/reading/torah/text/` (еврейская нумерация, `fetch-torah.py`), остальные
книги — из `.cache/oshb/wlc` (нет файла — скачивается, как в `fetch-torah.py`).

Ничего, кроме огласовок, не меняется — каждое слово сверяется по буквам со строкой, что была:
  - Имена — как в уроках: где было ה׳ — ה׳ (приставка со своей огласовкой: לַה׳), אלקים → אֱלֹקִים, אד-ני → אֲדֹ-נָי,
    צב-אות → צְבָ-אוֹת; «אלהי זהב» и другие слова, оставленные как есть, — как есть;
  - ктив и кери — как в «Tanach with Nikkud»: ктив без огласовок, за ним кери в скобках — שילה [שִׁילוֹ];
  - `torah-*` («Бааль ґа-Турим по дням») уже с огласовками и с Именами как на Sefaria — не трогаются.
Строка, которая не сошлась по буквам, не пишется, скрипт называет её и выходит с ошибкой.

    python3 scripts/vocalize-sources.py          # огласовать всё, что без огласовок
    python3 scripts/vocalize-sources.py --check  # ничего не писать: остались ли стихи без огласовок

Новые источники `fetch-sources.py` сам берёт из «Tanach with Nikkud»; этот скрипт — для того, что пришло без огласовок.
Правило сторожит `check-lessons.ts` (часть `npm run check`).
"""
import importlib.util
import json
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src' / 'sources' / 'sefaria.json'
TORAH_TEXT = ROOT / 'public' / 'reading' / 'torah' / 'text'
CACHE = ROOT / '.cache' / 'oshb' / 'wlc'
RAW = 'https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc'
TANAKH = ('Torah', 'Prophets', 'Writings')
TORAH = ('Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy')
# книга, как её называет Sefaria → файл Open Scriptures
OSIS = {
    'Joshua': 'Josh', 'Judges': 'Judg', 'I Samuel': '1Sam', 'II Samuel': '2Sam', 'I Kings': '1Kgs', 'II Kings': '2Kgs',
    'Isaiah': 'Isa', 'Jeremiah': 'Jer', 'Ezekiel': 'Ezek', 'Hosea': 'Hos', 'Joel': 'Joel', 'Amos': 'Amos', 'Obadiah': 'Obad',
    'Jonah': 'Jonah', 'Micah': 'Mic', 'Nahum': 'Nah', 'Habakkuk': 'Hab', 'Zephaniah': 'Zeph', 'Haggai': 'Hag', 'Zechariah': 'Zech',
    'Malachi': 'Mal', 'Psalms': 'Ps', 'Proverbs': 'Prov', 'Job': 'Job', 'Song of Songs': 'Song', 'Ruth': 'Ruth',
    'Lamentations': 'Lam', 'Ecclesiastes': 'Eccl', 'Esther': 'Esth', 'Daniel': 'Dan', 'Ezra': 'Ezra', 'Nehemiah': 'Neh',
    'I Chronicles': '1Chr', 'II Chronicles': '2Chr',
}
# так источник подписан на сайте («Оригинал: …») — как у `torah-*`, чей текст тот же
NIKKUD = {'title': 'Tanach with Nikkud', 'license': 'Public Domain', 'source': 'http://www.tanach.us/Tanach.xml'}

MARK = '\u0591-\u05C7'
VOWEL = re.compile('[\u05B0-\u05BC\u05C1\u05C2\u05C7]')
# знаки кантилляции, метег и особые точки над буквами — как `stripTaamim` в src/core/factNikud.ts
strip_taamim = lambda s: re.sub('[\u0591-\u05AF\u05BD\u05C4\u05C5]', '', s)
letters = lambda s: re.sub('[^א-ת]', '', s)

_spec = importlib.util.spec_from_file_location('fetch_torah', Path(__file__).with_name('fetch-torah.py'))
_ft = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_ft)

_books = {}


def book(name: str) -> dict:
    """{'глава:стих': стих с огласовками и знаками кантилляции, кери}"""
    if name not in _books:
        if name in TORAH:
            _books[name] = json.loads((TORAH_TEXT / f'{name}.json').read_text(encoding='utf-8'))
        else:
            osis = OSIS[name]
            src = CACHE / f'{osis}.xml'
            if not src.exists():
                CACHE.mkdir(parents=True, exist_ok=True)
                urllib.request.urlretrieve(f'{RAW}/{osis}.xml', src)
            x = _ft.unseg(src.read_text(encoding='utf-8'))
            _books[name] = {
                f'{m.group(1)}:{m.group(2)}': _ft.verse_text(m.group(3))
                for m in re.finditer(rf'<verse osisID="{osis}\.(\d+)\.(\d+)">(.*?)</verse>', x, flags=re.S)
            }
    return _books[name]


def after(word: str, k: int) -> int:
    """место в слове сразу за его k-й буквой (с 1) и её знаками"""
    seen = 0
    for i, ch in enumerate(word):
        if 'א' <= ch <= 'ת':
            seen += 1
            if seen == k + 1:
                return i
    return len(word)


def as_before(old: str, new: str) -> str | None:
    """Слово с огласовками `new` — с Именем так, как оно написано в слове урока `old`; None — слова разные."""
    if letters(new) == letters(old) and 'ה׳' not in old and '-' not in old:
        return new
    if 'ה׳' in old:  # ה׳, לה׳, וה׳ — Имя с приставкой: приставка остаётся со своей огласовкой
        pre = old[: old.index('ה׳')]
        if letters(new) != pre + 'יהוה':
            return None
        return new[: after(new, len(pre))] + 'ה׳'
    if 'אלק' in old:  # אלקים и его формы: ק на месте ה, знаки буквы остаются
        if letters(new) != old.replace('אלק', 'אלה'):
            return None
        k = old.index('אלק') + 3
        cut = after(new, k - 1)
        return new[:cut] + 'ק' + new[cut + 1:]
    if '-' in old:  # Имя через дефис (אד-ני, צב-אות): дефис на том же месте
        if letters(new) != old.replace('-', ''):
            return None
        cut = after(new, old.index('-'))
        return new[:cut] + '-' + new[cut:]
    return None


def vocalize(old: str, verse: str) -> str | None:
    """Строка урока `old` (без огласовок) → тот же стих с огласовками; None — не сошлось по буквам."""
    old = re.sub(r'\[\s*([^\]]*?)\s*\]', r'[\1]', old.replace('\u200d', ''))
    old_words = [w for w in re.split(r'[\s־]+', old) if w]
    sof = verse.endswith('׃')
    parts = re.split(r'([ ־])', strip_taamim(verse).rstrip('׃'))
    new_words, seps = parts[0::2], parts[1::2] + ['']
    out, j, ktiv = '', 0, None
    for i, o in enumerate(old_words):
        nxt = old_words[i + 1] if i + 1 < len(old_words) else ''
        if nxt.startswith('[') and nxt.endswith(']') and not o.startswith('['):
            ktiv = o  # как написано: без огласовок, читается слово в скобках за ним
            continue
        if j >= len(new_words):
            return None
        if o.startswith('[') and o.endswith(']'):
            if ktiv is None or letters(new_words[j]) != letters(o):
                return None
            word, ktiv = f'{ktiv} [{new_words[j]}]', None
        else:
            word = as_before(o, new_words[j])
            if word is None:
                return None
        out += word + seps[j]
        j += 1
    if j != len(new_words) or ktiv is not None:
        return None
    return out + ('׃' if sof else '')


def voweled(line: str) -> bool:
    """у каждого слова строки есть огласовка (кроме Имени ה׳ и ктива — слова перед скобкой)"""
    words = re.sub(r'<[^>]+>', ' ', line).split()
    for i, w in enumerate(words):
        if not re.search('[א-ת]', w) or 'ה׳' in w:
            continue
        if i + 1 < len(words) and words[i + 1].startswith('['):
            continue
        if not VOWEL.search(w):
            return False
    return True


def main() -> None:
    check = '--check' in sys.argv[1:]
    data = json.loads(OUT.read_text(encoding='utf-8'))
    done, bad = 0, []
    for sid, s in data.items():
        if s['kind']['en'] not in TANAKH or all(voweled(h) for h in s['he']):
            continue
        if check:
            bad.append(f'{sid} ({s["ref"]}): без огласовок')
            continue
        m = re.fullmatch(r'(.+?) (\d+):(\d+)(?:-(\d+))?', s['ref'])
        if not m or len(s['he']) != int(m.group(4) or m.group(3)) - int(m.group(3)) + 1:
            bad.append(f'{sid}: {s["ref"]} — строк {len(s["he"])}, не по одной на стих')
            continue
        name, ch, first = m.group(1), m.group(2), int(m.group(3))
        lines = []
        for i, old in enumerate(s['he']):
            verse = book(name).get(f'{ch}:{first + i}')
            new = vocalize(old, verse) if verse else None
            if new is None:
                bad.append(f'{sid}: {name} {ch}:{first + i} не сошёлся по буквам\n    было:   {old}\n    кодекс: {strip_taamim(verse or "—")}')
                break
            lines.append(new)
        else:
            s['he'] = lines
            s['versions']['he'] = dict(NIKKUD)
            done += 1
    if bad:
        print('\n'.join(bad))
    if check:
        print('стихи Танаха в первоисточниках: ' + (f'{len(bad)} без огласовок' if bad else 'все с огласовками'))
    else:
        OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print(f'огласовано источников: {done}')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
