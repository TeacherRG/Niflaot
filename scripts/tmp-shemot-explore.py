#!/usr/bin/env python3
"""Временный разведчик выгрузки Sefaria для урока «Бааль ґа-Турим: Шмот» (в main не идёт): из облачной среды выгрузка закрыта,
поэтому запускается в GitHub Actions и печатает в лог, что где лежит."""
import importlib.util, json, re, sys, traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location('fetch_sources', ROOT / 'scripts' / 'fetch-sources.py')
fs = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(fs)

def section(t):
    print('\n' + '=' * 20 + ' ' + t + ' ' + '=' * 20, flush=True)

def safe(f, *a):
    try:
        return f(*a)
    except Exception as e:  # noqa
        print('!! failed:', a, repr(e)[:300], flush=True)
        traceback.print_exc(limit=1)

LS = [
    "Tanakh/Rishonim on Tanakh/Kitzur Ba'al HaTurim/Torah/Kitzur Ba'al HaTurim on Exodus/Hebrew/",
    "Tanakh/Rishonim on Tanakh/Kitzur Ba'al HaTurim/Torah/Kitzur Ba'al HaTurim on Exodus/English/",
    'Tanakh/Rishonim on Tanakh/Rashi/Torah/Rashi on Exodus/Hebrew/',
    'Tanakh/Rishonim on Tanakh/Rashi/Torah/Rashi on Exodus/English/',
    'Tanakh/Torah/Exodus/Hebrew/',
    'Tanakh/Torah/Exodus/English/',
    'Tanakh/Writings/Ruth/English/',
    'Liturgy/Haggadah/',
    'Liturgy/Haggadah/Pesach Haggadah/Hebrew/',
    'Liturgy/Haggadah/Pesach Haggadah/English/',
    'Midrash/Aggadah/Midrash Rabbah/Shemot Rabbah/Hebrew/',
    'Midrash/Aggadah/Midrash Rabbah/Shemot Rabbah/English/',
    'Midrash/Aggadah/Midrash Rabbah/Vayikra Rabbah/Hebrew/',
    'Midrash/Aggadah/Midrash Rabbah/Vayikra Rabbah/English/',
    'Midrash/Aggadah/Pirkei DeRabbi Eliezer/Hebrew/',
    'Midrash/Aggadah/Pirkei DeRabbi Eliezer/English/',
    'Mishnah/Seder Nezikin/Mishnah Eduyot/Hebrew/',
    'Mishnah/Seder Nezikin/Mishnah Eduyot/English/',
]
for p in LS:
    section('ls ' + p)
    safe(fs.cmd_ls, p)

BHT = "Tanakh/Rishonim on Tanakh/Kitzur Ba'al HaTurim/Torah/Kitzur Ba'al HaTurim on Exodus/"
section('BHT Exodus 1-6 (Hebrew, On Your Way) — JSON')
def bht_dump():
    d = fs.load(BHT + 'Hebrew/On Your Way.json')
    print('meta', json.dumps(fs.meta(d), ensure_ascii=False))
    out = {}
    for c in range(0, 6):
        for v, x in enumerate(d['text'][c]):
            if x: out[f'{c + 1}:{v + 1}'] = x if isinstance(x, list) else [x]
    print('<<<BHT ' + json.dumps(out, ensure_ascii=False) + ' BHT>>>')
safe(bht_dump)

RASHI = 'Tanakh/Rishonim on Tanakh/Rashi/Torah/Rashi on Exodus/'
RASHI_ED = "Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934.json"
VERSES = ['1:1', '1:7', '1:10', '1:11', '1:13', '1:14', '2:1', '2:2', '2:5', '2:6', '3:2', '3:7', '3:14', '3:18', '3:20', '4:2', '4:17', '4:20', '5:3']
section('Rashi on Exodus (Rosenbaum-Silbermann) — JSON')
def rashi_dump():
    he, en = fs.load(RASHI + 'Hebrew/' + RASHI_ED), fs.load(RASHI + 'English/' + RASHI_ED)
    print('meta he', json.dumps(fs.meta(he), ensure_ascii=False), 'en', json.dumps(fs.meta(en), ensure_ascii=False))
    out = {}
    for r in VERSES:
        c, v = map(int, r.split(':'))
        out[r] = {'he': he['text'][c - 1][v - 1], 'en': en['text'][c - 1][v - 1]}
    print('<<<RASHI ' + json.dumps(out, ensure_ascii=False) + ' RASHI>>>')
safe(rashi_dump)

FIND = [
    ('Talmud/Bavli/Seder Zeraim/Berakhot/' + fs.BAVLI_HE, ['מקרא', 'ואחד', 'תרגום']),
    ('Talmud/Bavli/Seder Nashim/Sotah/' + fs.BAVLI_HE, ['בכרס', 'אחד']),
    ('Talmud/Bavli/Seder Nashim/Sotah/' + fs.BAVLI_HE, ['בפה', 'רך']),
    ('Talmud/Bavli/Seder Nashim/Sotah/' + fs.BAVLI_HE, ['מגלולי']),
    ('Talmud/Bavli/Seder Nashim/Sotah/' + fs.BAVLI_HE, ['מתרוסס']),
    ('Talmud/Bavli/Seder Moed/Megillah/' + fs.BAVLI_HE, ['בתיה']),
    ('Midrash/Aggadah/Midrash Rabbah/Shemot Rabbah', ['בכרס']),
    ('Midrash/Aggadah/Midrash Rabbah/Shemot Rabbah', ['ארבעים', 'סאה']),
    ('Midrash/Aggadah/Midrash Rabbah/Shemot Rabbah', ['באח']),
    ('Midrash/Aggadah/Midrash Rabbah/Shemot Rabbah', ['שלא', 'שנו', 'שמם']),
    ('Midrash/Aggadah/Midrash Rabbah/Vayikra Rabbah', ['שנו', 'שמם']),
    ('Midrash/Aggadah/Midrash Rabbah/Vayikra Rabbah', ['שינו', 'שמם']),
    ('Midrash/Aggadah/Pirkei DeRabbi Eliezer', ['המטה', 'חנוך']),
    ('Mishnah/Seder Nezikin/Mishnah Eduyot', ['משפט', 'המצר']),
    ('Liturgy/Haggadah/Pesach Haggadah', ['סימנים']),
    ('Liturgy/Haggadah/Pesach Haggadah', ['ארבע', 'מכות']),
]
for book, words in FIND:
    section('find ' + book + ' ' + ' '.join(words))
    safe(fs.cmd_find, book, words)

section('verses')
def verses():
    for book, c, v in [('Tanakh/Writings/Ruth/', 1, 1), ('Tanakh/Writings/Proverbs/', 4, 2), ('Tanakh/Writings/Psalms/', 91, 15), ('Tanakh/Torah/Exodus/', 4, 2), ('Tanakh/Torah/Exodus/', 3, 18), ('Tanakh/Torah/Exodus/', 27, 10)]:
        d = fs.load(book + fs.TANAKH_NIKKUD)
        print(book, c, v, d['text'][c - 1][v - 1])
safe(verses)
print('\ndone', flush=True)
