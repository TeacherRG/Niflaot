#!/usr/bin/env python3
"""
«Курс сойфера» — «Кесет ґа-Софер» (р. Шломо Ганцфрид, Унгвар 1871) за 3 месяца, с формами букв по Алтер Ребе.

  python3 scripts/fetch-sofer.py            # → public/sofer/text/<unit>.json and public/sofer/plan.json

Text — the open Sefaria export (storage.googleapis.com/sefaria-export):
  · Keset HaSofer, Hebrew «Keset Hasofer, Ungvar 1871» — Public Domain; 28 simanim, units `k1` … `k28`;
  · the forms of the letters of the Alter Rebbe — Shulchan Arukh HaRav, Orach Chayim 36 «דין דקדוק כתיבתן»
    («זו היא תמונת האותיות»), Hebrew «Kehot Publication Society» — CC BY-NC (© Kehot): unit `ar36`, put after siman 5
    («צורות האותיות») — 36:2, the letters one by one, is split into a section per letter.
(The English of Keset HaSofer on Sefaria — J. T. Friedman, only simanim 1–4, license «unknown» — is not taken.)

A unit: {id, where, title, src, sections: [{n, letter, title?, parts: [text, …]}]} — a section is a se'if (in `ar36` — a se'if
or one letter of 36:2); a long se'if is cut into parts at the end of a sentence (≤ PART words), so a day is never longer than
that. The plan: the units in order, then cut into days — consecutive parts of one unit, about TARGET words; a day never crosses
two units. The days are counted in src/core/sofer.ts from the start date, study days only (no Shabbat and festivals).
Only <b> is kept in the text; the Divine Names — as in the edition (the Keset writes them with ה׳ and א-להים already).
"""
import json
import re
import urllib.request
from pathlib import Path

BASE = 'https://storage.googleapis.com/sefaria-export/json/'
KESET = 'Halakhah/Acharonim/Keset HaSofer/Hebrew/Keset Hasofer, Ungvar 1871.json'
SAH = 'Halakhah/Shulchan Arukh HaRav/Shulchan Arukh HaRav/Hebrew/Kehot Publication Society.json'
OUT = Path(__file__).resolve().parent.parent / 'public' / 'sofer'
PART = 110  # words — longer se'ifim are cut at the end of a sentence
DAYS = 77  # study days in 3 months (14.12.2026 – 14.03.2027) — TARGET is fitted to it
AR_AFTER = 5  # the Alter Rebbe's forms of the letters — after this siman

GER = {1: 'א', 2: 'ב', 3: 'ג', 4: 'ד', 5: 'ה', 6: 'ו', 7: 'ז', 8: 'ח', 9: 'ט', 10: 'י', 20: 'כ', 30: 'ל'}


def he_num(n: int) -> str:
    if n in (15, 16):
        return 'ט' + GER[n - 9]
    tens, ones = n - n % 10, n % 10
    return (GER.get(tens, '') if tens else '') + (GER[ones] if ones else '')


def load(path: str):
    url = BASE + urllib.request.quote(path)
    with urllib.request.urlopen(url, timeout=180) as r:
        return json.load(r)


def clean(s: str) -> str:
    s = re.sub(r'<br\s*/?>', ' ', s)
    s = re.sub(r'<(?!/?b>)[^>]+>', '', s)
    s = s.replace('&amp;', '&').replace('&nbsp;', ' ')
    return re.sub(r'\s+', ' ', s).strip()


def words(s: str) -> int:
    return len(re.sub(r'<[^>]+>', ' ', s).split())


def split(text: str) -> list[str]:
    """a long se'if → parts of ≤ PART words, cut after «.» or «:» (never inside a sentence)"""
    if words(text) <= PART:
        return [text]
    sents = [x.strip() for x in re.split(r'(?<=[.:])\s+', text) if x.strip()]
    out: list[str] = []
    cur = ''
    for s in sents:
        if cur and words(cur) + words(s) > PART:
            out.append(cur)
            cur = s
        else:
            cur = f'{cur} {s}'.strip()
    if cur:
        out.append(cur)
    return out


def keset() -> list[dict]:
    text = load(KESET)['text']
    units = []
    for i, siman in enumerate(text, 1):
        segs = [clean(x) for x in siman if clean(x)]
        m = re.match(r'^<b>(.*?)</b>\s*(.*)$', segs[0])
        title = m.group(1).strip().rstrip(':') if m else ''
        if m:
            segs[0] = m.group(2)
        title = re.sub(r'\.?\s*ובו [^.:]*?(סעיפים|ס"|ט"ס)[:.]?$', '', title).strip().rstrip('.')
        units.append({
            'id': f'k{i}',
            'where': f'קסת הסופר · סימן {he_num(i)}',
            'title': title,
            'src': 'keset',
            'sections': [{'n': k, 'letter': he_num(k), 'parts': split(s)} for k, s in enumerate(segs, 1)],
        })
    return units


def alter_rebbe() -> dict:
    oc = load(SAH)['text']['Orach Chayim']['']
    seifim = oc[35]
    secs = []
    n = 0
    first = clean(seifim[0])
    m = re.match(r'^(.*?)\s*ובו ו\' סעיפים:(.*)$', first)
    title = re.sub(r'</?b>', '', m.group(1)).strip() if m else 'דין דקדוק כתיבתן'
    n += 1
    secs.append({'n': n, 'letter': he_num(1), 'title': 'סעיף א', 'parts': split(m.group(2).strip() if m else first)})
    # 36:2 — «זו היא תמונת האותיות», then every letter under <big><strong>X</strong></big>
    raw = seifim[1]
    pieces = re.split(r'<big><strong>(.*?)</strong></big>', raw)
    head = clean(pieces[0])
    for k in range(1, len(pieces), 2):
        letter = clean(pieces[k])
        body = clean(pieces[k + 1])
        n += 1
        secs.append({'n': n, 'letter': letter, 'title': f'סעיף ב · {head.rstrip(":")}' if k == 1 else '', 'parts': split(body)})
    for k, s in enumerate(seifim[2:], 3):
        n += 1
        secs.append({'n': n, 'letter': he_num(k), 'title': f'סעיף {he_num(k)}', 'parts': split(clean(s))})
    return {
        'id': 'ar36',
        'where': 'שלחן ערוך הרב · אורח חיים · סימן לו',
        'title': title + ' — צורת האותיות',
        'src': 'sah',
        'sections': secs,
    }


def plan(units: list[dict], TARGET: float) -> list[dict]:
    days = []
    for u in units:
        flat = [(s['n'], p, words(t)) for s in u['sections'] for p, t in enumerate(s['parts'])]
        cur: list = []
        size = 0
        for it in flat:
            if cur and size + it[2] > TARGET * 1.6:
                days.append({'u': u['id'], 'a': list(cur[0][:2]), 'b': list(cur[-1][:2])})
                cur, size = [], 0
            cur.append(it)
            size += it[2]
            if size >= TARGET:
                days.append({'u': u['id'], 'a': list(cur[0][:2]), 'b': list(cur[-1][:2])})
                cur, size = [], 0
        if cur:
            if size < TARGET / 3 and days and days[-1]['u'] == u['id']:
                days[-1]['b'] = list(cur[-1][:2])
            else:
                days.append({'u': u['id'], 'a': list(cur[0][:2]), 'b': list(cur[-1][:2])})
    return days


def main() -> None:
    ks = keset()
    units = ks[:AR_AFTER] + [alter_rebbe()] + ks[AR_AFTER:]
    (OUT / 'text').mkdir(parents=True, exist_ok=True)
    for u in units:
        (OUT / 'text' / f'{u["id"]}.json').write_text(json.dumps(u, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    lo, hi = 10.0, 200.0
    for _ in range(40):  # the largest TARGET that still gives at least DAYS days
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if len(plan(units, mid)) >= DAYS else (lo, mid)
    days = plan(units, lo)
    while len(days) > DAYS:
        lo += 0.05
        days = plan(units, lo)
    index = {
        'units': [{'id': u['id'], 'where': u['where'], 'title': u['title'], 'src': u['src'], 'n': len(u['sections'])} for u in units],
        'days': days,
    }
    (OUT / 'plan.json').write_text(json.dumps(index, ensure_ascii=False) + '\n', encoding='utf-8')
    total = sum(words(t) for u in units for s in u['sections'] for t in s['parts'])
    print(f'{len(units)} units, {total} words, {len(days)} days (≈ {lo:.0f} words a day) → {OUT}')


if __name__ == '__main__':
    main()
