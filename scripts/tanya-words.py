#!/usr/bin/env python3
"""
«Тания — урок в день»: the window over a tapped word (owner, 26.12.2026: «чтобы в Тании при нажатии на слова тоже появлялся перевод»).

    python3 scripts/tanya-words.py build                 # src/tanya/words/*.txt + the Tanakh dictionary → public/tanya/words/<ru|en|de>.json
    python3 scripts/tanya-words.py build --check         # the files of the site are fresh (npm run check)
    python3 scripts/tanya-words.py todo <from> <to> [out]  # the words of these portions (ids or dates) without a translation, in context

Two layers, both keyed by the word WITH its vowels (vkey of fetch-rambam.py — by letters alone the meaning is guessed wrong):
1. src/tanya/words/<portion>.txt — the project's translation by the meaning in the Tanya: «слово|русский|English|основная форма».
2. what is left — automatically, the DICTIONARY meaning only: the same vocalized form in Tanakh (Open Scriptures parsing of the
   Prophets, Writings and Torah) → the headword and its translation in the project's dictionary; also with the prefixes
   ו ה ב ל מ כ ש ד cut off. The page shows it as the base form, not as a translation of the word in place.

German (owner, 30.12.2026: «почему Тании нет перевода слов на немецком» — «да»): src/tanya/words/de/<the same file>.txt — «слово|Deutsch»
for every line of layer 1, and de/lexicon.txt — «key of lexicon-ru.json|Deutsch» for the halachah words the Tanya's dictionary points at
(«Слова ґалахи» have no German of their own). A new line of layer 1 needs its German line: the build stops and names it.

The site's file: {vkey: [translation in place, base form, dictionary id (Strong's number or h:<halachah word>), prefixes, suffix, meaning of the
base form in the Tanya]} — empty ones are "", trailing ones are cut.
"""
import collections, datetime, importlib.util, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('fr', ROOT / 'scripts' / 'fetch-rambam.py')
fr = importlib.util.module_from_spec(spec); spec.loader.exec_module(fr)
vkey, spell = fr.vkey, fr.spell
SRC, OUT, TEXT = ROOT / 'src/tanya/words', ROOT / 'public/tanya/words', ROOT / 'public/tanya/text'
# the warnings of read_words («второй перевод…») belong to «Мишне Тора»
import contextlib, io
load = lambda p: json.loads((ROOT / p).read_text())
nfc = lambda s: unicodedata.normalize('NFC', s)

def split(s):
    """as `tanyaWords` in src/core/tanya.ts: tokens between spaces and maqafs"""
    return [w for w in re.split(r'[\s־–—]+', re.sub(r'<[^>]*>', '', s)) if re.search('[א-ת\uFB20]', w)]

def tkey(w):
    """a word of the Tanya → its key (`tanyaKey` in src/core/tanya.ts): with vowels — vkey; without (headings, numbers,
    ה׳) — the letters with ׳ ״; ﬠ (the wide ayin of the edition) = ע"""
    w = w.replace('\uFB20', 'ע')
    return vkey(w) if re.search('[\u05B0-\u05BB\u05C7]', w) else fr.key(w)

NUM = dict(zip('אבגדהוזחטיכלמנסעפצקרשת', [*range(1, 10), *range(10, 100, 10), *range(100, 500, 100)]))
def number(k):
    """the chapter of a heading: «פרק יד» → 14"""
    v = [NUM.get(c, 0) for c in re.sub('[״׳]', '', k)]
    ok = v and len(v) < 4 and all(v) and (all(a > b for a, b in zip(v, v[1:])) or v[-2:] in ([9, 6], [9, 7]))
    return sum(v) if ok and not re.search('[\u05B0-\u05C7]', k) else 0

def portion(id):
    t = json.loads((TEXT / f'{id}.json').read_text())
    return [split(p) for s in t['sections'] for p in ([s['title']] if s.get('title') else []) + s['paras']]

def order():
    """the portions in the order of the year (a leap year, then those only of a regular one)"""
    ix = load('public/tanya/index.json')
    return list(dict.fromkeys([*ix['m'].values(), *ix['p'].values()]))

def hand():
    out, base = {}, set()
    for f in sorted(SRC.glob('*.txt')):
        for n, line in enumerate(f.read_text().splitlines(), 1):
            if not line.strip() or line.startswith('#'):
                continue
            p = [x.strip() for x in line.split('|')]
            if len(p) != 4 or not all(p[:3]):
                sys.exit(f'{f.name}:{n}: «слово|русский|English|основная форма»: {line}')
            k = tkey(p[0])
            if k in out and out[k][:2] != (p[1], p[2]):
                if f.name != '0-base.txt' and k in base:
                    pass  # the headword is also a word of the text: the line of the text wins
                else:
                    sys.exit(f'{f.name}:{n}: {p[0]} is translated twice')
            if f.name == '0-base.txt':
                base.add(k)
            out[k] = (p[1], p[2], nfc(p[3]))
    return out

def german(h):
    """the German of the hand-made lines (by the same key) and of the halachah words the dictionary points at"""
    de, lex = {}, {}
    for f in sorted(SRC.glob('*.txt')):
        g = SRC / 'de' / f.name
        for n, line in enumerate(g.read_text().splitlines() if g.exists() else [], 1):
            if not line.strip() or line.startswith('#'):
                continue
            p = [x.strip() for x in line.split('|')]
            if len(p) != 2 or not all(p):
                sys.exit(f'de/{f.name}:{n}: «слово|Deutsch»: {line}')
            if tkey(p[0]) not in h:
                sys.exit(f'de/{f.name}:{n}: {p[0]} is not a word of {f.name}')
            de[tkey(p[0])] = p[1]
    miss = [k for k in h if k not in de]
    if miss:
        sys.exit('src/tanya/words/de: no German line for ' + ', '.join(miss[:20]) + (f' … ({len(miss)})' if len(miss) > 20 else ''))
    for n, line in enumerate((SRC / 'de' / 'lexicon.txt').read_text().splitlines(), 1):
        if line.strip() and not line.startswith('#'):
            p = [x.strip() for x in line.split('|')]
            if len(p) != 2 or not all(p):
                sys.exit(f'de/lexicon.txt:{n}: «ключ|Deutsch»: {line}')
            lex[p[0]] = p[1]
    return de, lex

def tanakh():
    """vocalized form → (prefixes, id, suffix), when the form is always the same word"""
    seen = collections.defaultdict(collections.Counter)
    def add(text, codes):
        ws = split(text)
        if len(ws) != len(codes):
            return
        for w, c in zip(ws, codes):
            if not c or not isinstance(c, str):
                continue
            c = (c.split('|') + ['', ''])[:3]
            seen[vkey(w)][(re.sub('[^a-z]', '', c[0]), c[1], c[2])] += 1
    for f in sorted((ROOT / 'public/tanakh/words').glob('20*.json')):
        day, text = json.loads(f.read_text()), load(f'public/tanakh/{f.name}')
        for sec in ('neviim', 'ketuvim'):
            v = day.get(sec, {}).get('v', {})
            for x in text.get(sec, {}).get('verses', []):
                add(re.sub(r'[׀]', ' ', x['he']), v.get(f"{x['b']} {x['c']}:{x['v']}", []))
    for f in sorted((ROOT / 'public/reading/torah/text').glob('*.json')):
        w = load(f'public/reading/torah/words/{f.name}')
        for r, he in json.loads(f.read_text()).items():
            add(re.sub(r'[׀]', ' ', he), w.get(r, []))
    out = {}
    for k, c in seen.items():
        (best, n), total = c.most_common(1)[0], sum(c.values())
        if best[1].isdigit() and n >= .9 * total and len(re.sub('[^א-ת]', '', k)) > 1:
            out[k] = best
    return out

G = 'אהחער'
PRE = [('c', r'ו[\u05B0\u05B4\u05B6\u05B7\u05B8\u05B5]?'), ('c', r'ו\u05BC?'), ('s', r'ש\u05C1?[\u05B6]\u05C1?'), ('s', r'ד[\u05B0\u05B4]'), ('d', r'ה[\u05B7\u05B8\u05B6]'),
       ('b', r'ב[\u05B0\u05B4\u05B7\u05B8\u05B6\u05B5]'), ('l', r'ל[\u05B0\u05B4\u05B7\u05B8\u05B6\u05B5]'), ('m', r'מ[\u05B4\u05B5]'), ('k', r'כ[\u05B0\u05B4\u05B7\u05B8\u05B6\u05B5]')]
def strip(w):
    """(prefix code, vowel of the prefix, the rest)"""
    for c, rx in PRE:
        m = re.match(rx, w)
        if m and len(re.sub('[^א-ת]', '', w[m.end():])) >= 2:
            # בָ לָ כָ הָ — the article, only before a guttural
            if '\u05B8' in m[0] and c != 'c' and w[m.end()] not in G:
                continue
            yield c, m[0], w[m.end():]

def finder(tab):
    loose = {}
    for k in tab:
        loose.setdefault(spell(k), set()).add(k)
    def one(k):
        if k in tab:
            return tab[k]
        s = loose.get(spell(k), ())
        got = {tab[x] for x in s}
        return got.pop() if len(got) == 1 else None
    def find(k, depth=0):
        r = one(k)
        if r or depth > 2:
            return r
        for c, _, rest in strip(k):
            r = find(rest, depth + 1)
            # an article already inside, two articles, ו after another prefix — not a word
            if r and not (c in r[0]) and not (c != 'c' and 'c' in r[0]) and not (c in 'blk' and any(x in r[0] for x in 'blkms')):
                return (c + r[0], r[1], r[2])
        return None
    return find

def halacha(lex):
    """the words of «Мишне Тора»: vocalized form → ('', 'h:<key>' | Tanakh id, '') — again only the dictionary meaning"""
    ru = load('public/rambam/words/ru.json')
    out = {}
    with contextlib.redirect_stderr(io.StringIO()):
        rw = fr.read_words('ru')
    for k, e in rw.items():
        x = ru.get(k)
        if x and len(x) > 2 and x[2]:
            out[vkey(e[2])] = ('', x[2], '')
    for k, e in lex.items():
        out.setdefault(vkey(e[0]), ('', 'h:' + k, ''))
    return out

def build():
    h = hand()
    words = {w['id']: w for w in load('src/tanakh/words.json')['words']}
    tr = load('src/tanakh/words/ru.json')
    lexs = {l: load(f'public/rambam/words/lexicon-{l}.json') for l in ('ru', 'en')}
    lem = fr.tanakh_lemmas()
    tan = {k: v for k, v in tanakh().items() if v[1] in words and v[1] in tr}
    hal = {k: v for k, v in halacha(lexs['ru']).items() if k not in tan and (v[1] in words or v[1][:2] == 'h:' and v[1][2:] in lexs['ru'])}
    in_tan, in_all = finder(tan), finder({**hal, **tan})
    find = lambda k: in_tan(k) or in_all(k)  # Tanakh knows the prefixes and endings of its forms
    lexv = {tkey(e[0]): 'h:' + k for k, e in lexs['ru'].items()}
    def linked(k):
        """the base form of a hand-made line → (what the window shows, its id in a dictionary)"""
        r, e, base = h[k]
        if not base:
            return '', ''
        link = '' if tkey(base) in NO_LINK else LINK_TO.get(tkey(base)) or fr.link([r, base, base], lem) or lexv.get(tkey(base), '')
        own = h.get(tkey(base))  # a verb of the hand-made lines — also shown as its infinitive with ל
        inf = own[2] if own and own[2].startswith('ל') else ''
        return inf or head(link) or base, link
    def head(link):
        if link in words:
            return nfc(words[link].get('inf') or words[link]['he'])  # a verb — its infinitive with ל, as in «Мишне Тора»
        if link.startswith('h:'):
            e = lexs['ru'][link[2:]]
            return nfc(e[3] if len(e) > 3 and e[3] else e[0])
        return ''
    # a word of the hand-made lines with other prefixes: its base form, and as the meaning — the line of that form
    hfind = finder({k: ('', k, '') for k in h})
    hde, lexde = german(h)
    ru, en, de, stat, nolex = {}, {}, {}, {}, set()
    def put(k, r, e, base, link, pre='', suf='', br='', be='', g='', bg=''):
        if link.startswith('h:') and not bg:
            # «Слова ґалахи» are Russian and English only: the German meaning of the word goes into the Tanya's own file
            bg = lexde.get(link[2:], '')
            bg or nolex.add(link[2:])
        for d, t, b in ((ru, r, br), (en, e, be), (de, g, bg)):
            x = [t, base, link, pre, suf, b]
            while len(x) > 1 and not x[-1]:
                x.pop()
            d[k] = x
    for id in order():
        n = [0, 0, 0]
        for w in (x for p in portion(id) for x in p):
            k = tkey(w)
            if k in ru:
                n[0 if ru[k][0] else 1] += 1
                continue
            if k in h:
                n[0] += 1
                base, link = linked(k)
                own = h.get(tkey(h[k][2])) if h[k][2] and tkey(h[k][2]) != k else None
                put(k, h[k][0], h[k][1], base, link, br=own[0] if own else '', be=own[1] if own else '', g=hde[k], bg=hde[tkey(h[k][2])] if own else '')
                continue
            x = number(k)
            if x:
                n[0] += 1
                put(k, str(x), str(x), '', '', g=str(x))
                continue
            a = hfind(k)
            if a:
                n[1] += 1
                r, e, _ = h[a[1]]
                # the line of the word without the prefix gives both the meaning in the Tanya and the base form
                put(k, '', '', linked(a[1])[0] or nfc(re.sub('[.,:;״]', '', a[1])), linked(a[1])[1], a[0], '', r, e, bg=hde[a[1]])
                continue
            a = find(k)
            if a:
                n[1] += 1
                put(k, '', '', head(a[1]), a[1], a[0], a[2])
            else:
                n[2] += 1
        stat[id] = n
    if nolex:
        sys.exit('src/tanya/words/de/lexicon.txt: no German for ' + ', '.join(f'{k} ({lexs["ru"][k][1]})' for k in sorted(nolex)))
    return {'ru': ru, 'en': en, 'de': de}, stat
# the Tanakh namesake of the base form is another word: the window shows the line's own form and meaning
NO_LINK = {tkey(w) for w in ('שִׁכְחָה', 'נֵעוֹר', 'יְנִיקָה', 'אֵבֶר', 'חוּשׁ', 'בּוּר', 'פִּנָּה', 'כָּבוּשׁ', 'תֵּבָה', 'פֶּרֶק', 'פַּרְסָה', 'קָבַע', 'שָׁרָה', 'רוּם', 'מַאֲמָר', 'מֵצַר',
                               'חֶבֶל', 'צִמָּאוֹן', 'פֵּרֵשׁ', 'אֶמְצָעִי', 'עֲלִיָּה', 'חוֹמֶר', 'כַּד', 'עִילָּה', 'שׁוֹנִים', 'חִיּוּנִי', 'דְּפוּס', 'חֵמֶת')}
LINK_TO = {tkey('אַיִן'): '369'}  # אַיִן «нет, ничто», not «откуда» (370)

def ids(a, b):
    o = order()
    return o[o.index(a):o.index(b) + 1]

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'build':
        files, stat = build()
        t = [sum(s[i] for s in stat.values()) for i in range(3)]
        print(f'Тания, слова: перевод проекта — {t[0]}, словарное значение — {t[1]}, без перевода — {t[2]} (всего {sum(t)})')
        for l, d in files.items():
            s = json.dumps(dict(sorted(d.items())), ensure_ascii=False, separators=(',', ':')) + '\n'
            p = OUT / f'{l}.json'
            if '--check' in sys.argv:
                if not p.exists() or p.read_text() != s:
                    sys.exit(f'public/tanya/words/{l}.json is stale: python3 scripts/tanya-words.py build')
            else:
                OUT.mkdir(parents=True, exist_ok=True); p.write_text(s)
    elif cmd == 'todo':
        files, _ = build(); h, done = hand(), set()
        for id in ids(sys.argv[2], sys.argv[3]):
            print('#', id)
            for p in portion(id):
                line = []
                for w in p:
                    k = tkey(w)
                    line.append(w if k in h or k in done else f'[{w}]')
                    done.add(k)
                print(' '.join(line))
    else:
        sys.exit(__doc__)
