#!/usr/bin/env python3
"""
«Мишне Тора — глава в день» (the one-chapter-a-day Rambam cycle): texts of the chapters and the slides of the explanation.

    python3 scripts/fetch-rambam.py books                     # src/rambam/books.json — the 88 parts of the cycle (once)
    python3 scripts/fetch-rambam.py text  <from> [<to>]       # public/rambam/text/<id>.json for the chapters of these dates
    python3 scripts/fetch-rambam.py slides <id> <file.pdf>    # the presentation → rambam-slides/<id>/NN.webp (→ R2) + public/rambam/slides/<id>/slides.json
    python3 scripts/fetch-rambam.py words [ru]                # src/rambam/words/ru-*.txt → public/rambam/words/ru.json
    python3 scripts/fetch-rambam.py jastrow                   # Jastrow's dictionary (PD, from Sefaria's database dump) → .cache/jastrow.json, for `draft`
    python3 scripts/fetch-rambam.py draft <id>                # a draft for the words of a chapter: suggestions of the Tanakh dictionary — check each
    python3 scripts/fetch-rambam.py todo  [<to>]              # words of the chapters (till that date) without a translation

The cycle (src/core/rambam.ts): from Sunday 27 Nisan 5744 (29.04.1984), one chapter a day, 1017 days, then again — the order
and chapter counts as in @hebcal/learning (`mishnehTorah.json`), checked against chabad.org.

Text — Sefaria's public export: Hebrew «Torat Emet 363» (with vowel points, Public Domain), English — Eliyahu Touger,
Moznaim (CC BY-NC). Divine Names in Hebrew — as in the lessons (ה׳), like scripts/fetch-sources.py.
Slides — the project's own presentations (© niflaot.app), one WebP per page; the halachot each explains and its text are
written by hand in public/rambam/slides/<id>/slides.json (the skeleton has the halachot read from nothing — fill them).
"""
import datetime, importlib.util, json, re, subprocess, sys, tempfile, unicodedata, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOKS = ROOT / 'src' / 'rambam' / 'books.json'
TEXT = ROOT / 'public' / 'rambam' / 'text'
SLIDES = ROOT / 'public' / 'rambam' / 'slides'      # slides.json — on the site
IMAGES = ROOT / 'rambam-slides'                    # NN.webp — not on the site: rambam-slides.yml puts them in Cloudflare R2
WORDS = ROOT / 'public' / 'rambam' / 'words'
BASE = 'https://storage.googleapis.com/sefaria-export/json/Halakhah/Mishneh Torah/'
HE = 'Hebrew/Torat Emet 363.json'
EN = 'English/Mishneh Torah, trans. by Eliyahu Touger. Jerusalem, Moznaim Pub. c1986-c2007.json'
START = datetime.date(1984, 4, 29)

spec = importlib.util.spec_from_file_location('fs', ROOT / 'scripts' / 'fetch-sources.py')
fs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fs)

# the order of the cycle (the first four parts are read by verses / lists, not chapters — we keep their count)
ORDER = [("Transmission of the Oral Law", 3), ("Positive Mitzvot", 3), ("Negative Mitzvot", 3), ("Overview of Mishneh Torah Contents", 3)]

def get(url):
    with urllib.request.urlopen(urllib.parse.quote(url, safe=':/'), timeout=120) as r:
        return json.load(r)

def books():
    return json.loads(BOOKS.read_text())

def chapter_of(day):
    """(book, perek) of the cycle on this date"""
    bs = books()
    n = (day - START).days % sum(b['ch'] for b in bs)
    for b in bs:
        if n < b['ch']:
            return b, n + 1
        n -= b['ch']

def slug(name):
    return re.sub(r'[^a-z]+', '-', name.lower()).strip('-')

def cmd_books():
    """the 88 parts in the order of the cycle, with their Sefaria folder (books.json from @hebcal/learning must be at hand)"""
    src = json.loads(Path(sys.argv[2]).read_text()) if len(sys.argv) > 2 else None
    if not src:
        sys.exit('usage: books <mishnehTorah.json as {name: chapters}>')
    folders = {}
    q = urllib.parse.urlencode({'prefix': 'json/Halakhah/Mishneh Torah/', 'delimiter': '/', 'fields': 'prefixes'})
    with urllib.request.urlopen('https://storage.googleapis.com/storage/v1/b/sefaria-export/o?' + q) as r:
        for p in json.load(r)['prefixes']:
            sefer = p.split('/')[-2]
            if not sefer.startswith('Sefer'):
                continue
            q2 = urllib.parse.urlencode({'prefix': p, 'delimiter': '/', 'fields': 'prefixes'})
            with urllib.request.urlopen('https://storage.googleapis.com/storage/v1/b/sefaria-export/o?' + q2) as r2:
                for b in json.load(r2).get('prefixes', []):
                    title = b.split('/')[-2]
                    folders[title.replace('Mishneh Torah, ', '')] = sefer + '/' + title
    out = []
    for name, ch in src.items():
        out.append({'id': slug(name), 'en': name, 'ch': ch, 'path': folders.get(name)})
    BOOKS.parent.mkdir(parents=True, exist_ok=True)
    BOOKS.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print(len(out), 'parts,', sum(b['ch'] for b in out), 'days;', 'no folder:', [b['en'] for b in out if not b['path']])

def plain(s, lang):
    s = fs.clean(s, lang)
    s = re.sub(r'</?[bi]>', '', s)
    return s.replace('"', '״') if lang == 'he' else s

_cache = {}
def version(path, file):
    key = path + file
    if key not in _cache:
        _cache[key] = get(BASE + path + '/' + file)
    return _cache[key]

def cmd_text():
    a = datetime.date.fromisoformat(sys.argv[2])
    b = datetime.date.fromisoformat(sys.argv[3]) if len(sys.argv) > 3 else a
    TEXT.mkdir(parents=True, exist_ok=True)
    while a <= b:
        book, perek = chapter_of(a)
        if not book['path']:
            print(a, book['en'], perek, '— no chapters on Sefaria (lists of the mitzvot): skipped')
            a += datetime.timedelta(days=1)
            continue
        he, en = version(book['path'], HE), version(book['path'], EN)
        cid = f"{book['id']}-{perek}"
        hh = [plain(x, 'he') for x in he['text'][perek - 1]]
        ee = [plain(x, 'en') for x in en['text'][perek - 1]]
        if len(hh) != len(ee):
            print('  ! halachot: he', len(hh), 'en', len(ee))
        data = {
            'id': cid, 'book': book['id'], 'perek': perek,
            'title': {'he': (he.get('heTitle') or '').replace('משנה תורה, ', ''), 'en': book['en']},
            'he': hh, 'en': ee,
            'src': {'he': fs.meta(he), 'en': fs.meta(en)},
        }
        (TEXT / f'{cid}.json').write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
        print(a, cid, len(hh), 'halachot')
        a += datetime.timedelta(days=1)

def cmd_slides():
    cid, pdf = sys.argv[2], Path(sys.argv[3])
    out = SLIDES / cid
    out.mkdir(parents=True, exist_ok=True)
    imgs = IMAGES / cid
    imgs.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['pdfimages', '-png', str(pdf), f'{tmp}/s'], check=True)
        from PIL import Image
        pages = sorted(p for p in Path(tmp).glob('s-*.png') if Image.open(p).mode != 'L')  # the soft masks are grey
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
    size = sum(f.stat().st_size for f in imgs.glob('*.webp'))
    print(cid, len(slides), 'slides,', size // 1024, 'KB — write «hl», «title», «text» of each in', out / 'slides.json')
    print(f'then the book pages (A4 upright): npx tsx scripts/rambam-make-slides.ts {cid}')

KEEP = re.compile(r'[א-ת״׳]')
def key(word):
    """a word of the text → its key in the dictionary: letters (and ״ ׳ of abbreviations), no vowel points"""
    w = re.sub(r'[֑-ׇ]', '', word)
    w = re.sub(r'[^א-ת״׳]', '', w).strip('״')  # ״ at the edges — quotation marks of a verse; inside — an abbreviation
    return w.strip('׳') if not re.search('[א-ת]׳$', w) else w

SRC_WORDS = ROOT / 'src' / 'rambam' / 'words'
def vkey(word):
    """a word with its vowels — the key of a homograph (owner, 30.11.2026: «омонимы — разные записи»): חֵלֶב «запрещённый жир» ≠
    חָלָב «молоко», אִם «если» ≠ אֵם «мать»; no cantillation, meteg, dagesh, quotation marks (as `vocKey` in src/core/rambam.ts)"""
    w = unicodedata.normalize('NFD', word)
    return unicodedata.normalize('NFC', re.sub(r'[^א-ת\u05B0-\u05BB\u05C1\u05C2\u05C7]', '', w))

def read_words(lang):
    """src/rambam/words/<lang>-*.txt: «слово|перевод|основная форма» → {key: [translation, base form]}"""
    d = {}
    for f in sorted(SRC_WORDS.glob(f'{lang}-*.txt')):
        for n, line in enumerate(f.read_text().splitlines(), 1):
            if not line.strip() or line.startswith('#'):
                continue
            parts = line.split('|')
            if len(parts) != 3 or not parts[1].strip():
                sys.exit(f'{f.name}:{n}: «слово|перевод|основная форма» — {line}')
            k = key(parts[0])
            if k in d and vkey(parts[0]) != vkey(d[k][2]):
                k = vkey(parts[0])           # a homograph: its own entry, found by the vowels of the text
            if k in d and d[k][0] != parts[1].strip():
                print(f'  {f.name}:{n}: {k} — второй перевод, остаётся первый', file=sys.stderr)
                continue
            d[k] = [parts[1].strip(), parts[2].strip(), parts[0].strip()]
    return d

def tanakh_lemmas():
    """the Tanakh dictionary (src/tanakh/words.json, with the project's translation): vocalized form → id; letters → [ids]"""
    words = json.loads((ROOT / 'src' / 'tanakh' / 'words.json').read_text())['words']
    tr = json.loads((ROOT / 'src' / 'tanakh' / 'words' / 'ru.json').read_text())
    cant = lambda s: unicodedata.normalize('NFD', re.sub(r'[\u0591-\u05AF\u05BC\u05BD\u05C0\u05C3]', '', s))  # marks in one order: בָּשָׂר = בָּשָׂר
    voc, let = {}, {}
    for w in words:
        if w['id'] in tr and w.get('pos') != 'np' and not w.get('aram'):
            voc.setdefault(cant(w['he']), []).append((w['n'], w['id']))
            let.setdefault(key(w['he']), []).append(w['id'])
    # two words of the same spelling and vowels: the much more frequent one (עָמַד «стоять», not the rare «трястись» of Strong);
    # close in frequency (אַף «нос» / «даже») — not linked
    for v, ids in voc.items():
        ids.sort(reverse=True)
        voc[v] = ids[0][1] if len(ids) == 1 or ids[0][0] >= 5 * ids[1][0] else ''
    return cant, voc, let

def link(entry, lemmas):
    """the word's dictionary form (or the word itself) → its id in the Tanakh dictionary: the same vowels, or the only word
    with these letters; '' — not there (then the window has no «Учу / Знаю»)"""
    cant, voc, let = lemmas
    base = entry[1] or re.sub(r'[.:,;]', '', entry[2])
    # only the same vowels (the dagesh aside): by letters alone אִסּוּר «запрет» met אֵסוּר «оковы», דָּר «живёт» — דַּר «перламутр»
    if key(entry[2]) in WORD_LINK:
        return WORD_LINK[key(entry[2])]
    if vkey(base) in LINK_FIX:
        return LINK_FIX[vkey(base)]
    return '' if key(base) in NO_LINK or vkey(base) in NO_LINK_V else voc.get(cant(base), '')
NO_LINK = {'הן'}  # homographs: הֵן «они» (Рамбам) — הֵן «вот» (Танах)
# homonyms of the Tanakh dictionary — the same vowels, another word (owner, 30.11.2026: «омонимы — разные записи»):
# כָּבֵד «печень» (3516), not «тяжёлый» (3515); מְעִי «кишки» — מֵעֶה (4578), not «груда развалин»; שְׂעָרָה «волос» (8185), not «буря»
LINK_FIX = {}
WORD_LINK = {'ראש': '7219'}  # רֹאשׁ «горькая трава» (7219), not «голова»
# a Rambam word whose Tanakh namesake is another word — «Слова ґалахи»: אַשְׁפָּה «свалка» ≠ «колчан», צִיר «рассол» ≠ «посланец»,
# חֶרֶס «глина» ≠ «солнце», כְּרוּב «капуста» ≠ «крув», כַּרְפַּס «сельдерей» ≠ «полотно», גַּף «крыло», חָלָל «полость» ≠ «убитый»,
# מִנְהָג «обычай» ≠ «езда», פֶּרֶק «срок» ≠ «перекрёсток», סֶלַע «сэла» (монета) ≠ «скала», חֹמֶר (קַל וָחֹמֶר) ≠ «глина»…
NO_LINK_V = set()
# a homograph that always takes the key with its vowels, whichever of the two the text meets first — so the key of the other
# (its «Учу / Знаю» in niflaot:words) stays: נוֹלָד «нолад» (the term) — h:נוֹלָד, the verb נוֹלַד — h:נולד, as before
OWN_KEY = set()

def _link_tables():
    # אִי «не» (אִי אֶפְשָׁר) — 336, not «остров» (339)
    for he, n in (('כָּבֵד', '3516'), ('מְעִי', '4578'), ('שְׂעָרָה', '8185'), ('אִי', '336'), ('תּוֹר', '8449'),
                  ('נִיר', '5215'), ('שִׁשָּׁה', '8337')):  # «вспаханная земля», not «светильник»; «шесть», not «отделить шестую часть»
        LINK_FIX[vkey(he)] = n
    # שָׁעָה «час», קָבַע «установить», פָּרַע «уплатить» — не 8159 «обратить взор», 6906 «обирать», 6544 «распустить» (vows-3, 4)
    NO_LINK_V.update(vkey(w) for w in ('שָׁעָה', 'קָבַע', 'פָּרַע', 'אַשְׁפָּה', 'אֵבֶר', 'צִיר', 'פֶּרֶךְ', 'כְּרוּב', 'כַּרְפַּס', 'חֶרֶס', 'כֶּבֶשׁ', 'שְׁבוּת', 'בִּי',
        'פֶּרֶץ', 'סֶלַע', 'גַּף', 'חָלָל', 'מִנְהָג', 'פֶּרֶק', 'פְּסִיל', 'מַפֶּלֶת', 'רְעִי', 'חֹמֶר', 'פָּרָשָׁה',
        'לוֹט', 'מָנוֹחַ', 'גִּלְגָּל', 'אֹדֶם',
        'מַפָּץ', 'גָּבָה', 'חֹמֶשׁ', 'נִגְאַל', 'רְעִיָּה', 'פָּחַת',  # «Арахин»: «циновка», «быть выкупленным», «выпас» — не «разрушение», «оскверниться», «подруга»
        'סַפִּיר', 'טֹפַח', 'חָרִיץ', 'יְנִיקָה',  # «Килаим»: «сапир» и «чина» (бобовые), «ров», «питание из земли» — не «сапфир», «ладонь», «кусок сыра», «побег»
        'שָׁרָה', 'הֶאֱהִיל', 'פָּרַשׁ'))  # имена и «краснота» («Назир» 1–3) — не «покров», «покой», «колесо», «рубин»; «вымочить», «накрыть собой», «отойти» («Назир» 5) — не «ряд», «сиять», «ужалить»
    OWN_KEY.update(vkey(w) for w in ('גָּבָה', 'רְאָיָה', 'חַמָּר', 'נוֹלָד', 'עֵסֶק', 'קָנוּי', 'מֶחֱצָה', 'עֲשָׂרָה',
        'מְעֹרָב', 'מַפֹּלֶת', 'יָבַשׁ'))  # «смешанный», «бросок», «высыхать» — рядом с מַעֲרָב, מַפֶּלֶת, יִבֵּשׁ

OSHB = ROOT / '.cache' / 'oshb'
def spell(s):
    """a vocalized form compared «in any spelling»: no cantillation, meteg, dagesh, rafe; full and defective spelling alike
    (כּוֹכָב = כֹּכָב, מִילָה = מִלָה, קוּם = קֻם); final letters = ordinary"""
    s = unicodedata.normalize('NFD', s)
    s = re.sub(r'[֑-ּֽֿ֯׀׃-׆]', '', s)
    s = s.replace('וֹ', 'ֹ').replace('וֻ', 'ֻ').replace('וּ', 'ֻ')
    s = re.sub('ֹו(?![ְ-ֻ])', 'ֹ', s)
    s = re.sub('([ִֵ])י(?![ְ-ֻ])', r'\1', s)
    s = s.replace('ֲ', 'ַ').replace('ֱ', 'ֶ').replace('ֳ', 'ָ')  # hataf = full vowel
    return s.translate(str.maketrans('ךםןףץ', 'כמנפצ')).replace('־', '')

def tanakh_forms():
    """every form of the whole Tanakh (OSHB: python3 scripts/fetch-words.py fetch), prefixes cut off, and every Strong
    headword used in it — compared by `spell`; None without the cache"""
    if not (OSHB / 'wlc').exists():
        return None
    forms = set()
    used = set()
    for f in (OSHB / 'wlc').glob('*.xml'):
        for m in re.finditer(r'<w lemma="([^"]*)"[^>]*>([^<]*)</w>', f.read_text(encoding='utf-8')):
            lem, segs = m[1].split('/'), m[2].split('/')
            forms.add(spell(m[2].replace('/', '')))  # the whole word as it stands: לִי, וְאִם, מִפְּנֵי
            for l, s in zip(lem, segs):
                n = re.match(r'(\d+)', l.strip())
                if n:  # the word itself (b, c, d, l… — prefix letters)
                    forms.add(spell(s))
                    used.add(n[1])
    heads = (OSHB / 'HebrewStrong.xml').read_text(encoding='utf-8')
    for m in re.finditer(r'<entry id="H(\d+)">\s*<w[^>]*>([^<]*)</w>', heads):
        if m[1] in used:
            forms.add(spell(m[2]))
    return forms

def in_tanakh(he, forms):
    """the dictionary form is in Tanakh in any form: the same form, or a form of the same word (its Strong headword);
    a phrase (עוֹבֵד כּוֹכָבִים) — a coinage of halachah, not marked"""
    if len(he.split()) != 1:
        return False
    w = spell(re.sub(r'[.:,;]', '', he))
    # and without one or two prefix letters (וְהַ, בְּ, שֶׁ…): the word itself is in Tanakh
    cands = [w]
    for _ in range(2):
        m = re.match(r'([והבלמכש])([\u05B0-\u05BB]*)(.+)', cands[-1])
        if not m or len(re.sub(r'[^א-ת]', '', m[3])) < 2:
            break
        cands.append(m[3])
    return any(c in forms for c in cands)

_HI = None
def infinitive_rules():
    """scripts/hebrew_infinitive.py — the rules of the Tanakh dictionary"""
    global _HI
    if _HI is None:
        sys.path.insert(0, str(ROOT / 'scripts'))
        import hebrew_infinitive
        _HI = hebrew_infinitive
    return _HI

# the dictionary infinitive of a «Мишне Тора» verb (owner, 30.11.2026: «основная форма — в инфинитиве, не прошедшее время»)
INF_MT = {  # forms the rules can't tell apart: assimilated / doubled roots, hiphil that looks like hitpael, Mishnaic niphal
    'נִמַּק': 'לְהִמַּק', 'נִדַּח': 'לְהִדַּח', 'נִדּוֹךְ': 'לְהִדּוֹךְ', 'נִמּוֹחַ': 'לְהִמּוֹחַ', 'נִתּוֹסֵף': 'לְהִתּוֹסֵף',
    'נִדַּלְדֵּל': 'לְהִדַּלְדֵּל', 'הִתְרָה': 'לְהַתְרוֹת', 'נִתְפַּח': 'לְהִתָּפַח', 'נִתְפַּשׂ': 'לְהִתָּפֵשׂ', 'הִלֵּךְ': 'לְהַלֵּךְ', 'נוֹדַע': 'לְהִוָּדַע',
    'צָנַן': 'לִצְנֹן', 'שָׁע': 'לָשׁוּעַ', 'בָּא': 'לָבוֹא', 'נַעֲשָׂה': 'לְהֵעָשׂוֹת', 'נִסְתַּם': 'לְהִסָּתֵם', 'עוֹפֵף': 'לְעוֹפֵף',
}
# verb-shaped nouns and particles (their translation has «-ть»: «суть», «смерть», «печь»)
NOT_VERB = {'וִיהִי', 'אֵלּוּ', 'מִיתָה', 'מִעוּט', 'תִּשְׁעָה', 'מִקְצָת', 'עִקָּר', 'לֵחָה', 'דִּבּוּר', 'הֶקֵּף', 'סִיד', 'פִּיחַ',
            'כִּבְשָׁן', 'רִחוּק', 'שׁוֹגֵג', 'לַיִל', 'חָלָל', 'פִּשּׁוּט', 'עִשָּׂרוֹן'}
NITP = re.compile('^נִ(תְ|שְׁתַּ|שְׂתַּ|סְתַּ|צְטַ|צְטָ|זְדַּ|תּ)')

def mt_infinitive(he):
    """הִפְעִיל, הִתְפַּעֵל, פִּעֵל — from the headword; נִתְפַּעֵל (Mishnaic) — as הִתְפַּעֵל; נִפְעַל — לְהִכָּנֵס; קַל — לַחְזֹר,
    hollow לָשׁוּב, ל"ה לִשְׁהוֹת; הָפְעַל (הֻזְכַּר) — none: its infinitive is not in use"""
    hi = infinitive_rules()
    he = hi.nfc(he)
    if he in INF_MT:
        return INF_MT[he]
    cl = hi.clusters(he)
    if len(cl) < 2 or ' ' in he or he.startswith(('הֻ', 'הוּ')):
        return ''
    v0, b0, v1 = hi.vow(cl[0]), hi.base(cl[0]), hi.vow(cl[1])
    if he in NOT_VERB:
        return ''
    if re.match('^ל[\u05B0-\u05BB]', he) and len(cl) >= 3:                # the dictionary form is the infinitive itself: לָצוּד
        return he
    if NITP.match(he):
        return hi.from_head('ה' + he[1:], 'hitp')
    if re.match('^הִ(שְׁתַּ|שְׂתַּ|סְתַּ|צְטַ|צְטָ|זְדַּ)', he) or (
            b0 == 'ה' and v0 == hi.HI and hi.base(cl[1]) == 'ת' and hi.SH in cl[1][1] and len(cl) > 2 and hi.vow(cl[2]) != hi.HI):
        return hi.from_head(he, 'hitp')                                       # הִתְכַּוֵּן; הִתְפִּיס — הִפְעִיל
    if b0 == 'ה' and (v0 in (hi.HI, hi.SG, hi.TS) or he.startswith('הוֹ')):
        return hi.from_head(he, 'hiph')
    if b0 == 'נ' and he.startswith('נוֹ'):                                   # נוֹלַד → לְהִוָּלֵד
        return hi.niph(['י'] + [hi.base(c) for c in cl[1:] if not (hi.base(c) == 'ו' and hi.vow(c) == hi.HL)], he)
    if b0 == 'נ' and v0 in (hi.HI, hi.SG) and (not v1 or v1 in (hi.HP, hi.HS) or hi.SH in cl[1][1]):
        r = hi.root_letters({'he': hi.join(cl[1:])})
        return hi.niph(r, he) if len(r) == 3 else ''                          # נִכְנַס → לְהִכָּנֵס
    if b0 == 'נ' and v0 == hi.HI and v1 in (hi.PT, hi.QM) and len(cl) == 3:
        return hi.niph(['נ'] + [hi.base(c) for c in cl[1:]], he)             # נִתַּק → לְהִנָּתֵק, נִחַם → לְהִנָּחֵם
    if v0 in (hi.HI, hi.TS, hi.PT) and len(cl) >= 3 and v0 != hi.PT:
        return hi.piel(he)                                                    # דִּבֵּר → לְדַבֵּר
    if len(cl) == 2 and v0 in (hi.QM, hi.TS):                                 # שָׁב → לָשׁוּב, מֵת → לָמוּת
        dot = lambda c: c[0] + (hi.SND if hi.SND in c[1] else hi.SHD) if hi.base(c) == 'ש' else hi.base(c)
        return hi.qal([dot(cl[0]), 'ו', dot(cl[1])], he)
    if len(cl) == 3 and v0 == hi.QM and v1 in (hi.PT, hi.QM):
        return hi.qal(hi.root_letters({'he': he}), he)                       # חָזַר → לַחְזֹר, לָקָה → לִלְקוֹת
    return ''

def cmd_words():
    """the project's dictionary → public/rambam/words/<lang>.json (what the page loads)"""
    lang = sys.argv[2] if len(sys.argv) > 2 else 'ru'
    d = read_words('ru')
    # other languages (owner, 02.12.2026: «давай английский»): the same words, bases and links as Russian — the dictionary is one;
    # <lang>-*.txt give only «слово|перевод» of each line of ru-*.txt, lexicon-<lang>.txt — «ключ|значение» of each «Слово ґалахи»
    tr_of, lex_tr = {}, {}
    if lang != 'ru':
        for f in sorted(SRC_WORDS.glob(f'{lang}-*.txt')):
            for n, line in enumerate(f.read_text().splitlines(), 1):
                if line.strip() and not line.startswith('#'):
                    w, t = line.split('|')
                    tr_of[w.strip()] = t.strip()
        for line in (SRC_WORDS / f'lexicon-{lang}.txt').read_text().splitlines():
            if line.strip() and not line.startswith('#'):
                k, t = line.split('|')
                lex_tr[k.strip()] = t.strip()
        lost = [e[2] for e in d.values() if e[2] not in tr_of]
        if lost:
            sys.exit(f'{lang}: no translation of {len(lost)} words of ru-*.txt, e.g. ' + ' '.join(lost[:10]))
        for e in d.values():
            e[0] = tr_of[e[2]]
    lemmas = tanakh_lemmas()
    _link_tables()
    # «Словарь ґалахи»: the dictionary forms that the Tanakh dictionary hasn't — their general meaning from lexicon-<lang>.txt,
    # or the translation of the form itself where it stands in the text unchanged
    gloss, glossv = {}, {}
    for line in (SRC_WORDS / 'lexicon-ru.txt').read_text().splitlines():
        if line.strip() and not line.startswith('#'):
            he, t = line.split('|')
            gloss.setdefault(key(he), []).append([he.strip(), t.strip()])
            glossv[vkey(he)] = [he.strip(), t.strip()]
    # by the vowels, not the letters: homonyms (אָסוּר «запрещённый» / אִסּוּר «запрет») are different words
    bases = {}
    out, lexicon, missing, seen_as = {}, {}, [], {}  # seen_as: the forms of the text of each dictionary form
    for k, e in d.items():
        s = link(e, lemmas)
        missing_ok = False
        if not s:
            base = e[1] or re.sub(r'[.:,;]', '', e[2])
            lk = key(base)
            own = d.get(vkey(base)) if vkey(base) in d else (d[lk] if lk in d and vkey(d[lk][2]) == vkey(base) else None)
            g = glossv.get(vkey(base)) or ([base, own[0]] if own and not own[1] else None)
            if g and ((lk in lexicon and vkey(lexicon[lk][0]) != vkey(g[0])) or vkey(g[0]) in OWN_KEY):
                lk = vkey(g[0])              # two dictionary forms of the same letters — two entries of «Слова ґалахи»
            # not a dictionary form: a fragment of a verse reference «(א», a number «כא)», a word without vowels (וכו׳)
            if g and (re.search(r'[()]', g[0]) or not re.search('[\u05B0-\u05BC]', g[0])):
                g = None
                missing_ok = True
            else:
                missing_ok = False
            if g:
                lexicon[lk] = g
                seen_as.setdefault(lk, []).append(re.sub(r'[.:,;]', '', e[2]))
                s = 'h:' + lk
            elif not missing_ok:
                missing.append(base)
        # a fragment of a reference or a word without vowels: translated in its place, not a dictionary word — '' marks it
        bases[k] = e[1] or re.sub(r'[.:,;]', '', e[2])
        out[k] = [e[0], e[1], s] if s else ([e[0], e[1], ''] if missing_ok else ([e[0], e[1]] if e[1] else [e[0]]))
    ru_mean = {}                         # what is a verb — by the Russian meaning, the one `is_verb_translation` knows
    if lang != 'ru':
        lost = [k for k in lexicon if k not in lex_tr]
        if lost:
            sys.exit(f'lexicon-{lang}.txt: no meaning of {len(lost)} forms, e.g. ' + ' '.join(lost[:10]))
        for k, g in lexicon.items():
            ru_mean[k] = g[1]
            g[1] = lex_tr[k]
        glossv = {}                      # a Tanakh verb: its meaning from the Tanakh dictionary of this language
    # terms of halachah — one short line (owner, 24.11.2026: «термины ґалахи надо объяснять лаконично»): by the word's
    # dictionary form or the word itself; the window over a word shows «name — what it means»
    terms = {}
    cant = lemmas[0]
    tf = SRC_WORDS / f'terms-{lang}.txt'
    for line in (tf.read_text().splitlines() if tf.exists() else []):
        if line.strip() and not line.startswith('#'):
            he, name, what = line.split('|')
            terms[cant(he.strip())] = [key(he), name.strip(), what.strip()]
    # by vowels, not letters: חֵלֶב «запрещённый жир» ≠ חָלָב «молоко», טַעַם «вкус» ≠ טָעַם «попробовать»
    def clusters(w):
        return re.findall(r'[\u05D0-\u05EA][\u0591-\u05C7]*', w)
    term_of = {}
    for k, e in d.items():
        word = cant(re.sub(r'[.:,;״]', '', e[2]))
        cs = clusters(word)
        # the dictionary form, the word, the word without one or two prefix letters (וְנוֹלָד → נוֹלָד)
        cands = [cant(e[1]) if e[1] else '', word] + [''.join(cs[n:]) for n in (1, 2) if len(cs) - n >= 2 and all(c[0] in 'והבלמכש' for c in cs[:n])]
        for c in cands:
            if c in terms:
                term_of[k] = terms[c][0]
                break
    terms = {v[0]: v[1:] for v in terms.values()}
    # the dictionary form of a verb — its infinitive with ל, as in the Tanakh dictionary (owner, 30.11.2026: «основная форма —
    # в инфинитиве, а не глагол прошедшего времени»): the Tanakh word's `inf`, a halachah verb — by `mt_infinitive`
    hi = infinitive_rules()
    tinf = {w['id']: w['inf'] for w in json.loads((ROOT / 'src' / 'tanakh' / 'words.json').read_text())['words'] if w.get('inf')}
    hinf = {lk: f for lk, g in lexicon.items() if hi.is_verb_translation(ru_mean.get(lk, g[1])) and (f := mt_infinitive(g[0]))}
    # and its translation — the dictionary meaning, an infinitive too (owner, 30.11.2026: «все слова и на иврите, и на других языках —
    # в инфинитиве: не „вернулся“, а „возвращаться“»): a halachah verb — lexicon-<lang>.txt, a Tanakh verb — src/tanakh/words/<lang>.json
    ttr = json.loads((ROOT / 'src' / 'tanakh' / 'words' / f'{lang}.json').read_text())
    for v in out.values():
        h = len(v) > 2 and v[2].startswith('h:')
        f = (hinf.get(v[2][2:]) if h else tinf.get(v[2])) if len(v) > 2 and v[2] else None
        if f:
            v[1] = f
    # the translation in the window — the dictionary meaning in its normal form (owner, 30.11.2026: «словарь должен быть правильным и
    # единообразным»): a verb — the infinitive, an adjective — masculine singular, a noun — the nominative; the reader puts it into the
    # form of the text himself. «Слова ґалахи» — always (lexicon-<lang>.txt is written so); a word of the Tanakh dictionary — only a verb:
    # a noun's Tanakh meaning is often not the halachic one (טְהוֹרָה «кошерная», not «чистая»; בָּשָׂר «мясо», not «плоть»)
    for wk, v in out.items():
        if len(v) > 2 and v[2]:
            # a verb of the Tanakh dictionary: its halachic sense, where lexicon-<lang>.txt gives one (אָסַר «запрещать», not «связать»)
            g = lexicon[v[2][2:]][1] if v[2].startswith('h:') else (
                ((glossv.get(vkey(bases[wk]), [0, 0])[1] or ttr.get(v[2])) if v[2] in tinf else None))
            # owner, 02.12.2026: the window shows both — the translation of the form in the text (v[0], from ru-*.txt) and, opposite
            # the dictionary form, its own meaning (fourth element); before, v[0] was replaced and «и придавит» became «надавить» twice
            if g:
                v[3:] = [g]
    print(f'  infinitives: {sum(1 for v in out.values() if len(v) > 2 and v[1].startswith("ל") and (v[2] in tinf or v[2][2:] in hinf))} words', file=sys.stderr)
    WORDS.mkdir(parents=True, exist_ok=True)
    (WORDS / f'{lang}.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    (WORDS / f'terms-{lang}.json').write_text(json.dumps({'t': terms, 'w': term_of}, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'  terms: {len(terms)}, words that show one: {len(term_of)}', file=sys.stderr)
    # «есть в Танахе в любой форме» (owner, 29.11.2026: «в словаре возле слова — книжечка, если есть в Танахе в любой форме»):
    # [he, translation, 1]; without the OSHB cache — the marks of the file as it was
    forms = tanakh_forms()
    old = {}
    if forms is None:
        print('  no .cache/oshb (python3 scripts/fetch-words.py fetch) — the «in Tanakh» marks are kept as they were', file=sys.stderr)
        for name in (lang, 'ru'):                         # a new language has no file yet: the marks are those of Russian
            try:
                old = json.loads((WORDS / f'lexicon-{name}.json').read_text())
                break
            except FileNotFoundError:
                pass
    for k, g in lexicon.items():
        # a verb's dictionary form is its infinitive — «in Tanakh in any form» is asked of the forms the text has too
        if (any(in_tanakh(f, forms) for f in [g[0], *(seen_as.get(k, []) if k in hinf else [])]) if forms is not None else bool(old.get(k, [0, 0, 0])[2:3] and old.get(k, [0, 0, 0])[2])):
            g.append(1)
        if k in hinf:                                     # [headword, translation, in Tanakh 0 / 1, infinitive]
            g[2:] = [g[2] if len(g) > 2 else 0, hinf[k]]
    print(f'  «Словарь ґалахи»: {sum(len(g) > 2 and g[2] == 1 for g in lexicon.values())} of {len(lexicon)} are in Tanakh in some form', file=sys.stderr)
    (WORDS / f'lexicon-{lang}.json').write_text(json.dumps(lexicon, ensure_ascii=False, separators=(',', ':')) + '\n')
    tanakh = sum(len(v) == 3 and bool(v[2]) and not v[2].startswith('h:') for v in out.values())
    print(lang, len(out), 'words;', tanakh, 'in the Tanakh dictionary («Мои слова»),', len(out) - tanakh - len(missing), 'in «Словарь ґалахи»',
          f'({len(lexicon)} dictionary forms)')
    if missing:
        print('  no general meaning — add to lexicon-%s.txt:' % lang, ' '.join(sorted(set(missing))))

PRE = sorted({a + b for a in ['', 'ו'] for b in ['', 'ה', 'ב', 'ל', 'מ', 'כ', 'ש', 'שה', 'שב', 'של', 'שמ', 'מה', 'כש', 'מש', 'כה', 'לה']}, key=len, reverse=True)
SUF = ['', 'ים', 'ות', 'ה', 'ת', 'ו', 'ם', 'ן', 'י', 'ך', 'נו', 'יו', 'יה', 'הם', 'הן', 'יהם', 'יהן', 'כם', 'תי', 'תם', 'ין']
# Jastrow, «A Dictionary of the Targumim, the Talmud Babli and Yerushalmi, and the Midrashic Literature» (1903, Public Domain) —
# the dictionary of the language of the Sages, the Rambam's Hebrew. Sefaria keeps its dictionaries in the database, not in the text
# export: `jastrow` streams their public dump (≈ 2.7 GB, nothing of it is kept but the dictionary) and writes .cache/jastrow.json —
# [headword, English gloss, morphology]. Only a hint for `draft` (its dictionary form and meaning): the translation is the project's own.
JASTROW = ROOT / '.cache' / 'jastrow.json'
DUMP = 'https://storage.googleapis.com/sefaria-mongo-backup/dump_small.tar.gz'

def bson_docs(data):
    """a minimal BSON reader (no pymongo): the types a Sefaria collection has"""
    import struct
    def cstr(i):
        j = data.index(b'\0', i)
        return data[i:j].decode('utf-8', 'replace'), j + 1
    def doc(i, arr=False):
        n = struct.unpack_from('<i', data, i)[0]
        end, i, out = i + n - 1, i + 4, ([] if arr else {})
        while i < end:
            t = data[i]; name, i = cstr(i + 1)
            if t == 1: v = struct.unpack_from('<d', data, i)[0]; i += 8
            elif t == 2:
                ln = struct.unpack_from('<i', data, i)[0]; v = data[i + 4:i + 3 + ln].decode('utf-8', 'replace'); i += 4 + ln
            elif t in (3, 4): v, i = doc(i, t == 4)
            elif t == 5: ln = struct.unpack_from('<i', data, i)[0]; v = None; i += 5 + ln
            elif t == 7: v = data[i:i + 12].hex(); i += 12
            elif t == 8: v = bool(data[i]); i += 1
            elif t in (9, 17, 18): v = struct.unpack_from('<q', data, i)[0]; i += 8
            elif t in (10, 6): v = None
            elif t == 16: v = struct.unpack_from('<i', data, i)[0]; i += 4
            else: raise ValueError(f'BSON type {t}')
            if arr: out.append(v)
            else: out[name] = v
        return out, end + 1
    i = 0
    while i < len(data):
        d, i = doc(i)
        yield d

def gloss_of(e):
    """the English meaning: the italic words of the first senses (Jastrow sets the gloss in italics), not the references"""
    out = []
    for sense in (e.get('content') or {}).get('senses') or []:
        for m in re.finditer(r'<i>(.*?)</i>', sense.get('definition') or ''):
            g = re.sub(r'<[^>]+>', '', m[1]).strip(' ,;.')
            # not the transliterations (v’shaḥaṭ, ăluntith) and the grammar marks (Pi, Part. pass) Jastrow also sets in italics
            if (g and not re.search('[א-תăḥṭṣšēāīōūʿ’]', g) and g not in out
                    and not re.fullmatch(r'(?:Pi|Pa|Pe|Pu|Hif|Hof|Nif|Af|Pl|Fem|Part\.?(?: pass)?|(?:Hith|Ith|Nith)p\w*|Sing|do|do not)\.?', g)):
                out.append(g)
        if sum(map(len, out)) > 70:
            break
    if not out:  # a pointer: «v. אִכּוּם», «same»
        d = re.sub(r'<[^>]+>', '', ((e.get('content') or {}).get('senses') or [{}])[0].get('definition') or '')
        m = re.search(r'\b(?:v\.|same as)\s*([א-תְ-ׇ׳"]+)', d)
        if m:
            out.append('см. ' + m[1])
    return '; '.join(out)[:110]

def cmd_jastrow():
    import tarfile
    print('streaming the Sefaria database dump (≈ 2.7 GB) — the dictionaries only…', file=sys.stderr)
    data = None
    with urllib.request.urlopen(DUMP) as r, tarfile.open(fileobj=r, mode='r|gz') as tar:
        for m in tar:
            if m.name.endswith('/lexicon_entry.bson'):
                data = tar.extractfile(m).read()
                break
    if data is None:
        sys.exit('no lexicon_entry.bson in the dump')
    out = []
    for e in bson_docs(data):
        if e.get('parent_lexicon') == 'Jastrow Dictionary' and isinstance(e.get('headword'), str):
            hw = re.sub(r'\s*(?:[IVX]+|[¹²³⁴⁵])$|^\*', '', e['headword']).strip()
            out.append([hw, gloss_of(e), ((e.get('content') or {}).get('morphology') or '').strip()])
    JASTROW.parent.mkdir(exist_ok=True)
    JASTROW.write_text(json.dumps(out, ensure_ascii=False))
    print(len(out), 'Jastrow entries →', JASTROW.relative_to(ROOT), file=sys.stderr)

def jastrow_index():
    """consonants (final letters = ordinary) → [(headword, gloss, morphology)]; {} without the cache. A pointer («см. שהי») takes
    the gloss of the entry it points to"""
    if not JASTROW.exists():
        return {}
    fin = str.maketrans('ךםןףץ', 'כמנפצ')
    cons = lambda w: re.sub(r'[^א-ת]', '', w).translate(fin)
    rows = json.loads(JASTROW.read_text())
    idx = {}
    for hw, g, mo in rows:
        if '"' in hw or '״' in hw:          # the names of letters (ה"י), abbreviations — not words
            continue
        for part in hw.split(','):
            c = cons(part)
            if len(c) >= 2:
                e = [part.strip(), g, mo]
                idx.setdefault(c, []).append(e)
                d = c[0] + re.sub('[וי]', '', c[1:])   # Jastrow writes in full (טְרֵיפָה), the text often not: by the defective letters too
                if d != c and len(d) >= 2:
                    idx.setdefault('~' + d, []).append(e)
    for es in idx.values():
        for e in es:
            if e[1].startswith('см. ') and ': ' not in e[1]:   # an entry stands under two keys — once
                to = [x for x in idx.get(cons(e[1][4:]), []) if x[1] and not x[1].startswith('см. ')]
                e[1] = f'{e[1]}: {to[0][1]}' if to else ''
    return idx

# the vowel a prefix letter takes (שֶׁ, מִ / מֵ, וְ / וּ / וַ…): another vowel — the letter is the word's own (בָּדַק, שָׁחַט, מֻתָּר)
PREFIX_VOWELS = {'ו': 'ְִֵֶַָּ', 'ה': 'ֶַָ', 'ב': 'ְִֶַָ', 'כ': 'ְִֶַָ', 'ל': 'ְִֵֶַָ', 'מ': 'ִֵ', 'ש': 'ֶַ'}

BINYAN = re.compile(r'^(?:(?:Pi|Pa|Hif|Hof|Nif|Nithpa|Hithpa|Ithpa|Af|Ithpe|Pe|Pu|Ithpol|Pol|Hithpol|Shaf)\.?;\s*)+')

def jastrow_hint(word, idx, weak=False):
    """Jastrow's entries for a word of the text (vocalized): the word, without prefix letters and endings, a verb without
    the letters of its binyan (לְהַגִּיעַ → נגע); the same vowels first, then the longest match — a hint, often more than one"""
    fin = str.maketrans('ךםןףץ', 'כמנפצ')
    cl = re.findall(r'[א-ת][^א-ת]*', unicodedata.normalize('NFD', re.sub(r'[.:,;״]', '', word)))
    kk = ''.join(c[0] for c in cl).translate(fin)
    cands = {}
    mapiq = bool(cl) and cl[-1][0] == 'ה' and '\u05BC' in cl[-1]   # הּ — «её», an ending, not a letter of the word
    for p in PRE:
        if not kk.startswith(p) or any(not set(cl[i][1:]) & set(PREFIX_VOWELS[c]) for i, c in enumerate(p)):
            continue
        r = kk[len(p):]
        for s in SUF:
            if s and not r.endswith(s) or len(r) - len(s) < 2 or (mapiq and not s):
                continue
            st = r[:len(r) - len(s)] if s else r
            rem = unicodedata.normalize('NFC', ''.join(cl[len(p):len(cl) - len(s)]))
            # מִצְוַת → מִצְוָה; a word written in full without its ו
            vs = [(st, 0)] + ([(st + 'ה', 0 if s in ('ת', 'ות') else 3)] if s else []) + ([(st.replace('ו', ''), 1)] if len(st) > 3 and 'ו' in st else [])
            for v, pen in vs:
                for b in ('', 'הת', 'נת', 'ה', 'נ', 'י', 'ת', 'מ'):
                    if not v.startswith(b) or len(v) - len(b) < 2:
                        continue
                    w = v[len(b):]
                    xs = {(w, 0)}
                    if weak:
                        xs.add(('~' + w[0] + re.sub('[וי]', '', w[1:]), 3))
                    if weak and len(w) == 2:
                        xs |= {('נ' + w, 3), ('י' + w, 3), (w[0] + 'ו' + w[1], 3)}  # נ / י of the root fell: יִטֹּל → נטל, הִגִּיעַ → נגע; קָם → קום
                    for x, pen2 in xs:
                        for e in idx.get(x, []):
                            if not e[1]:
                                continue
                            if x in ('יה', 'יהוה', '~יה', '~יהה'):   # Names — never a hint
                                continue
                            n = len(x.lstrip('~'))
                            # a cut prefix letter costs most (מִצְוַת — מִצְוָה, not מִ + צְוַת)
                            sc = n * 3 - 3 * len(p) - len(s) - 2 * len(b) - pen - pen2 - (4 if n == 2 and (p or s or b) else 0)
                            if not b and pen2 <= 3 and not (pen2 == 3 and not x.startswith('~')):
                                # the same vowels letter by letter (מִצְוַת is מִצְוָה, not מַצּוּת), the very form — more
                                sc += 2 * sum(a == c and len(a) > 1 for a, c in zip(re.findall(r'[א-ת][^א-ת]*', spell(e[0])), re.findall(r'[א-ת][^א-ת]*', spell(rem))))
                                if not pen and spell(e[0]) == spell(rem):
                                    sc += 2
                            if sc > cands.get(e[0], (-99,))[0]:
                                cands[e[0]] = (sc, e)
    if not cands and not weak:   # nothing as written — by the defective letters and the weak letters of a root
        return jastrow_hint(word, idx, True)
    out = []
    for _, e in sorted(cands.values(), key=lambda c: -c[0])[:2]:
        g = BINYAN.sub('', e[1])
        out.append(f'{e[0]}{f" ({e[2]})" if e[2] else ""} — {g}')
    return out

def cmd_draft():
    """the words of a chapter without a translation, with a suggestion from the Tanakh dictionary (prefixes and endings cut
    by letters — often wrong: כַּמָּה «томиться», תַּעֲרֹבֶת «заложник»): a draft to check word by word, never to use as is;
    above a word — «# Ястров: …», Jastrow's dictionary form and English meaning (`jastrow` first), a comment line of ru-*.txt"""
    cid = sys.argv[2]
    d = read_words('ru')
    words = json.loads((ROOT / 'src' / 'tanakh' / 'words.json').read_text())['words']
    tr = json.loads((ROOT / 'src' / 'tanakh' / 'words' / 'ru.json').read_text())
    fin = str.maketrans('ךםןףץ', 'כמנפצ')
    lem = {}
    for i, w in enumerate(words):
        if w['id'] in tr and not w.get('aram'):
            lem.setdefault(key(w['he']).translate(fin), (i, w))
    seen = set()
    jidx = jastrow_index()
    if not jidx:
        print('  no .cache/jastrow.json (python3 scripts/fetch-rambam.py jastrow) — without Jastrow', file=sys.stderr)
    for h in json.loads((TEXT / f'{cid}.json').read_text())['he']:
        for raw in h.split():
            k = key(raw)
            if not k or k in d or k in seen:
                continue
            seen.add(k)
            best = None
            kk = k.translate(fin)
            for p in PRE:
                if not kk.startswith(p):
                    continue
                r = kk[len(p):]
                for s in SUF:
                    if s and not r.endswith(s):
                        continue
                    st = r[:len(r) - len(s)] if s else r
                    for v in (st, st + 'ה' if s else None):
                        if v and len(v) >= 2 and v in lem:
                            i, w = lem[v]
                            sc = (len(v) * 2 - len(s), -i)
                            if not best or sc > best[0]:
                                best = (sc, w)
            word = re.sub(r'[.:,;]', '', raw)
            for j in jastrow_hint(raw, jidx):
                print(f'# Ястров: {j}')
            print(f'{word}|{tr[best[1]["id"]] if best else ""}|{best[1]["he"] if best else ""}')

def cmd_todo():
    lang = 'ru'
    upto = sys.argv[2] if len(sys.argv) > 2 else None
    d = read_words(lang)
    miss = {}
    days = []
    if upto:
        a, b = datetime.date.today(), datetime.date.fromisoformat(upto)
        while a <= b:
            book, perek = chapter_of(a)
            days.append(f"{book['id']}-{perek}")
            a += datetime.timedelta(days=1)
    for f in sorted(TEXT.glob('*.json')):
        if upto and f.stem not in days:
            continue
        for h in json.loads(f.read_text())['he']:
            for w in h.split():
                k = key(w)
                if k and k not in d:
                    miss.setdefault(k, (w, f.stem))
    for k, (w, c) in miss.items():
        print(k, w, c, sep='\t')
    print(len(miss), 'words without a translation', file=sys.stderr)

if __name__ == '__main__':
    {'books': cmd_books, 'text': cmd_text, 'slides': cmd_slides, 'words': cmd_words, 'jastrow': cmd_jastrow, 'draft': cmd_draft, 'todo': cmd_todo}[sys.argv[1]]()
