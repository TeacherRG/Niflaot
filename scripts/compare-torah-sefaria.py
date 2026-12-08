#!/usr/bin/env python3
"""
Сверка текста Торы проекта (public/reading/torah/text, Ленинградский кодекс из Open Scriptures) с текстом Sefaria
(владелец, 08.12.2026: «сверь через Actions с текстом Sefaria»). Только читает: ничего в проекте не меняет.

    python3 scripts/compare-torah-sefaria.py [<папка для отчёта>]

Издания Sefaria (открытая выгрузка storage.googleapis.com/sefaria-export): «Tanach with Ta'amei Hamikra» (tanach.us — тот же
кодекс) и, для справки, «Miqra according to the Masorah» (другое издание — по Алеппскому кодексу). Из облачной среды Claude
выгрузка закрыта — запускать в GitHub Actions.

Стих сравнивается так: кери вместо ктива (как у нас), без пометок {פ} {ס}; знаки — в каноническом порядке (NFD). Разница
делится на виды: буквы, огласовки, знаки кантилляции, только макаф / пасек / соф пасук.
"""
import json
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OURS = ROOT / 'public' / 'reading' / 'torah' / 'text'
BOOKS = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']
BASE = 'https://storage.googleapis.com/sefaria-export/json/Tanakh/Torah/'
VERSIONS = ["Tanach with Ta'amei Hamikra", 'Miqra according to the Masorah']

TEAMIM = re.compile('[֑-ֽ֯׀׃]')   # кантилляция, метег, пасек, соф пасук
NIKUD = re.compile('[ְ-ּֿׁׂׄ-ׇ]')
PUNCT = re.compile('[־׀׃׀|]')


def fetch(url: str):
    with urllib.request.urlopen(url, timeout=120) as r:
        return json.load(r)


def listing(prefix: str) -> list[str]:
    q = urllib.parse.urlencode({'prefix': 'json/' + prefix})
    try:
        d = fetch('https://storage.googleapis.com/storage/v1/b/sefaria-export/o?' + q)
        return [i['name'] for i in d.get('items', [])]
    except Exception as e:  # noqa: BLE001
        return [f'(список не получен: {e})']


def strip_html(s: str) -> str:
    s = re.sub(r'<sup[^>]*>.*?</sup>', '', s, flags=re.S)
    s = re.sub(r'<i class="footnote">.*?</i>', '', s, flags=re.S)
    s = re.sub(r'<[^>]+>', '', s)
    s = s.replace('&nbsp;', ' ').replace('&thinsp;', '')
    return s


def qere(v: str) -> str:
    """Как fetch-reading.py: «ואת [וְאַתָּ֥ה]» → «וְאַתָּ֥ה». У MAM кери — «(ктив) [кери]»."""
    v = v.replace('(׆)', ' ')
    v = re.sub(r'\(\s*[^)\]]*\)\s*(?=\[)', '', v)                       # MAM: (ктив) [кери]
    v = re.sub(r'(?:(?<=\s)|^)[א-ת־]+\s*(?=\[)', '', v)           # ктив без огласовок
    v = v.replace('[', '').replace(']', '')
    return v


def norm(v: str) -> str:
    v = strip_html(v)
    v = qere(v)
    v = re.sub(r'[{(][פס][})]', ' ', v)                   # пометки абзаца {פ} / (פ)
    v = re.sub(r'\s*[׀|]\s*', ' ', v)                       # пасек: у нас его нет — не слово
    v = v.replace('\u05A8', '\u0599')                       # קַדְמָא = первый פַּשְׁטָא (один вид)
    v = re.sub(r'(?:(?<=\s)|^)[פס](?=\s|$)', ' ', v)   # пометка абзаца — голая буква
    v = v.replace('‍', '').replace('͏', '')
    v = unicodedata.normalize('NFD', v)
    v = re.sub(r'\s*־\s*', '־', v)
    return re.sub(r'\s+', ' ', v).strip()


def kind(a: str, b: str) -> str:
    if a == b:
        return 'same'
    la, lb = (re.sub('[^א-ת ]', ' ', unicodedata.normalize('NFD', x)) for x in (a, b))
    if la.split() != lb.split():
        # макаф вместо пробела / слитно — тоже здесь: сравним без пробелов
        if la.replace(' ', '') == lb.replace(' ', ''):
            return 'spacing'
        return 'letters'
    na, nb = (TEAMIM.sub('', PUNCT.sub(' ', x)) for x in (a, b))
    if re.sub(r'\s+', ' ', na).strip() != re.sub(r'\s+', ' ', nb).strip():
        return 'nikud'
    ta, tb = (PUNCT.sub(' ', x) for x in (a, b))
    if re.sub(r'\s+', ' ', ta).strip() != re.sub(r'\s+', ' ', tb).strip():
        return 'teamim'
    return 'punct'


def word_diff(a: str, b: str) -> str:
    wa, wb = a.replace('־', ' ').split(), b.replace('־', ' ').split()
    out = []
    for i in range(max(len(wa), len(wb))):
        x = wa[i] if i < len(wa) else '—'
        y = wb[i] if i < len(wb) else '—'
        if x != y:
            out.append(f'{x} ≠ {y}')
        if len(out) >= 3:
            break
    return '; '.join(out)


def main() -> None:
    out_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / '.cache' / 'torah-compare'
    out_dir.mkdir(parents=True, exist_ok=True)
    print('Издания Торы в выгрузке Sefaria (Genesis):')
    for n in listing('Tanakh/Torah/Genesis/Hebrew/'):
        print('  ', n)
    report = []
    for ver in VERSIONS:
        totals: Counter = Counter()
        lines = [f'# {ver}']
        for book in BOOKS:
            ours = json.loads((OURS / f'{book}.json').read_text())
            url = BASE + urllib.parse.quote(f'{book}/Hebrew/{ver}.json')
            try:
                d = fetch(url)
            except Exception as e:  # noqa: BLE001
                lines.append(f'{book}: не скачалось — {e}')
                totals['missing_book'] += 1
                continue
            text = d['text']
            theirs = {f'{c + 1}:{v + 1}': s for c, ch in enumerate(text) for v, s in enumerate(ch) if isinstance(s, str) and s.strip()}
            only_ours = sorted(set(ours) - set(theirs), key=lambda k: tuple(map(int, k.split(':'))))
            only_theirs = sorted(set(theirs) - set(ours), key=lambda k: tuple(map(int, k.split(':'))))
            c: Counter = Counter()
            ex: dict[str, list[str]] = {}
            for k in ours:
                if k not in theirs:
                    continue
                a, b = norm(ours[k]), norm(theirs[k])
                t = kind(a, b)
                c[t] += 1
                if t != 'same':
                    ex.setdefault(t, []).append(f'{book} {k}: {word_diff(a, b)}')
            totals.update(c)
            totals['only_ours'] += len(only_ours)
            totals['only_theirs'] += len(only_theirs)
            lines.append(f'\n## {book}: у нас {len(ours)} стихов, у Sefaria {len(theirs)}; ' + ', '.join(f'{k} {v}' for k, v in c.most_common()))
            if only_ours:
                lines.append(f'  только у нас: {", ".join(only_ours[:30])}')
            if only_theirs:
                lines.append(f'  только у Sefaria: {", ".join(only_theirs[:30])}')
            for t in ('letters', 'spacing', 'nikud', 'teamim', 'punct'):
                for e in ex.get(t, []):
                    lines.append(f'  [{t}] {e}')
        lines.insert(1, 'ИТОГО: ' + ', '.join(f'{k} {v}' for k, v in totals.most_common()))
        report.append('\n'.join(lines))
        print('\n'.join(lines[:2]))
    full = '\n\n'.join(report)
    (out_dir / 'report.txt').write_text(full)
    # в лог — всё, кроме длинных списков знаков: буквы и пробелы полностью, остальное — по 40 строк
    for block in report:
        seen: Counter = Counter()
        for ln in block.split('\n'):
            m = re.match(r'  \[(\w+)\]', ln)
            if m:
                seen[m.group(1)] += 1
                if m.group(1) not in ('letters', 'spacing') and seen[m.group(1)] > 40:
                    continue
            print(ln)


if __name__ == '__main__':
    main()
