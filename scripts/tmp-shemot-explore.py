#!/usr/bin/env python3
"""Временный разведчик выгрузки Sefaria для урока «Бааль ґа-Турим: Шмот» (в main не идёт), заход 2."""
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
        print('!! failed:', repr(e)[:300], flush=True)
        traceback.print_exc(limit=2)

def dump(tag, obj):
    print(f'<<<{tag} ' + json.dumps(obj, ensure_ascii=False) + f' {tag}>>>', flush=True)

def talmud(tractate_folder, daf, a, b):
    out = {}
    for lang, f in (('he', fs.BAVLI_HE), ('en', fs.BAVLI_EN), ('de', fs.BAVLI_DE)):
        d = fs.load(tractate_folder + f)
        out[lang] = d['text'][fs.daf_index(daf)][a:b + 1]
        out[lang + '_meta'] = fs.meta(d)
    return out

section('Berakhot 8a:29-33, 8b:1-3')
safe(lambda: dump('BER8A', talmud('Talmud/Bavli/Seder Zeraim/Berakhot/', '8a', 28, 40)))
safe(lambda: dump('BER8B', talmud('Talmud/Bavli/Seder Zeraim/Berakhot/', '8b', 0, 5)))
section('Sotah 12b:1-3, 11b:1')
safe(lambda: dump('SOT12B', talmud('Talmud/Bavli/Seder Nashim/Sotah/', '12b', 0, 3)))
safe(lambda: dump('SOT11B', talmud('Talmud/Bavli/Seder Nashim/Sotah/', '11b', 0, 0)))

section('Pesach Haggadah — Magid / The Ten Plagues')
def haggadah():
    he = fs.load('Liturgy/Haggadah/Pesach Haggadah/Hebrew/Pesach Haggadah.json')
    print('he meta', json.dumps(fs.meta(he), ensure_ascii=False))
    print('Magid keys:', list(he['text']['Magid'].keys()))
    out = {'he': he['text']['Magid']['The Ten Plagues']}
    for name in ('Sefaria Edition', 'Koren Publishers, Jerusalem, 2013', 'Sefaria Community Translation', 'Mendes, London, 1862'):
        try:
            d = fs.load(f'Liturgy/Haggadah/Pesach Haggadah/English/{name}.json')
            out[name] = d['text']['Magid'].get('The Ten Plagues')
            out[name + ' meta'] = fs.meta(d)
        except Exception as e:  # noqa
            print('no', name, repr(e)[:120])
    dump('HAGGADAH', out)
safe(haggadah)

section('Shemot Rabbah 1:8, 8:3, 5:6 (he, en, de)')
def rabbah():
    MR = 'Midrash/Aggadah/Midrash Rabbah/Shemot Rabbah/'
    he = fs.load(MR + 'Hebrew/Midrash Rabbah -- TE.json')
    en = fs.load(MR + 'English/The Sefaria Midrash Rabbah, 2022.json')
    de = fs.load(MR + 'English/Der Midrach Schemot Rabba. Zum ersten Male ins Deutsche übertragen von Dr. August Wünsche. Leipzig 1882 [de].json')
    out = {}
    for c, p in ((0, 7), (7, 2), (4, 5)):
        g = lambda d: (d['text'][c][p] if c < len(d['text']) and p < len(d['text'][c]) else None)
        out[f'{c + 1}:{p + 1}'] = {'he': g(he), 'en': g(en), 'de': g(de)}
    out['meta'] = {'he': fs.meta(he), 'en': fs.meta(en), 'de': fs.meta(de)}
    dump('RABBAH', out)
safe(rabbah)

section('BHT Exodus — English (Sefaria Community Translation), what there is')
def bht_en():
    BHT = "Tanakh/Rishonim on Tanakh/Kitzur Ba'al HaTurim/Torah/Kitzur Ba'al HaTurim on Exodus/"
    d = fs.load(BHT + 'English/Sefaria Community Translation.json')
    print('meta', json.dumps(fs.meta(d), ensure_ascii=False))
    out = {}
    for path, txt in fs._walk(d['text']):
        if txt.strip(): out['.'.join(str(x + 1) for x in path)] = txt
    dump('BHTEN', out)
safe(bht_en)

section('Mishnah Eduyot 2:10, PdRE 40:2 (he, en)')
def misc():
    out = {}
    d = fs.load('Mishnah/Seder Nezikin/Mishnah Eduyot/Hebrew/Torat Emet 357.json')
    out['eduyot-he'] = d['text'][1][9]
    for name in ('Mishnah Yomit by Dr. Joshua Kulp', 'Mischnajot mit deutscher Übersetzung und Erklärung. Berlin 1887-1933 [de]'):
        e = fs.load(f'Mishnah/Seder Nezikin/Mishnah Eduyot/English/{name}.json')
        out['eduyot ' + name] = e['text'][1][9]; out['eduyot meta ' + name] = fs.meta(e)
    p = fs.load('Midrash/Aggadah/Pirkei DeRabbi Eliezer/Hebrew/Pirke DeRabbi Eliezer, Sefaria Vocalized Edition.json')
    out['pdre-40-he'] = p['text'][39][:4]
    pe = fs.load('Midrash/Aggadah/Pirkei DeRabbi Eliezer/English/Pirke de Rabbi Eliezer, trans. Rabbi Gerald Friedlander, London, 1916.json')
    out['pdre-40-en'] = pe['text'][39][:4]
    dump('MISC', out)
safe(misc)

section('verses: Exodus (he nikkud, en JPS 1917, ru, de Hirsch), Ruth 1:1, Proverbs 4:2')
def verses():
    out = {}
    E = 'Tanakh/Torah/Exodus/'
    he, en, ru, de = fs.load(E + fs.TANAKH_NIKKUD), fs.load(E + fs.TANAKH_EN), fs.load(E + fs.TORAH_RU), fs.load(E + fs.TORAH_DE)
    for r in ['1:1', '1:7', '1:9', '1:10', '1:13', '1:14', '2:1', '2:2', '2:5', '2:6', '3:2', '3:3', '3:4', '3:7', '3:16', '3:18', '3:20', '4:2', '4:17', '5:3', '27:10']:
        c, v = map(int, r.split(':'))
        g = lambda d: d['text'][c - 1][v - 1]
        out['Exodus ' + r] = {'he': g(he), 'en': g(en), 'ru': g(ru), 'de': g(de)}
    for book, c, v in (('Tanakh/Writings/Ruth/', 1, 1), ('Tanakh/Writings/Proverbs/', 4, 2), ('Tanakh/Writings/Psalms/', 91, 15)):
        h, e = fs.load(book + fs.TANAKH_NIKKUD), fs.load(book + fs.TANAKH_EN)
        x = {'he': h['text'][c - 1][v - 1], 'en': e['text'][c - 1][v - 1]}
        try:
            b = fs.load(book + fs.BERNFELD_DE); x['de'] = b['text'][c - 1][v - 1]
        except Exception as ex:  # noqa
            x['de'] = 'ERR ' + repr(ex)[:80]
        out[book + f'{c}:{v}'] = x
    dump('VERSES', out)
safe(verses)
print('\ndone', flush=True)
