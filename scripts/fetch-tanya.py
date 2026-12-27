#!/usr/bin/env python3
"""
«Тания — урок в день» (the daily Tanya of Chitas, from 19 Kislev): the Hebrew text of each day's portion and the slides.

    python3 scripts/fetch-tanya.py text                  # all the portions → public/tanya/text/<id>.json + public/tanya/index.json
    python3 scripts/fetch-tanya.py slides <id> <file.pdf> # the presentation → rambam-slides/tanya-<id>/NN.webp (→ R2)
                                                          #   + public/tanya/slides/<id>/slides.json (write hl, title, text by hand)

The text — Tanya, Kehot Publication Society (Hebrew with vowels, © Kehot, CC BY-NC), from the open Sefaria export
(storage.googleapis.com/sefaria-export). The division into days is the edition's own: the marks «[מ: כ כסלו]» (a leap year)
and «[פ: כ כסלו]» (a regular year) before the first words of each day. A day's portion = from its mark to the next mark of
the same kind. index.json: {"m": {"<month>-<day>": id}, "p": {...}} — month = the number of @hebcal/core (Nisan 1 … Adar I 12,
Adar II 13; Adar of a regular year — 12). The id of a portion — where it starts («la-approbation-3», «la-12-4», «ih-5-1»):
the same in both years if it is the same portion (else the regular year's gets «-p»), so the slides made for it fit both.
"""
import json, re, subprocess, sys, tempfile, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / '.cache' / 'tanya-kehot.json'
URL = 'https://storage.googleapis.com/sefaria-export/json/Chasidut/Chabad/Tanya/Hebrew/Kehot%20Publication%20Society.json'
TEXT = ROOT / 'public' / 'tanya' / 'text'
SLIDES = ROOT / 'public' / 'tanya' / 'slides'
IMAGES = ROOT / 'rambam-slides'

MONTHS = {'ניסן': 1, 'אייר': 2, 'סיון': 3, 'תמוז': 4, 'אב': 5, 'מנחם אב': 5, 'אלול': 6, 'תשרי': 7, 'חשון': 8, 'כסלו': 9,
          'טבת': 10, 'שבט': 11, 'אדר': 12, "אדר-א'": 12, "אדר-ב'": 13}
LET = {'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ל': 30}

def num(s):
    return sum(LET[c] for c in s if c in LET)

def he_num(n):
    if n == 15: return 'טו'
    if n == 16: return 'טז'
    ones, tens, hund = 'אבגדהוזחט', 'יכלמנסעפצ', 'קרשת'
    out = ''
    while n >= 400: out += 'ת'; n -= 400
    if n >= 100: out += hund[n // 100 - 1]; n %= 100
    if n in (15, 16): return out + ('טו' if n == 15 else 'טז')
    if n >= 10: out += tens[n // 10 - 1]; n %= 10
    if n: out += ones[n - 1]
    return out

def load():
    if not CACHE.exists():
        CACHE.parent.mkdir(exist_ok=True)
        with urllib.request.urlopen(URL, timeout=120) as r:
            CACHE.write_bytes(r.read())
    return json.loads(CACHE.read_text())

MARK = re.compile(r'<i data-overlay="Vilna Pages" data-value="\[([מפ]): ([^\]]+)\]"></i>')

def clean(html):
    """only <b> stays; the rest of the markup — out"""
    s = re.sub(r'<br\s*/?>', ' ', html)
    s = re.sub(r'<(strong|big)>', '<b>', s)
    s = re.sub(r'</(strong|big)>', '</b>', s)
    s = re.sub(r'<sup[^>]*>.*?</sup>', '', s)
    s = re.sub(r'<i class="footnote">.*?</i>', '', s)
    s = re.sub(r'<(?!/?b>)[^>]+>', '', s)
    s = re.sub(r'<b>\s*</b>', '', s)
    s = re.sub(r'</b>\s*<b>', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def flat(d):
    """the book in order: (slug, heading of the place, paragraph html)"""
    t = d['text']
    out = []
    p1 = t['Part I; Likkutei Amarim']
    for j, x in enumerate(p1['Title Page']):
        out.append(('la-title', 'לקוטי אמרים · שער', x, j))
    for i, ap in enumerate(p1['Approbation']):
        for j, x in enumerate(ap):
            out.append((f'la-approbation-{i + 1}', 'הסכמות', x, j))
    for j, x in enumerate(p1["Compiler's Foreword"]):
        out.append(('la-foreword', 'הקדמת המלקט', x, j))
    for c, ch in enumerate(p1['']):
        for j, x in enumerate(ch):
            out.append((f'la-{c + 1}', f'לקוטי אמרים · פרק {he_num(c + 1)}', x, j))
    p2 = t['Part II; Shaar HaYichud VehaEmunah']
    for j, x in enumerate(p2['Chinukh Katan']):
        out.append(('sy-chinuch', 'שער היחוד והאמונה · חינוך קטן', x, j))
    for c, ch in enumerate(p2['']):
        for j, x in enumerate(ch):
            out.append((f'sy-{c + 1}', f'שער היחוד והאמונה · פרק {he_num(c + 1)}', x, j))
    for key, slug, name, word in (('Part III; Iggeret HaTeshuvah', 'it', 'אגרת התשובה', 'פרק'),
                                  ('Part IV; Iggeret HaKodesh', 'ih', 'אגרת הקודש', 'סימן'),
                                  ('Part V; Kuntres Acharon', 'ka', 'קונטרס אחרון', 'פרק')):
        for c, ch in enumerate(t[key]):
            for j, x in enumerate(ch):
                out.append((f'{slug}-{c + 1}', f'{name} · {word} {he_num(c + 1)}', x, j))
    return out

def cmd_text():
    d = load()
    # pieces: split each paragraph at its marks
    pieces = []  # (slug, heading, html, para index, [marks before it])
    for slug, head, html, j in flat(d):
        parts = MARK.split(html)
        # parts: text, kind, date, text, kind, date, text...
        marks, buf = [], parts[0]
        if buf.strip():
            pieces.append([slug, head, buf, j, []])
        for k in range(1, len(parts), 3):
            marks = [(parts[k], parts[k + 1])]
            txt = parts[k + 2]
            if pieces and not pieces[-1][2].strip() and pieces[-1][0] == slug:
                pieces[-1][4] += marks
                pieces[-1][2] += txt
            else:
                pieces.append([slug, head, txt, j, marks])
        if len(parts) > 1 and not parts[-1].strip():
            pass
    pieces = [p for p in pieces if clean(p[2]) or p[4]]
    index = {'m': {}, 'p': {}}
    files = {}
    for kind in ('m', 'p'):
        heb = 'מ' if kind == 'm' else 'פ'
        starts = [(i, date) for i, p in enumerate(pieces) for (k, date) in p[4] if k == heb]
        for n, (i, date) in enumerate(starts):
            end = starts[n + 1][0] if n + 1 < len(starts) else len(pieces)
            if end <= i:
                continue
            day, month = date.split(' ', 1)
            key = f'{MONTHS[month]}-{num(day)}'
            chunk = pieces[i:end]
            first = chunk[0]
            pid = f'{first[0]}-{first[3] + 1}' if not first[0].endswith('title') else first[0]
            sections, head, pend = [], None, []
            for slug, h, html, j, _ in chunk:
                c = clean(html)
                if not c:
                    continue
                if h != head:
                    head = h
                    pend.append(h)
                if re.fullmatch(r'<b>[^<]{1,200}</b>[.:]?', c):
                    pend.append(re.sub(r'</?b>', '', c).strip(' .:'))
                    continue
                sec = {'n': len(sections) + 1, 'letter': he_num(len(sections) + 1), 'paras': [c], 'head': h}
                if pend:
                    sec['title'] = ' · '.join(pend)
                    pend = []
                sections.append(sec)
            body = {'sections': sections}
            if pid in files and files[pid] != body:
                pid += '-p'
            files[pid] = body
            index[kind][key] = pid
    TEXT.mkdir(parents=True, exist_ok=True)
    for old in TEXT.glob('*.json'):
        old.unlink()
    for pid, body in files.items():
        secs = [{k: v for k, v in s.items() if k != 'head'} for s in body['sections']]
        where = body['sections'][0]['head'] if body['sections'] else ''
        (TEXT / f'{pid}.json').write_text(json.dumps({'id': pid, 'where': where, 'sections': secs}, ensure_ascii=False) + '\n')
    (ROOT / 'public' / 'tanya' / 'index.json').write_text(json.dumps({
        'src': 'תניא — הוצאת קה״ת (Kehot Publication Society), CC BY-NC, via Sefaria',
        'm': index['m'], 'p': index['p']}, ensure_ascii=False, indent=0) + '\n')
    size = sum(f.stat().st_size for f in TEXT.glob('*.json'))
    print(len(files), 'portions,', len(index['m']), 'leap days,', len(index['p']), 'regular days,', size // 1024, 'KB')

def cmd_slides():
    pid, pdf = sys.argv[2], Path(sys.argv[3])
    out = SLIDES / pid
    out.mkdir(parents=True, exist_ok=True)
    imgs = IMAGES / f'tanya-{pid}'
    imgs.mkdir(parents=True, exist_ok=True)
    from PIL import Image
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['pdfimages', '-png', str(pdf), f'{tmp}/s'], check=True)
        pages = sorted(p for p in Path(tmp).glob('s-*.png') if Image.open(p).mode != 'L')
        old = json.loads((out / 'slides.json').read_text()) if (out / 'slides.json').exists() else {'slides': []}
        slides = []
        for i, p in enumerate(pages):
            img = Image.open(p).convert('RGB')
            if img.width > 1600:
                img = img.resize((1600, round(img.height * 1600 / img.width)))
            name = f'{i + 1:02d}.webp'
            img.save(imgs / name, 'WEBP', quality=80, method=6)
            prev = old['slides'][i] if i < len(old['slides']) else {}
            slides.append({'img': name, 'w': img.width, 'h': img.height, 'hl': prev.get('hl'), 'title': prev.get('title', ''), 'text': prev.get('text', '')})
    (out / 'slides.json').write_text(json.dumps({'slides': slides}, ensure_ascii=False, indent=1) + '\n')
    print(pid, len(slides), 'slides — write «hl», «title», «text» of each in', out / 'slides.json')
    print(f'then the book pages (A4 upright): npx tsx scripts/rambam-make-slides.ts tanya-{pid}')

if __name__ == '__main__':
    {'text': cmd_text, 'slides': cmd_slides}[sys.argv[1]]()
