#!/usr/bin/env python3
"""
«Маамар — глава в день»: «Бати ле-гани» 5727 (src/maamarim, src/core/maamar.ts) — the Hebrew text of each day and the slides.

    python3 scripts/fetch-maamar.py text <booklet.pdf>        # public/maamarim/bati-5727/text/02…13.json
    python3 scripts/fetch-maamar.py slides <day> <deck.pdf>   # the owner's deck (Gemini Notebook) → rambam-slides/maamar-bati-5727-<NN>/NN.webp (→ R2)
                                                              #   + public/maamarim/bati-5727/slides/<NN>/slides.json (write hl, title, text by hand)

The text comes from the booklet the owner sent (24.12.2026): «באתי לגני תשכ"ז — עם ביאור משולב» (R. Shmuel Pevzner, 10 Tevet 5787).
Only the original texts are taken — chapter 17 of «Бати ле-гани» 5710 of the Rebbe Rayatz (pages 9–17, the type «VTvilnacopy» 16 pt)
and the maamar of the Rebbe, 11 Shevat 5727 (pages 19–83, the framed text at the top of each page, the type «VTFrankyz» 14 pt).
The booklet's own commentary, summary and headings are NOT taken (they are its author's); nor are the footnotes.
Day 1 (the introduction) is the project's own text — public/maamarim/bati-5727/text/01.json, written by hand.

The PDF keeps the glyphs in visual order, so the text is rebuilt from the positions: the letters of a line from right to left,
a space where there is a gap between two glyphs (the PDF's own spaces are misplaced where the booklet opened abbreviations),
brackets mirrored back. Needs PyMuPDF (pip install pymupdf) — not a dependency of the site.

A day = a se'if of the maamar; it is cut into numbered parts (א, ב, ג…) at the places listed in UNITS — each line is the first
words of a part. The slides point to these parts (`hl`).
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAAMAR = 'bati-5727'
TEXT = ROOT / 'public' / 'maamarim' / MAAMAR / 'text'
SLIDES = ROOT / 'public' / 'maamarim' / MAAMAR / 'slides'
IMAGES = ROOT / 'rambam-slides'

SWAP = str.maketrans('()[]', ')(][')
LETTERS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'יא', 'יב', 'יג', 'יד', 'טו', 'טז']

# the first words of each part of a day (the first part starts the se'if)
UNITS = {
    2: ['והנה איתא בפדר"א', 'וידוע דבשמו הרי יש', "וב' בחינות אלו הם גילוי", 'אבל הוא קאי על עצם האור', 'והנה המשכת והתגלות אוצר העליון', 'דהנה כתיב כי גאה גאה'],
    3: ['ולכן תיכף לאחרי מתן תורה', 'והנה דייקו רז"ל', 'וזהו צדיקים יירשו ארץ', 'והנה העבודה דועמך כולם צדיקים', 'ועל דרך זה הוא גם בבנין המשכן',
        'וזהו גם כן מה שעצי המשכן', 'ועל דרך זה הוא בעבודה רוחנית'],
    4: ["וג' ענינים אלו צריכים להיות", 'וממשיך בהמאמר, דנצחון המלחמה', 'והנה כאשר המלחמה הוא רק לשלול', 'אמנם כאשר המלחמה היא כדי לנצח', 'והדוגמא מזה יובן במלכותא דרקיע'],
    5: ['ומקדים את מאמר התקוני זהר', 'ומסביר בהמאמר את גודל העילוי', 'ומבאר בזה, דבכללות ההפרש', 'ואחר כך מוסיף בהמאמר אופן נעלה'],
    6: ['והנה פירוש זה מיוסד על', 'וביאור הענין הוא, דהנה א"ק', 'ובזה יובן מה שפירש בעבודת הקודש', 'והטעם שאצילות דכללות', 'ובזה גם ראשית גילוי הקו'],
    7: ['והטעם שבחרו בלשון אור ושם', 'וכמו כן הוא בענין השם', 'ואחר כך מוסיף עוד ענין בזה', 'וזהו מה שאומר בהמאמר דבעל ההילולא'],
    8: ['ויובן זה ביתר ביאור', 'והנה מה שעלה ברצונו', 'כי אחד מורה על התאחדות', 'ולמטה מזה הוא ענין הרצון דאנא אמלוך', "וזהו גם כן ג' המדרגות",
        'והנה על כל בחינות אלו אומר', 'ועל זה אומר בהמאמר: ומדריגה זו'],
    9: ['והנה איתא בגמרא דאוצרו', 'ומבאר בזה כ"ק אדמו"ר הצמח צדק', 'וזהו גם כן מה שאומר בענין אוצר העליון', 'וביאור הענין יובן מתורת הבעש"ט',
        'וכמו שמסביר בארוכה', 'אבל הכוונה היא כנזכר לעיל'],
    10: ['ומבאר על פי משל מאב', 'והנה יראת ודאגת האב', 'אך מכיון שצריך להתחשב', 'והנה על פי המבואר בכמה מקומות', 'אבל כדי להגיע להדרגא דיראת חטא'],
    11: ["[והנה רוח הוא א' מהד' יסודות", 'והענין הוא, דגאה הוא ספירת הכתר', 'והענין הוא, כמו שמבאר בתורה אור', 'ובאותיות גופא יש כמה סוגים',
         'וביאור הענין הוא, כמו שמבאר כ"ק אדמו"ר מהר"ש', 'וזהו מה שממשיך במאמר רז"ל', 'ומסביר, דכמו שהוא בענין אותיות התורה',
         'וזהו שעל ידי גאה גאה נעשה סוס ורוכבו רמה בים בב', 'וזהו גם כן מה שמסיים במאמר', 'וזהו ענין האוצרות שלמעלה'],
    12: ['דאף שבכללות הם ענין אחד', 'מה שאין כן שם שממנו', 'וטעם הדבר הוא מפני שהשם', 'ולכן מהאור אין אנו יודעים'],
    13: ["וזה נמשך ומתגלה להצבאות ה'", 'ועל ידי אוצרות אלו מנצחים'],
}
# where the booklet's text of the maamar differs from its own second copy (the bold words of the commentary), and plain misprints
FIXES = [("א'.לשון", "א' לשון")]


def chars(page, want):
    out = []
    for b in page.get_text('rawdict')['blocks']:
        if b['type'] != 0:
            continue
        for line in b['lines']:
            for s in line['spans']:
                if not want(s['font'], round(s['size'], 1)):
                    continue
                for ch in s['chars']:
                    if ch['c'] in ' \xa0':
                        continue
                    x0, _, x1, _ = ch['bbox']
                    out.append((ch['c'], x0, x1, ch['origin'][1]))
    return out


def lines(cs, tol=3.5):
    rows = []
    for ch in sorted(cs, key=lambda c: c[3]):
        if rows and abs(rows[-1][0] - ch[3]) <= tol:
            rows[-1][1].append(ch)
        else:
            rows.append([ch[3], [ch]])
    out = []
    for _, r in rows:
        r.sort(key=lambda c: -(c[1] + c[2]) / 2)
        words, cur = [], []
        for c in r:
            if cur and cur[-1][1] - c[2] > 1.0:
                words.append(cur)
                cur = []
            cur.append(c)
        words.append(cur)
        text = ' '.join(''.join(c[0] for c in w) for w in words).translate(SWAP)
        out.append(re.sub(r'[0-9A-Za-z][0-9A-Za-z.,:@\-]*[0-9A-Za-z]', lambda m: m.group(0)[::-1], text))
    return out


def clean(s):
    s = re.sub(r'\s+', ' ', s.replace('*', '')).strip()
    s = re.sub(r' ([.,:;)\]])', r'\1', s)  # the place of a footnote number
    s = re.sub(r'([(\[]) ', r'\1', s)
    s = re.sub(r'(^| )ש (?=[א-ת])', r'\1ש', s)  # «ועד ש לפני» — a prefix left alone
    for a, b in FIXES:
        s = s.replace(a, b)
    return s


def cut(day, body):
    """the parts of a day: [text]"""
    marks = [0]
    for first in UNITS.get(day, []):
        i = body.find(first, marks[-1] + 1)
        if i < 0 or body.find(first, i + 1) >= 0:
            sys.exit(f'day {day}: «{first}» — not found once after the previous part')
        marks.append(i)
    return [body[a:b].strip() for a, b in zip(marks, marks[1:] + [len(body)])]


def write(day, where, parts, src):
    TEXT.mkdir(parents=True, exist_ok=True)
    sections = [{'n': i + 1, 'letter': LETTERS[i], 'paras': [p]} for i, p in enumerate(parts)]
    (TEXT / f'{day:02d}.json').write_text(json.dumps({'id': f'{MAAMAR}-{day:02d}', 'where': where, 'src': src, 'sections': sections}, ensure_ascii=False, indent=1) + '\n')
    return sum(len(p.split()) for p in parts)


def cmd_text():
    import pymupdf  # pip install pymupdf
    doc = pymupdf.open(sys.argv[2])
    # chapter 17 of the maamar of 5710
    ryz = clean(' '.join(t for p in range(8, 17) for t in lines(chars(doc[p], lambda f, z: f.startswith('VTvilnacopy') and z == 16.0))))
    if not ryz.startswith('יז) '):
        sys.exit('chapter 17: the text does not start with «יז)»')
    n = write(2, 'באתי לגני ה׳שי״ת · פרק יז', cut(2, ryz[4:]), 'ryz')
    print(f'day 02: chapter 17 of 5710 — {n} words')
    # the maamar of 5727: the heading line, then the se'ifim
    rows = [t for p in range(18, 83) for t in lines(chars(doc[p], lambda f, z: f.startswith('VTFrankyz') and z == 14.0))]
    body = clean(' '.join(rows[1:]))
    marks, at = [0], 0
    for m in ['ב)', 'ג)', 'ד)', 'ה)', 'ו)', 'ז)', 'ח)', 'ט)', 'יו"ד)', 'יא)']:
        at = body.find(f' {m} ', at)
        if at < 0:
            sys.exit(f'the maamar: no «{m}»')
        marks.append(at + 1)
    for k, (a, b) in enumerate(zip(marks, marks[1:] + [len(body)])):
        sec = re.sub(r'^(?:[א-ט]|יו"ד|יא)\) ', '', body[a:b].strip())
        n = write(k + 3, f'באתי לגני תשכ״ז · סעיף {LETTERS[k]}', cut(k + 3, sec), 'rebbe')
        print(f'day {k + 3:02d}: se\'if {LETTERS[k]} — {n} words')
    print('heading:', clean(rows[0]))


def cmd_slides():
    day, pdf = int(sys.argv[2]), Path(sys.argv[3])
    out = SLIDES / f'{day:02d}'
    out.mkdir(parents=True, exist_ok=True)
    imgs = IMAGES / f'maamar-{MAAMAR}-{day:02d}'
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
            img.save(imgs / name, 'WEBP', quality=84, method=6)
            prev = old['slides'][i] if i < len(old['slides']) else {}
            slides.append({'img': name, 'w': img.width, 'h': img.height, 'hl': prev.get('hl'), 'title': prev.get('title', ''), 'text': prev.get('text', '')})
    (out / 'slides.json').write_text(json.dumps({'slides': slides}, ensure_ascii=False, indent=1) + '\n')
    print(f'day {day:02d}:', len(slides), 'slides — write «hl», «title», «text» of each in', out / 'slides.json')


if __name__ == '__main__':
    {'text': cmd_text, 'slides': cmd_slides}[sys.argv[1]]()
