#!/usr/bin/env python3
"""
Короткое видео «Мишлей» (Shorts / Reels, 1080×1920, до 3 минут): отрывок из 5–9 стихов; каждый стих на иврите звучит
два раза — сначала целиком, потом медленнее со светящимся словом, — затем перевод. Фон — пергамент Нифлаот, не чёрный.
Мишлей заранее делится на 128 отрывков (глава — на равные части, ≈ 2–2,5 мин; `--plan` — показать).

ИИ только озвучивает: стих и английский перевод — из данных сайта (public/tanakh/*.json, Мишлей целиком),
русский / немецкий перевод — из scripts/data/mishlei-<lang>.json; голос — Gemini TTS, как «Слушать»
(модели и голос Charon — assistant/src/tts.ts), ключ — секрет GEMINI_API_KEY. Перевода стиха в файле нет —
Gemini переводит его один раз (правила docs/TRANSLATION-GUIDE.md), перевод печатается в лог: его можно
проверить и добавить в файл.

  python3 scripts/mishlei-video.py --refs 3:1-7               # отрывок одним видео (длинное — на части до 3 минут)
  python3 scripts/mishlei-video.py --refs 3:6 --each          # каждый стих — своим видео
  python3 scripts/mishlei-video.py --daily 1                  # отрывок дня (по порядку, с 1:1)
  python3 scripts/mishlei-video.py --refs 3:6 --tts none      # без голоса — проверить вид
  ... --upload public                                          # и сразу на YouTube (YOUTUBE_* секреты)

Нужно: Python 3 с Pillow (с libraqm — иврит справа налево) и numpy, ffmpeg.
"""
import argparse, base64, datetime as dt, glob, io, json, os, re, subprocess, sys, time, urllib.error, urllib.request, wave

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, features

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1080, 1920, 30
GEMINI = os.environ.get('GEMINI_BASE', 'https://generativelanguage.googleapis.com')
TTS_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview', 'gemini-3.8-flash-lite-tts']  # как в tts.ts
TEXT_MODELS = os.environ.get('GEMINI_TEXT_MODELS', 'gemini-3.8-flash,gemini-2.5-flash').split(',')
VOICE = os.environ.get('TTS_VOICE', 'Charon')
# язык перевода называем в запросе сами (как assistant/src/tts.ts): модель угадывает язык по тексту, и русский
# «Слушать» прочла по-украински (05.12.2026); иврит оставлен модели, как было
LANG_CODE = {'ru': 'ru-RU', 'en': 'en-US', 'de': 'de-DE'}

# пергамент Нифлаот (цвета — как в промо: тхелет и золото)
INK, GOLD, TCHELET, DIM = (40, 32, 22), (164, 124, 47), (43, 79, 149), (150, 135, 110)
UI = {
    'ru': dict(book='Мишлей', pass1='Читаем', pass2='Ещё раз — медленно', tr='Перевод', site='Весь Танах — на niflaot.app',
               title='Мишлей {c}:{v} — стих на иврите с переводом', tags=['Мишлей', 'Танах', 'иврит', 'Тора', 'Нифлаот']),
    'en': dict(book='Mishlei', pass1='Read', pass2='Once more — slowly', tr='Translation', site='All of Tanakh — niflaot.app',
               title='Mishlei {c}:{v} — Hebrew verse with translation', tags=['Mishlei', 'Proverbs', 'Tanakh', 'Hebrew', 'Torah', 'Niflaot']),
    'de': dict(book='Mischlej', pass1='Wir lesen', pass2='Noch einmal — langsam', tr='Übersetzung', site='Der ganze Tanach — niflaot.app',
               title='Mischlej {c}:{v} — hebräischer Vers mit Übersetzung', tags=['Mischlej', 'Tanach', 'Hebräisch', 'Tora', 'Niflaot']),
}
HEB_NUM = dict(zip(range(1, 10), 'אבגדהוזחט'))


NAME_RE = re.compile(r'[\u0591-\u05C7]')


def spoken_he(text):
    """Имя вслух не произносится: יהוה — «ґа-Шем», אלהים и его формы — «Элоким» (как читают вне молитвы)"""
    def part(w):
        bare = NAME_RE.sub('', w)
        if bare.endswith('יהוה'):
            i = w.index('י', len(w) - len(w.lstrip(''.join(set('וּבְּלְמִכְּהַֽ')))) if len(bare) > 4 else 0)
            return w[:i] + 'הַשֵּׁם' if len(bare) > 4 else 'הַשֵּׁם'
        if re.fullmatch(r'[ובלמכה]?אלה(ים|י|ינו|יך|יכם|יהם)', bare):
            k = w.index('ל')
            j = next(i for i in range(k + 1, len(w)) if w[i] == 'ה')
            return w[:j] + 'ק' + w[j + 1:]
        return w
    return ' '.join('־'.join(part(x) for x in w.split('־')) for w in text.split())


def names_written(text, lang):
    """Имена на экране — как на сайте (docs/TRANSLATION-GUIDE.md): G-d, L-rd / Б-г, Г-сподь / G-tt"""
    if lang == 'en':
        text = re.sub(r'\bLORD\b|\bLord\b', 'L-rd', text)
        text = re.sub(r'\bGod\b', 'G-d', text)
    elif lang == 'ru':
        text = re.sub(r'\bБог', 'Б-г', text)
        text = re.sub(r'\bГосподь', 'Г-сподь', text).replace('Господ', 'Г-спод')
    elif lang == 'de':
        text = re.sub(r'\bGott', 'G-tt', text).replace('HERR', 'der Ewige')
    return text


def names_spoken(text):
    """для голоса — без дефисов: голос прочёл бы «Б тире г»"""
    for a, b in (('Б-г', 'Бог'), ('Г-спод', 'Господ'), ('G-d', 'God'), ('L-rd', 'Lord'), ('G-tt', 'Gott')):
        text = text.replace(a, b)
    return text


def heb_num(n):
    """3 → ג, 15 → טו, 16 → טז, 31 → לא"""
    if n == 15: return 'טו'
    if n == 16: return 'טז'
    tens = {1: 'י', 2: 'כ', 3: 'ל'}.get(n // 10, '')
    return tens + HEB_NUM.get(n % 10, '')


def hebrew_year(d=None):
    d = d or dt.date.today()
    return d.year + 3761 if d.month >= 9 else d.year + 3760  # Рош ґа-Шана — в сентябре или в начале октября


# ---------- данные ----------

def load_mishlei():
    verses = {}
    for f in glob.glob(os.path.join(ROOT, 'public/tanakh/*.json')):
        for v in json.load(open(f, encoding='utf-8')).get('ketuvim', {}).get('verses', []):
            if v.get('b') == 'proverbs':
                verses[(v['c'], v['v'])] = {'he': v['he'], 'en': v.get('en', '')}
    if not verses:
        sys.exit('нет стихов Мишлей в public/tanakh/*.json')
    return dict(sorted(verses.items()))


def parse_refs(spec, verses):
    out = []
    for part in spec.split(','):
        part = part.strip()
        m = re.fullmatch(r'(\d+)(?::(\d+)(?:-(\d+))?)?', part)
        if not m: sys.exit(f'не понял ссылку: {part} (пример: 3:6, 3:1-12, 3)')
        c = int(m[1])
        a = int(m[2]) if m[2] else 1
        b = int(m[3]) if m[3] else (a if m[2] else 99)
        out += [k for k in verses if k[0] == c and a <= k[1] <= b]
    if not out: sys.exit(f'таких стихов нет: {spec}')
    return out


def gemini(model, body):
    key = os.environ.get('GEMINI_API_KEY')
    if not key: raise RuntimeError('нет GEMINI_API_KEY')
    req = urllib.request.Request(f'{GEMINI}/v1beta/models/{model}:generateContent', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:300]
            if e.code == 429 and 'PerDay' not in msg and attempt < 2:
                time.sleep(65); continue  # минутный лимит — подождать
            raise RuntimeError(f'{model}: {e.code} {msg}')


def translation(ref, lang, verses, cache):
    c, v = ref
    if lang == 'en': return verses[ref]['en']
    key = f'{c}:{v}'
    if key in cache: return cache[key]
    guide = '«Всевышний» или «Г-сподь» вместо «Бог», «Господь»; без христианских слов' if lang == 'ru' else \
            '„der Ewige“ statt „Gott“, „Herr“; keine christlichen Wörter (wie de.chabad.org)'
    prompt = (f'Переведи стих Мишлей {c}:{v} на {"русский" if lang == "ru" else "немецкий"} язык по традиционному '
              f'еврейскому пониманию (Раши, Мецудат Давид), точно и просто, одной фразой, как в хабадском издании. {guide}. '
              f'Ответь только переводом, без кавычек.\n\n{verses[ref]["he"]}\n\nEnglish (JPS): {verses[ref]["en"]}')
    for model in TEXT_MODELS:
        try:
            r = gemini(model.strip(), {'contents': [{'parts': [{'text': prompt}]}]})
            text = r['candidates'][0]['content']['parts'][0]['text'].strip().strip('«»"')
            print(f'  перевод {key} ({model}) — проверьте и добавьте в scripts/data/mishlei-{lang}.json:\n  "{key}": "{text}",')
            cache[key] = text
            return text
        except Exception as e:  # noqa: BLE001
            print('  ', e)
    print(f'  нет перевода {key} на {lang} — показываю английский')
    return verses[ref]['en']


# ---------- голос ----------

def tts_request(model, text, code):
    speech = {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': VOICE}}}
    if code: speech['languageCode'] = code
    return gemini(model, {'contents': [{'parts': [{'text': text}]}],
                          'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': speech}})


def speak(text, out_wav, lang=None):
    """Gemini TTS → WAV 24 кГц моно; True — получилось. lang — язык текста (ru / en / de): он называется в запросе;
    без lang (иврит) модель определяет язык сама"""
    code = LANG_CODE.get(lang)
    # «ґ» (ה) — буква украинского алфавита: по-русски голосу она «г»
    if lang == 'ru': text = text.replace('ґ', 'г').replace('Ґ', 'Г')
    for model in TTS_MODELS:
        try:
            try:
                r = tts_request(model, text, code)
            except RuntimeError as e:
                # модель не приняла код языка — ещё раз без него: видео не должно остаться без голоса
                if not code or f'{model}: 400 ' not in str(e): raise
                print('  tts', e)
                r = tts_request(model, text, None)
            part = r['candidates'][0]['content']['parts'][0]['inlineData']
            raw = base64.b64decode(part['data'])
            if raw[:4] == b'RIFF':  # модели 3.8 отдают WAV, старые — PCM 16 бит
                with wave.open(io.BytesIO(raw)) as w:
                    rate, raw = w.getframerate(), w.readframes(w.getnframes())
            else:
                m = re.search(r'rate=(\d+)', part.get('mimeType', ''))
                rate = int(m[1]) if m else 24000
            with wave.open(out_wav, 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(raw)
            return True
        except Exception as e:  # noqa: BLE001
            print('  tts', e)
    return False


def quiet_spans(pcm, rate):
    """паузы диктора внутри записи: [(начало, конец)] в секундах, тишина от 0,2 с; края записи не в счёт"""
    step = rate // 100
    n = len(pcm) // step
    if not n: return [], 0.0, 0.0
    rms = np.sqrt((pcm[:n * step].astype(np.float64).reshape(n, step) ** 2).mean(axis=1))
    loud = rms >= max(120.0, float(np.percentile(rms, 90)) * 0.06)
    idx = np.flatnonzero(loud)
    if not len(idx): return [], 0.0, 0.0
    first, last = int(idx[0]), int(idx[-1]) + 1
    out, start = [], None
    for i in range(first, last):
        if not loud[i] and start is None: start = i
        elif loud[i] and start is not None:
            if i - start >= 20: out.append((start / 100, i / 100))
            start = None
    return out, first / 100, last / 100


def split_voice(pcm, rate, weights):
    """одна запись нескольких стихов → границы стихов [(с, по)] или None, если уверенно разделить нельзя.
    Граница — самая длинная пауза возле места, где стих должен кончиться по числу знаков; каждый кусок сверяется с ожидаемой длиной."""
    spans, t0, t1 = quiet_spans(pcm, rate)
    n = len(weights)
    if n == 1: return [(t0, t1)]
    quiet = sum(b - a for a, b in spans)
    speech = (t1 - t0) - quiet
    if speech <= 0: return None
    share = [w / sum(weights) for w in weights]
    cuts, used, said = [], -1, 0.0
    for j in range(n - 1):
        said += share[j] * speech
        slack = 0.5 * min(share[j], share[j + 1]) * speech + 0.4
        best = None
        for k in range(used + 1, len(spans)):
            a, b = spans[k]
            before = (a - t0) - sum(y - x for x, y in spans[:k])     # сколько речи прозвучало до этой паузы
            if abs(before - said) <= slack and (best is None or b - a > spans[best][1] - spans[best][0]): best = k
        if best is None: return None
        cuts.append(best); used = best
    edges = [t0] + [t for k in cuts for t in spans[k]] + [t1]
    parts = [(edges[2 * i], edges[2 * i + 1]) for i in range(n)]
    for (a, b), sh in zip(parts, share):
        inner = sum(min(y, b) - max(x, a) for x, y in spans if x >= a and y <= b)
        if not 0.55 <= ((b - a) - inner) / (sh * speech) <= 1.8: return None
    return parts


def speak_many(texts, wavs, lang=None):
    """несколько стихов — одним запросом к голосу (дневной лимит считает запросы): запись делится по паузам между стихами.
    Не делится уверенно — каждый стих своим запросом, как раньше."""
    if len(texts) > 1:
        tmp = wavs[0] + '.all.wav'
        body = '\n\n'.join(t if re.search(r'[.!?:;…]["»“)]*$', t.strip()) else t.strip() + '.' for t in texts)
        if speak(body, tmp, lang):
            with wave.open(tmp) as w:
                rate, pcm = w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
            parts = split_voice(pcm, rate, [len(re.sub(r'[^\w]', '', re.sub(r'[\u0591-\u05c7]', '', t))) + 4 for t in texts])
            if parts:
                for (a, b), out in zip(parts, wavs):
                    cut = pcm[max(0, int((a - .06) * rate)):int((b + .12) * rate)]
                    with wave.open(out, 'wb') as w:
                        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(cut.tobytes())
                print(f'  голос: {len(texts)} стихов одним запросом ({", ".join(f"{b - a:.1f}" for a, b in parts)} с)')
                return True
            print('  голос: запись не делится по стихам уверенно — каждый стих отдельным запросом')
    return all(speak(t, out, lang) for t, out in zip(texts, wavs))


def wav_len(path):
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


# ---------- картинка ----------

def find_font(names):
    dirs = [os.path.join(ROOT, 'scripts/data/fonts'), '/usr/share/fonts', os.path.expanduser('~/.fonts'), '/Library/Fonts', 'C:/Windows/Fonts']
    for n in names:
        for d in dirs:
            hit = glob.glob(os.path.join(d, '**', n), recursive=True)
            if hit: return hit[0]
    sys.exit(f'нет шрифта: {names}')


FONT_HE = find_font(['FrankRuhlLibre*.ttf', 'NotoSerifHebrew-Regular.ttf', 'NotoSerifHebrew*.ttf', 'Cardo-Regular.ttf'])
FONT_TX = find_font(['NotoSerif-Regular.ttf', 'Bitter*.ttf', 'DejaVuSerif.ttf'])
FONT_UI = find_font(['NotoSans-Regular.ttf', 'OpenSans[[]wdth*.ttf', 'DejaVuSans.ttf'])


def font(path, size):
    f = ImageFont.truetype(path, size)
    if path.endswith(('].ttf',)) or 'Bitter' in path:
        try: f.set_variation_by_axes([500])
        except Exception: pass  # noqa: BLE001
    return f


def span_title(refs, lang):
    c, a, b = refs[0][0], refs[0][1], refs[-1][1]
    ru = f'{UI[lang]["book"]} {c}:{a}' + (f'–{b}' if b != a else '')
    he = f'מִשְׁלֵי {heb_num(c)}, {heb_num(a)}' + (f'–{heb_num(b)}' if b != a else '')
    return ru, he


def background(lang, refs):
    """пергамент: тёплый градиент, мягкая виньетка, двойная золотая рамка, «מִשְׁלֵי» водяным знаком"""
    y = np.linspace(0, 1, H)[:, None]
    x = np.linspace(-1, 1, W)[None, :]
    top, bottom = np.array([247, 238, 218]), np.array([232, 214, 178])
    img = top * (1 - y[..., None]) + bottom * y[..., None]
    r = np.sqrt(x ** 2 + ((y - .45) * 1.6) ** 2)
    img = img * (1 - .22 * np.clip(r - .35, 0, 1)[..., None])
    noise = np.random.default_rng(7).normal(0, 3.5, (H, W, 1))  # фактура бумаги
    im = Image.fromarray(np.clip(img + noise, 0, 255).astype('uint8'))
    d = ImageDraw.Draw(im)
    wm = font(FONT_HE, 330)
    layer = Image.new('L', (W, H), 0)
    ImageDraw.Draw(layer).text((W / 2, 300), 'מִשְׁלֵי', font=wm, anchor='mm', fill=28, direction='rtl')
    im.paste(Image.new('RGB', (W, H), GOLD), mask=layer.filter(ImageFilter.GaussianBlur(1)))
    for inset, wd in ((44, 3), (58, 1)):
        d.rounded_rectangle((inset, inset, W - inset, H - inset), radius=28, outline=GOLD, width=wd)
    ru, he = span_title(refs, lang)
    d.text((W / 2, 178), ru, font=font(FONT_TX, 54), anchor='mm', fill=INK)
    d.text((W / 2, 250), he, font=font(FONT_HE, 46), anchor='mm', fill=GOLD, direction='rtl')
    d.line((W / 2 - 90, 300, W / 2 + 90, 300), fill=GOLD, width=2)
    sig = font(FONT_UI, 32)
    d.text((W / 2, H - 170), UI[lang]['site'], font=sig, anchor='mm', fill=TCHELET)
    d.text((W / 2, H - 118), f'©niflaot.app {hebrew_year()}', font=font(FONT_UI, 26), anchor='mm', fill=DIM)
    return im


def layout_hebrew(words, top, bottom, max_w=900):
    """слова справа налево по строкам; размер — самый крупный, что помещается"""
    for size in range(104, 40, -4):
        f = font(FONT_HE, size)
        space = f.getlength(' ', direction='rtl')
        widths = [f.getlength(w, direction='rtl') for w in words]
        lines, cur, cw = [], [], 0
        for i, w in enumerate(widths):
            if cur and cw + space + w > max_w:
                lines.append((cur, cw)); cur, cw = [], 0
            cw += (space if cur else 0) + w; cur.append(i)
        lines.append((cur, cw))
        lh = int(size * 1.75)
        if len(lines) * lh <= bottom - top:
            y = top + (bottom - top - len(lines) * lh) / 2 + size * 1.1
            boxes = [None] * len(words)
            for idx, lw in lines:
                x = W / 2 + lw / 2  # правый край строки
                for i in idx:
                    boxes[i] = (x - widths[i], y, x)  # левый край, линия шрифта, правый край
                    x -= widths[i] + space
                y += lh
            return f, boxes
    raise ValueError('стих не помещается')


def wrap(text, f, max_w):
    lines, cur = [], ''
    for w in text.split():
        t = f'{cur} {w}'.strip()
        if f.getlength(t) <= max_w: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]


def frame(bg, words, f, boxes, label=None, lit=None, dim=False, tr=None):
    im = bg.copy()
    d = ImageDraw.Draw(im)
    if label:
        d.text((W / 2, 395), label, font=font(FONT_UI, 34), anchor='mm', fill=TCHELET)
    for i, w in enumerate(words):
        l, base, r = boxes[i]
        if i == lit:
            d.rounded_rectangle((l - 14, base - f.size * 1.05, r + 14, base + f.size * .42), radius=18, fill=(244, 226, 180), outline=GOLD, width=2)
        color = TCHELET if i == lit else (DIM if dim or lit is not None else INK)
        d.text((r, base), w, font=f, anchor='rs', fill=color, direction='rtl')
    if tr:
        tf = font(FONT_TX, 56)
        lines = wrap(tr, tf, 900)
        while len(lines) > 6 and tf.size > 34:
            tf = font(FONT_TX, tf.size - 4); lines = wrap(tr, tf, 900)
        y = 1250 - (len(lines) - 1) * tf.size * .68
        d.line((W / 2 - 60, y - tf.size * 1.3, W / 2 + 60, y - tf.size * 1.3), fill=GOLD, width=2)
        for ln in lines:
            d.text((W / 2, y), ln, font=tf, anchor='mm', fill=INK); y += tf.size * 1.36
    return im


# ---------- сборка ----------

LIMIT = 178        # Short — до 3 минут; запас 2 с
TARGET = 150       # отрывок по оценке — не длиннее (голос бывает медленнее оценки)
SLOW = 0.85        # второе чтение медленнее


def he_words(he):
    return [w for w in he.replace('׃', '').replace('׀', '').split() if w]


def estimate(v):
    """оценка длины стиха в видео, с: иврит дважды и перевод (по длине английского — одинаково для всех языков)"""
    d_he = max(3.5, .55 * len(he_words(v['he'])))
    d_tr = max(3.5, .075 * len(v['en']))
    return 2.8 + d_he + d_he / SLOW + d_tr


def portions(verses, keys=None):
    """стихи — в отрывки до TARGET с: глава делится на равные по длине части, отрывок не переходит в другую главу"""
    keys = keys or list(verses)
    chapters = {}
    for k in keys:
        chapters.setdefault(k[0], []).append(k)
    out = []
    for ks in chapters.values():
        est = [estimate(verses[k]) for k in ks]
        n = 1
        while True:  # самое малое число частей, при котором каждая — до TARGET
            goal, parts, cur, t = sum(est) / n, [], [], 3.5
            for k, e in zip(ks, est):
                if cur and len(parts) < n - 1 and t - 3.5 + e / 2 > goal:
                    parts.append(cur); cur, t = [], 3.5
                cur.append(k); t += e
            parts.append(cur)
            if all(3.5 + sum(estimate(verses[k]) for k in p) <= TARGET for p in parts) or n >= len(ks):
                break
            n += 1
        out += parts
    return out


def make(refs, lang, verses, cache, out_dir, tts):
    c0, a0, b0 = refs[0][0], refs[0][1], refs[-1][1]
    name = f'mishlei-{c0}-{a0}' + (f'-{b0}' if b0 != a0 else '') + f'-{lang}'
    work = os.path.join(out_dir, f'.work-{name}')
    os.makedirs(work, exist_ok=True)
    ui = UI[lang]
    items, rows = [], []
    for i, ref in enumerate(refs):
        raw = translation(ref, lang, verses, cache)
        # перевода нет — показан и звучит английский
        rows.append((he_words(verses[ref]['he']), names_written(raw, lang), 'en' if raw is verses[ref]['en'] else lang,
                     os.path.join(work, f'{i}-he.wav'), os.path.join(work, f'{i}-tr.wav')))
    voiced = False
    if tts == 'gemini':
        # весь иврит отрывка — одним запросом, весь перевод — другим (переводы на разных языках — каждый язык своим)
        voiced = speak_many([spoken_he(' '.join(r[0])) for r in rows], [r[3] for r in rows])
        for code in dict.fromkeys(r[2] for r in rows):
            mine = [r for r in rows if r[2] == code]
            voiced = voiced and speak_many([names_spoken(r[1]) for r in mine], [r[4] for r in mine], code)
        if not voiced:
            sys.exit(f'нет голоса для {refs[0][0]}:{refs[0][1]}–{refs[-1][1]} — видео без голоса не выпускаю')
    for ref, (words, tr, tr_lang, he_wav, tr_wav) in zip(refs, rows):
        d_he = wav_len(he_wav) if voiced else max(3.5, .55 * len(words))
        d_tr = wav_len(tr_wav) if voiced else max(3.5, .07 * len(tr))
        items.append(dict(ref=ref, words=words, tr=tr, he=he_wav if voiced else None, trw=tr_wav if voiced else None, d_he=d_he, d_tr=d_tr))

    # паузы: обычные, а если не помещаемся в 3 минуты — короче и без замедления
    def total(p, slow):
        return 1.2 + sum(p * 2.0 + it['d_he'] + it['d_he'] / slow + p * 1.2 + it['d_tr'] for it in items) + 2.0
    pause, slow = 1.0, SLOW
    if total(pause, slow) > LIMIT: pause, slow = 0.6, 1.0
    while total(pause, slow) > LIMIT and len(items) > 1:
        dropped = items.pop()
        print(f'  ⚠ не помещается в 3 минуты — стих {dropped["ref"][0]}:{dropped["ref"][1]} убран')
    refs = [it['ref'] for it in items]
    name = f'mishlei-{refs[0][0]}-{refs[0][1]}' + (f'-{refs[-1][1]}' if refs[-1][1] != refs[0][1] else '') + f'-{lang}'
    bg = background(lang, refs)

    seg, audio, t = [], [], 0.0  # кадры (картинка, с) и звук (начало, файл, темп)

    def add(im, dur):
        nonlocal t
        seg.append((im, dur)); t += dur

    first = items[0]
    f0, b0x = layout_hebrew(first['words'], 470, 1000)
    add(frame(bg, first['words'], f0, b0x, dim=True), 1.2)
    for n, it in enumerate(items, 1):
        c, v = it['ref']
        tag = f'{c}:{v}' + (f' ({n}/{len(items)})' if len(items) > 1 else '')
        words, f, boxes = it['words'], *layout_hebrew(it['words'], 470, 1000)
        add(frame(bg, words, f, boxes, label=f'{tag} · {ui["pass1"]}'), pause * .4)
        if it['he']: audio.append((t, it['he'], 1.0))
        add(frame(bg, words, f, boxes, label=f'{tag} · {ui["pass1"]}'), it['d_he'] + pause * .6)
        letters = [max(1, len(re.sub(r'[֑-ׇ]', '', w))) + 1.5 for w in words]
        d2 = it['d_he'] / slow
        if it['he']: audio.append((t + pause * .4, it['he'], slow))
        for i, k in enumerate(letters):
            add(frame(bg, words, f, boxes, label=f'{tag} · {ui["pass2"]}', lit=i), d2 * k / sum(letters) + (pause * .4 if i == 0 else 0))
        add(frame(bg, words, f, boxes, label=f'{tag} · {ui["pass2"]}'), pause * .6)
        lead = pause * .3
        if it['trw']: audio.append((t + lead, it['trw'], 1.0))
        add(frame(bg, words, f, boxes, label=f'{tag} · {ui["tr"]}', dim=True, tr=it['tr']), lead + it['d_tr'] + pause * 1.2 - pause * .3)
    end = bg.copy()
    de = ImageDraw.Draw(end)
    de.text((W / 2, 900), UI[lang]['site'], font=font(FONT_TX, 58), anchor='mm', fill=TCHELET)
    de.text((W / 2, 990), 'niflaot.app', font=font(FONT_UI, 44), anchor='mm', fill=GOLD)
    add(end, 2.0)
    total_s = t

    out = os.path.join(out_dir, name + '.mp4')
    ain, parts, k, pos = [], [], 0, 0.0
    for start, path, tempo in audio:  # звук по порядку: тишина до начала, запись, …
        gap = max(0.0, start - pos)
        ain += ['-i', path]
        parts.append(f'aevalsrc=0:d={gap:.3f}:s=24000[s{k}];[{k}]aresample=24000,' + (f'atempo={tempo}' if tempo != 1.0 else 'anull') + f'[a{k}]')
        pos = start + wav_len(path) / tempo
        k += 1
    if audio:
        chain = ''.join(f'[s{i}][a{i}]' for i in range(k))
        a = ';'.join(parts) + f';{chain}concat=n={2 * k}:v=0:a=1,apad,atrim=0:{total_s:.3f},aformat=sample_rates=48000:channel_layouts=stereo[a]'
    else:
        a = f'anullsrc=r=48000:cl=stereo,atrim=0:{total_s:.3f}[a]'
    vin = ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', *ain, *vin, '-filter_complex', a,
           '-map', f'{k}:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
           '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    fade = int(.35 * FPS)
    prev = None
    for im, dur in seg:
        cur = np.asarray(im, dtype=np.float32)
        still = np.asarray(im).tobytes()
        for j in range(max(1, round(dur * FPS))):
            if prev is not None and j < fade:  # мягкий переход от прошлого кадра
                q = (j + 1) / (fade + 1)
                p.stdin.write((prev * (1 - q) + cur * q).astype('uint8').tobytes())
            else:
                p.stdin.write(still)
        prev = cur
    p.stdin.close()
    if p.wait(): sys.exit('ffmpeg не собрал видео')
    print(f'  {out}  {total_s:.1f} с, стихов: {len(items)}{"" if audio else "  (без голоса)"}')
    return out, items


def publish_times(n, hours, now=None):
    """когда выходит каждое видео дня (UTC): первое — сразу (None), дальше — через hours часов.
    В пятницу всё выходит до 13:00 по Вене — до Шабата; позже 13:00 в пятницу — None: сегодня не публикуем."""
    from zoneinfo import ZoneInfo
    now = now or dt.datetime.now(dt.timezone.utc)
    local = now.astimezone(ZoneInfo('Europe/Vienna'))
    step = dt.timedelta(hours=hours)
    if local.weekday() == 4:
        last = local.replace(hour=13, minute=0, second=0, microsecond=0)
        if local >= last: return None
        if n > 1: step = min(step, (last - local) / (n - 1))
    return [None] + [now + step * i for i in range(1, n)]


# ---------- YouTube ----------

def yt_token():
    body = urllib.parse.urlencode({'client_id': os.environ['YOUTUBE_CLIENT_ID'], 'client_secret': os.environ['YOUTUBE_CLIENT_SECRET'],
                                   'refresh_token': os.environ['YOUTUBE_REFRESH_TOKEN'], 'grant_type': 'refresh_token'}).encode()
    try:
        with urllib.request.urlopen('https://oauth2.googleapis.com/token', body) as r:
            return json.load(r)['access_token']
    except urllib.error.HTTPError as e:
        why = e.read().decode('utf-8', 'replace')
        hint = ''
        if 'invalid_grant' in why:
            hint = ('\n  YOUTUBE_REFRESH_TOKEN недействителен: отозван, получен для другого клиента или истёк '
                    '(в режиме «Testing» экрана согласия Google ключ живёт 7 дней — переведите приложение в «In production»). '
                    'Получите новый: python3 scripts/youtube-token.py <CLIENT_ID> <CLIENT_SECRET>')
        elif 'invalid_client' in why or 'unauthorized_client' in why:
            hint = '\n  YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET не подходят друг к другу или к ключу — сверьте секреты в GitHub.'
        sys.exit(f'YouTube: вход не удался ({e.code}): {why}{hint}')


def yt_channel(tok):
    """Название и адрес канала, на который пойдёт загрузка (печатается в лог)."""
    req = urllib.request.Request('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
                                 headers={'Authorization': f'Bearer {tok}'})
    with urllib.request.urlopen(req) as r:
        items = json.load(r).get('items') or []
    if not items:
        sys.exit('YouTube: у этого Google-аккаунта нет канала — создайте его на youtube.com (аватар → «Создать канал»).')
    ch = items[0]
    url = f'https://www.youtube.com/channel/{ch["id"]}'
    print(f'  Канал YouTube: {ch["snippet"]["title"]}  {url}')
    return url


def yt_upload(path, items, lang, verses, privacy, playlist=None, publish_at=None):
    ui = UI[lang]
    refs = [it['ref'] for it in items]
    c, a, b = refs[0][0], refs[0][1], refs[-1][1]
    span = f'{a}' + (f'–{b}' if b != a else '')
    title = ui['title'].replace('{c}:{v}', f'{c}:{span}')
    body = '\n\n'.join(f'{it["ref"][0]}:{it["ref"][1]}\n{verses[it["ref"]]["he"]}\n{it["tr"]}' for it in items)
    meta = {'snippet': {'title': (title + ' #Shorts')[:100],
                        'description': f'{body}\n\n{ui["site"]}\nhttps://niflaot.app\n\n©niflaot.app {hebrew_year()}'[:4900],
                        'tags': ui['tags'], 'categoryId': '27', 'defaultLanguage': lang, 'defaultAudioLanguage': 'he'},
            'status': {'privacyStatus': privacy, 'selfDeclaredMadeForKids': False}}
    if publish_at:  # YouTube сам откроет видео в это время: до тех пор оно закрытое
        meta['status'].update(privacyStatus='private', publishAt=publish_at.strftime('%Y-%m-%dT%H:%M:%S.0Z'))
    tok = yt_token()
    yt_channel(tok)
    req = urllib.request.Request('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
                                 data=json.dumps(meta).encode(), method='POST',
                                 headers={'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json; charset=UTF-8',
                                          'X-Upload-Content-Type': 'video/mp4'})
    with urllib.request.urlopen(req) as r:
        loc = r.headers['Location']
    data = open(path, 'rb').read()
    put = urllib.request.Request(loc, data=data, method='PUT', headers={'Content-Type': 'video/mp4', 'Authorization': f'Bearer {tok}'})
    with urllib.request.urlopen(put, timeout=600) as r:
        vid = json.load(r)['id']
    print(f'  YouTube: https://youtu.be/{vid} ({"выйдет " + publish_at.strftime("%H:%M UTC") if publish_at else privacy})')
    if playlist:
        pl = {'snippet': {'playlistId': playlist, 'resourceId': {'kind': 'youtube#video', 'videoId': vid}}}
        urllib.request.urlopen(urllib.request.Request('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet',
                               data=json.dumps(pl).encode(), method='POST',
                               headers={'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json'}))
    return vid


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--refs', help='3:6 · 3:1-12 · 3 · через запятую (длинное делится на видео до 3 минут)')
    ap.add_argument('--daily', type=int, help='сколько отрывков дня (по порядку с 1:1, от --start)')
    ap.add_argument('--start', default='2026-12-30', help='день, когда выходят первые отрывки с 1:1 (для --daily)')
    ap.add_argument('--spread', type=float, default=0, help='часов между публикациями: первое видео выходит сразу, остальные YouTube открывает сам')
    ap.add_argument('--each', action='store_true', help='каждый стих — своим видео')
    ap.add_argument('--plan', action='store_true', help='только показать деление Мишлей на отрывки')
    ap.add_argument('--lang', default='ru', choices=['ru', 'en', 'de'])
    ap.add_argument('--tts', default='gemini', choices=['gemini', 'none'])
    ap.add_argument('--out', default=os.path.join(ROOT, 'out/mishlei-video'))
    ap.add_argument('--upload', choices=['public', 'unlisted', 'private'], help='загрузить на YouTube')
    ap.add_argument('--playlist', help='id плейлиста YouTube')
    ap.add_argument('--yt-check', action='store_true', help='только проверить вход в YouTube и показать канал')
    a = ap.parse_args()
    if a.yt_check or a.upload:
        # вход в YouTube — до сборки видео: не тратить голос Gemini, если загрузить всё равно не выйдет
        yt_channel(yt_token())
        if a.yt_check: return
    if not features.check('raqm'): sys.exit('Pillow без libraqm: иврит не сложится справа налево')
    verses = load_mishlei()
    plan = portions(verses)
    if a.plan:
        for i, p in enumerate(plan, 1):
            print(f'{i:3}. {p[0][0]}:{p[0][1]}–{p[-1][1]}  стихов {len(p):2}  ≈ {3.5 + sum(estimate(verses[k]) for k in p):.0f} с')
        print(f'отрывков: {len(plan)}, стихов: {sum(map(len, plan))}')
        return
    if a.daily:
        start = dt.date.fromisoformat(a.start)
        day = (dt.date.today() - start).days
        # --daily отрывков в день, кроме Шабата (субботы): номер — по дням с даты старта; книга пройдена — больше ничего не выходит
        if day < 0: print(f'Мишлей начинается {a.start} — сегодня ничего'); return
        n = sum(1 for i in range(day) if (start + dt.timedelta(i)).weekday() != 5)
        videos = plan[n * a.daily:(n + 1) * a.daily]
        if not videos: print('Мишлей пройден целиком — новых отрывков нет'); return
    elif a.refs:
        refs = parse_refs(a.refs, verses)
        videos = [[r] for r in refs] if a.each else portions(verses, refs)
    else:
        ap.error('нужно --refs, --daily или --plan')
    os.makedirs(a.out, exist_ok=True)
    cpath = os.path.join(ROOT, f'scripts/data/mishlei-{a.lang}.json')
    cache = json.load(open(cpath, encoding='utf-8')) if os.path.exists(cpath) else {}
    times = publish_times(len(videos), a.spread) if a.upload and a.spread else [None] * len(videos)
    if times is None: print('Пятница, поздно: до Шабата не успеть — сегодня ничего'); return
    made = []
    for refs in videos:  # сначала все видео, потом загрузка: не хватило голоса — на канал не уходит ничего, повтор безопасен
        print(f'Мишлей {refs[0][0]}:{refs[0][1]}–{refs[-1][1]}')
        made.append(make(refs, a.lang, verses, cache, a.out, a.tts))
    for (path, items), at in zip(made, times):
        if a.upload:
            yt_upload(path, items, a.lang, verses, a.upload, a.playlist, at)
            open(os.path.join(ROOT, '.mishlei-posted'), 'w').write(dt.date.today().isoformat())  # метка дня: повтор не загрузит дважды


if __name__ == '__main__':
    import urllib.parse  # noqa: E402
    main()
