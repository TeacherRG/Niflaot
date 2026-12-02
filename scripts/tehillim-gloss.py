#!/usr/bin/env python3
"""
Пословный немецкий перевод Теґилим — как в сидуре (владелец, 02.12.2026: «перевод Теилим на немецкий как Сидур»).

Перевод — `public/reading/tehillim/de/<глава>.json` = {"c": глава, "v": [[слово, …], …]}: по стиху — перевод каждого куска
между пробелами (слова через макаф — один кусок, как на странице), пасек «׀» не считается. Пустая строка — слово переведено
вместе с соседним (как в сидуре: שִׁשָּׁה עָשָׂר — «sechzehn» и «»).

    python3 scripts/tehillim-gloss.py prep <папка> [<с> <по>]  # листы для перевода: слово, словарь сидура, словарь Танаха, разбор
    python3 scripts/tehillim-gloss.py check [<с> <по>]          # все главы переведены, число слов совпадает
"""
import glob, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEH = ROOT / 'public' / 'reading' / 'tehillim'
OUT = TEH / 'de'

def norm(x): return re.sub('[֑-ׇ]', '', unicodedata.normalize('NFD', x)).replace('־', '')
def vocal(x): return re.sub('[֑-ֽ֯-׀׃-׆]', '', unicodedata.normalize('NFD', x))
def plain(x): return re.sub('[֑-ֽ֯׀]', '', x)

def chunks(verse):
    """куски стиха между пробелами, как на странице; без пасека и «׃»"""
    return [c.replace('׃', '') for c in verse.split() if re.search('[א-ת]', c)]

def verses(c): return json.load(open(TEH / f'{c}.json'))['v']

def siddur():
    g = {}
    for f in sorted(glob.glob(str(ROOT / 'public/reading/siddur/*-de.json'))): g.update(json.load(open(f)))
    return g

def sid_gloss(g, words, k):
    w = norm(words[k]); prev = words[k - 1] if k else None; nxt = words[k + 1] if k + 1 < len(words) else None
    for key in [prev and f'{vocal(prev)} > {w}', prev and f'{norm(prev)} > {w}', nxt and f'{w} {norm(nxt)}', vocal(words[k]), w]:
        if key and key in g: return g[key]

def hints():
    """«psalms 23:1» → разбор слов (словарь Танаха и морфология), если есть"""
    lem, morph = {}, {}
    for f in glob.glob(str(ROOT / 'public/tanakh/words/*.json')):
        if 'examples' in f or f.endswith('lex.json'): continue
        d = json.load(open(f))
        for k, v in d.get('ketuvim', {}).get('v', {}).items():
            if k.startswith('psalms '): lem[k] = v
    for f in glob.glob(str(ROOT / 'public/tanakh/morph/*.json')):
        for k, v in json.load(open(f)).get('ketuvim', {}).items():
            if k.startswith('psalms '): morph[k] = v
    return lem, morph

def prep(out, a=1, b=150):
    g = siddur(); lem, morph = hints()
    de = json.load(open(ROOT / 'src/tanakh/words/de.json'))
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    for c in range(a, b + 1):
        lines = [f'# Tehillim {c}']
        for vi, v in enumerate(verses(c), 1):
            ws = chunks(v)
            lines.append(f'=== {c}:{vi}  ({len(ws)} Wörter)')
            lines.append('    ' + plain(v).replace('׃', '').replace(' ׀', ''))
            key = f'psalms {c}:{vi}'
            parts = [p for w in ws for p in w.split('־')]
            L, M = lem.get(key, []), morph.get(key, [])
            pos = 0
            for k, w in enumerate(ws):
                n = len(w.split('־'))
                info = []
                s = sid_gloss(g, ws, k)
                if s is not None: info.append(f'Siddur: {s or "∅"}')
                if len(L) == len(parts):
                    for h in L[pos:pos + n]:
                        if not isinstance(h, str): continue
                        bits = h.split('|')
                        if len(bits) > 1 and bits[1] in de: info.append(f'lex[{bits[0]}|{de[bits[1]]}|{bits[2] if len(bits) > 2 else ""}]')
                        elif len(bits) > 1 and bits[1] in ('H', 'n'): info.append('Name' if bits[1] == 'H' else 'Eigenname')
                if len(M) == len(parts):
                    info.append('morph ' + ' '.join(str(x).split('|')[0] for x in M[pos:pos + n]))
                pos += n
                lines.append(f'  {k + 1}. {plain(w)}   ' + ' · '.join(info))
        (out / f'{c:03d}.txt').write_text('\n'.join(lines) + '\n')
    print('prep', a, b, '→', out)

def check(a=1, b=150):
    bad = 0
    for c in range(a, b + 1):
        f = OUT / f'{c}.json'
        if not f.exists(): print('нет', c); bad += 1; continue
        d = json.load(open(f)); vs = verses(c)
        if d.get('c') != c or len(d['v']) != len(vs): print(c, 'стихов', len(d['v']), '≠', len(vs)); bad += 1; continue
        for i, (g, v) in enumerate(zip(d['v'], vs), 1):
            if len(g) != len(chunks(v)): print(f'{c}:{i}', 'слов', len(g), '≠', len(chunks(v))); bad += 1
            elif not all(isinstance(x, str) for x in g) or (g and not g[0] and len(g) == 1): print(f'{c}:{i}', 'пусто'); bad += 1
    print('ошибок:', bad); return bad

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'prep': prep(sys.argv[2], *map(int, sys.argv[3:5]))
    elif cmd == 'check': sys.exit(1 if check(*map(int, sys.argv[2:4])) else 0)
