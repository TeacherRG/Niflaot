#!/usr/bin/env python3
"""«Тания — урок в день»: короткое видео из слайдов урока (владелец, 29.12.2026: «давай короткое видео по Тании попробуем»).

Страница-слайд, диктор читает её блок за блоком, камера подходит к блоку, который звучит, и он обведён золотой рамкой —
как «Слушать слайды» на сайте (те же слова: scripts/slides-say.ts, `say` в slides.json).

Вид (--format, по умолчанию auto): урок до 3 минут — вертикальный 1080×1920 (Short); длиннее — альбомный 1920×1080
(Shorts такой урок всё равно не берут): слева страница целиком, справа крупно блок, который звучит.
Первые секунды — крупный вопрос урока (`hook` в src/tanya/pages/<id>.json, диктор его читает); нет его — название первого слайда.

  python3 scripts/tanya-video.py la-25-7 [--tts none] [--slides 1] [--out out/tanya-video]
  python3 scripts/tanya-video.py today [--date 2027-01-24] --max 300 --upload public   # урок дня — на YouTube
  python3 scripts/tanya-video.py --yt-check                                          # только вход в YouTube и название канала

today — урок этого дня (в день с двумя уроками — первый); нет его слайдов — ничего не делает. --max N — только урок до N секунд
(по оценке): длиннее — пропускается до голоса, лимит не тратится. До 3 минут — Short (#Shorts в названии), дольше — обычное видео. --upload — на YouTube (секреты YOUTUBE_*,
вход и канал — те же, что у scripts/mishlei-video.py; проверяется до сборки видео), --playlist — id плейлиста.
--telegram — видео в русский канал Telegram (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_RU — как у scripts/telegram-slides.ts).

Голос — Gemini TTS (GEMINI_API_KEY, голос Charon — как «Слушать» на сайте), запрос на ≈ 1100 знаков: урок — 2–5 запросов.
--tts none — без голоса (время блока — по числу знаков): проверить вид. Картинки — rambam-slides/tanya-<id>/pNN.webp.
Время блока внутри записи — по числу знаков, граница сдвигается к ближайшей паузе диктора: примерно, ± слово.
"""
import argparse, base64, datetime as dt, glob, importlib.util, io, json, math, os, re, subprocess, sys, time, urllib.error, urllib.parse, urllib.request, wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEMINI = os.environ.get('GEMINI_BASE', 'https://generativelanguage.googleapis.com')
MODEL = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')  # одна модель, как на сайте: «облегчённые» щёлкают
VOICE = os.environ.get('TTS_VOICE', 'Charon')
FPS = 25
W, H = 1080, 1920
TOP, BOTTOM = 132, 112          # полосы над и под страницей
VIEW = H - TOP - BOTTOM         # высота окна, в котором видна страница
SIDE, VW = 0, W                 # альбомный вид: слева полоса SIDE со страницей целиком, камера — в окне VW × VIEW справа
SHORT = 175                     # урок до стольких секунд (по оценке) — вертикальный Short


def layout(wide):
    global W, H, TOP, BOTTOM, VIEW, SIDE, VW
    if wide: W, H, TOP, BOTTOM = 1920, 1080, 78, 58
    else: W, H, TOP, BOTTOM = 1080, 1920, 132, 112
    VIEW = H - TOP - BOTTOM
    SIDE = int(VIEW * 1000 / 1414) if wide else 0
    VW = W - SIDE - (6 if wide else 0)
CHUNK = 1100                    # знаков в одном запросе к голосу
PAPER, INK, GOLD, NIGHT = (250, 245, 232), (20, 26, 51), (201, 154, 46), (20, 26, 51)


def find_font(names):
    for n in names:
        for d in (os.path.join(ROOT, 'scripts/data/fonts'), '/usr/share/fonts', os.path.expanduser('~/.fonts')):
            hit = glob.glob(os.path.join(d, '**', n), recursive=True)
            if hit: return hit[0]
    sys.exit(f'нет шрифта: {names}')


FONT = find_font(['NotoSerif-Bold.ttf', 'DejaVuSerif-Bold.ttf'])
FONT_UI = find_font(['NotoSans-Regular.ttf', 'DejaVuSans.ttf'])


# ---------- голос ----------

def speak(text, out_wav):
    key = os.environ.get('GEMINI_API_KEY')
    if not key: sys.exit('нет GEMINI_API_KEY (или --tts none)')
    body = {'contents': [{'parts': [{'text': text}]}],
            'generationConfig': {'responseModalities': ['AUDIO'],
                                 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': VOICE}}, 'languageCode': 'ru-RU'}}}
    req = urllib.request.Request(f'{GEMINI}/v1beta/models/{MODEL}:generateContent', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                part = json.load(r)['candidates'][0]['content']['parts'][0]['inlineData']
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:300]
            if e.code == 429 and 'PerDay' not in msg and 'per day' not in msg and attempt < 2:
                time.sleep(65); continue  # минутный лимит — подождать
            sys.exit(f'голос: {e.code} {msg}')
        except (KeyError, IndexError):
            if attempt == 2: sys.exit('голос: ответ без звука')
    raw = base64.b64decode(part['data'])
    if raw[:4] == b'RIFF':
        with wave.open(io.BytesIO(raw)) as w: rate, raw = w.getframerate(), w.readframes(w.getnframes())
    else:
        m = re.search(r'rate=(\d+)', part.get('mimeType', '')); rate = int(m[1]) if m else 24000
    with wave.open(out_wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(raw)


def read_wav(path):
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16), w.getframerate()


def pauses(pcm, rate):
    """середины пауз диктора (тишина от 0,22 с), в секундах"""
    step = rate // 50
    n = len(pcm) // step
    if not n: return []
    rms = np.sqrt((pcm[:n * step].astype(np.float64).reshape(n, step) ** 2).mean(axis=1))
    quiet = rms < max(120.0, float(np.percentile(rms, 90)) * 0.06)
    out, start = [], None
    for i, q in enumerate(list(quiet) + [False]):
        if q and start is None: start = i
        elif not q and start is not None:
            if i - start >= 11: out.append((start + i) / 2 / 50)
            start = None
    return out


def unit_times(texts, pcm, rate):
    """начало каждого блока внутри записи: по числу знаков, со сдвигом к ближайшей паузе"""
    total = len(pcm) / rate
    weights = [len(t) + 12 for t in texts]
    acc, starts = 0, []
    ps = pauses(pcm, rate)
    for w in weights:
        t = total * acc / sum(weights)
        near = min(ps, key=lambda p: abs(p - t), default=None)
        if starts and near is not None and abs(near - t) < 1.6 and near > starts[-1] + 0.4: t = near
        starts.append(t if starts else 0.0)
        acc += w
    return starts, total


# ---------- картинка ----------

def band(draw, text, y, f, fill, anchor='mm'):
    draw.text((W // 2, y), text, font=f, fill=fill, anchor=anchor)


def chrome(title, sub, split=True):
    """рамка кадра: шапка и подвал"""
    im = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, TOP], fill=NIGHT)
    d.rectangle([0, H - BOTTOM, W, H], fill=NIGHT)
    d.rectangle([0, TOP - 4, W, TOP], fill=GOLD)
    d.rectangle([0, H - BOTTOM, W, H - BOTTOM + 4], fill=GOLD)
    if SIDE:
        band(d, f'{title} · {sub}', TOP // 2 - 2, ImageFont.truetype(FONT, 36), (255, 255, 255))
        if split: d.rectangle([SIDE, TOP, SIDE + 6, H - BOTTOM], fill=GOLD)
    else:
        band(d, title, 50, ImageFont.truetype(FONT, 46), (255, 255, 255))
        band(d, sub, 100, ImageFont.truetype(FONT_UI, 28), (226, 200, 130))
    band(d, 'niflaot.app · Тания — урок в день', H - BOTTOM // 2 + (2 if SIDE else 6), ImageFont.truetype(FONT_UI, 26 if SIDE else 32), (255, 255, 255))
    return im


def hook_card(base, text):
    """первые секунды: вопрос урока крупно — самый крупный шрифт, при котором он встаёт в 4 строки (альбомный — в 3)"""
    im = base.copy(); d = ImageDraw.Draw(im)
    wide, rows = W * (0.78 if SIDE else 0.86), 3 if SIDE else 4
    for size in range(120, 47, -6):
        f = ImageFont.truetype(FONT, size); lines, cur = [], ''
        for word in text.split():
            if cur and d.textlength(f'{cur} {word}', font=f) > wide: lines.append(cur); cur = word
            else: cur = f'{cur} {word}'.strip()
        lines.append(cur)
        if len(lines) <= rows and all(d.textlength(x, font=f) <= wide for x in lines): break
    step = int(size * 1.22); mid = TOP + VIEW // 2
    y = mid - step * (len(lines) - 1) // 2
    band(d, 'Тания — урок в день', y - step - 10, ImageFont.truetype(FONT_UI, 40 if SIDE else 44), GOLD)
    for x in lines: band(d, x, y, f, INK); y += step
    d.rectangle([W // 2 - 90, y - step // 2 + 26, W // 2 + 90, y - step // 2 + 32], fill=GOLD)
    return im


def lit(page, box):
    """страница с обведённым блоком: остальное чуть темнее"""
    if not box: return page
    pw, ph = page.size
    x0, y0 = int(box[0] * pw) - 10, int(box[1] * ph) - 8
    x1, y1 = int((box[0] + box[2]) * pw) + 10, int((box[1] + box[3]) * ph) + 8
    dark = Image.eval(page, lambda v: int(v * 0.72))
    dark.paste(page.crop((max(0, x0), max(0, y0), min(pw, x1), min(ph, y1))), (max(0, x0), max(0, y0)))
    ImageDraw.Draw(dark).rounded_rectangle([x0, y0, x1, y1], radius=14, outline=GOLD, width=7)
    return dark


def camera(box, pw, ph):
    """куда смотрит камера: (центр x, центр y, во сколько раз страница шире кадра) в точках страницы"""
    if not box: return pw / 2, ph / 2, (pw * VIEW / (VW * ph) if SIDE else 1.0)
    fit = 0.94 * pw * VIEW / (VW * max(box[3], 0.05) * ph)      # блок целиком по высоте
    least = pw * VIEW / (VW * ph) if SIDE else 1.0               # альбомный: не дальше, чем страница целиком по высоте
    zoom = max(least, min(2.2 if SIDE else 1.75, 0.94 / max(box[2], 0.3), fit))
    vw, vh = pw / zoom, pw / zoom * VIEW / VW
    if vw >= pw: return pw / 2, (ph / 2 if vh >= ph else min(max((box[1] + box[3] / 2) * ph, vh / 2), ph - vh / 2)), zoom
    cx = min(max((box[0] + box[2] / 2) * pw, vw / 2), pw - vw / 2)
    cy = ph / 2 if vh >= ph else min(max((box[1] + box[3] / 2) * ph, vh / 2), ph - vh / 2)
    return cx, cy, zoom


def shot(page, cam):
    cx, cy, zoom = cam
    pw, ph = page.size
    vw, vh = pw / zoom, pw / zoom * VIEW / VW
    x0, y0 = int(cx - vw / 2), int(cy - vh / 2)
    view = Image.new('RGB', (int(vw), int(vh)), PAPER)          # за краем страницы — бумага
    view.paste(page, (-x0, -y0))
    return view.resize((VW, VIEW), Image.BILINEAR)


def ease(a, b, t):
    t = t * t * (3 - 2 * t)
    return tuple(x + (y - x) * t for x, y in zip(a, b))


# ---------- сборка ----------

def chunks(units):
    """блоки слайда — в запросы к голосу: подряд, не длиннее CHUNK"""
    out, cur = [], []
    for u in units:
        if cur and sum(len(x['text']) for x in cur) + len(u['text']) > CHUNK: out.append(cur); cur = []
        cur.append(u)
    if cur: out.append(cur)
    return out


def say(*args):
    return json.loads(subprocess.run(['npx', 'tsx', 'scripts/slides-say.ts', *args], cwd=ROOT, check=True, capture_output=True, text=True).stdout)


def estimate(units):
    """сколько секунд выйдет видео — до голоса, по числу знаков (диктор — ≈ 13 знаков в секунду)"""
    pages = len({u['slide'] for u in units})
    return sum(len(u['text']) / 13 + 0.35 for u in units) + pages * 1.5 + 3


def make(lesson, tts, out_dir, only, units=None, fmt='auto'):
    units = units or say(lesson)
    layout(fmt == 'landscape' or (fmt == 'auto' and estimate(units) > SHORT))
    hook = units[0] if units and units[0].get('hook') else None
    if hook: units = units[1:]
    meta_path = os.path.join(ROOT, f'src/tanya/pages/{lesson}.json')
    meta = json.load(open(meta_path, encoding='utf-8')) if os.path.exists(meta_path) else {}
    title = f"Тания · глава {meta['chapter']}" if meta.get('chapter') else 'Тания — урок в день'
    sub = ' · '.join(x for x in (meta.get('part'), meta.get('date')) if x) or 'Алтер Ребе'
    pages = sorted(glob.glob(os.path.join(ROOT, f'rambam-slides/tanya-{lesson}/p*.webp')))
    if not pages: sys.exit(f'нет картинок: rambam-slides/tanya-{lesson}/')
    work = os.path.join(out_dir, f'.{lesson}'); os.makedirs(work, exist_ok=True)
    frame0 = chrome(title, sub)
    timeline, audio, at = [], [], 0.0     # timeline: (с какого времени, страница | -1 конец | -2 вопрос, блок | None)
    first = True
    for k, path in enumerate(pages):
        if only and k + 1 not in only: continue
        mine = [u for u in units if u['slide'] == k]
        if not mine: continue
        if first and hook: mine = [hook] + mine                      # вопрос урока — первым, одним запросом с началом страницы
        elif first:                                                  # нет вопроса — название первого слайда, без голоса
            hook = {'hook': mine[0]['text'].rstrip('.'), 'silent': True}
            timeline.append((at, -2, None)); audio.append(np.zeros(int(24000 * 1.8), dtype=np.int16)); at += 1.8
        if not first or hook.get('silent'):
            timeline.append((at, k, None)); audio.append(np.zeros(int(24000 * 1.0), dtype=np.int16)); at += 1.0  # страница целиком
        first = False
        for n, group in enumerate(chunks(mine)):
            texts = [u['text'] for u in group]
            if tts == 'none':
                starts, acc = [], 0.0
                for t in texts: starts.append(acc); acc += len(t) / 15 + 0.35
                pcm, rate, total = np.zeros(int(24000 * acc), dtype=np.int16), 24000, acc
            else:
                wav = os.path.join(work, f'{k:02d}-{n}.wav')
                if not os.path.exists(wav): print(f'  голос: слайд {k + 1}, часть {n + 1} ({sum(map(len, texts))} знаков)'); speak('\n\n'.join(texts), wav)
                pcm, rate = read_wav(wav)
                if rate != 24000: sys.exit(f'частота записи {rate}')
                starts, total = unit_times(texts, pcm, rate)
            for u, s in zip(group, starts): timeline.append((at + s, -2 if u.get('hook') else k, None if u.get('hook') else u))
            audio.append(pcm); at += total
            audio.append(np.zeros(int(24000 * 0.45), dtype=np.int16)); at += 0.45
    end = at
    timeline.append((end, -1, None)); audio.append(np.zeros(24000 * 3, dtype=np.int16)); at += 3.0

    wav_all = os.path.join(work, 'all.wav')
    with wave.open(wav_all, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(np.concatenate(audio).tobytes())
    out = os.path.join(out_dir, f'tanya-{lesson}.mp4')
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-i', wav_all, '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k',
                           '-movflags', '+faststart', '-shortest', out], stdin=subprocess.PIPE)
    cache = {}                             # страница и её виды с рамкой
    def page_of(k, u):
        key = (k, u['block'] if u else None)
        if key not in cache:
            if k not in cache: cache.clear(); cache[k] = Image.open(pages[k]).convert('RGB')
            cache[key] = lit(cache[k], u['box'] if u else None)
        return cache[key]
    plain = chrome(title, sub, False)       # заставка и последний кадр — без черты между страницей и окном
    card = plain.copy(); d = ImageDraw.Draw(card)
    band(d, 'Весь урок — с текстом', H // 2 - 120, ImageFont.truetype(FONT, 64), INK)
    band(d, 'и переводом слов', H // 2 - 40, ImageFont.truetype(FONT, 64), INK)
    band(d, 'niflaot.app', H // 2 + 90, ImageFont.truetype(FONT, 84), GOLD)
    band(d, 'Тания — урок в день · бесплатно', H // 2 + 190, ImageFont.truetype(FONT_UI, 38), INK)
    opening = hook_card(plain, hook['hook']) if hook else card
    cams = []
    for t, k, u in timeline:
        if k < 0: cams.append(None); continue
        pw, ph = Image.open(pages[k]).size
        cams.append(camera(u['box'] if u else None, pw, ph))
    i, MOVE, still = 0, 0.6, [None, None]
    for f in range(int(at * FPS)):
        t = f / FPS
        while i + 1 < len(timeline) and timeline[i + 1][0] <= t: i += 1
        t0, k, u = timeline[i]
        if k < 0: ff.stdin.write((card if k == -1 else opening).tobytes()); continue
        cam = cams[i]
        prev = cams[i - 1] if i and timeline[i - 1][1] == k else None
        moving = bool(prev and t - t0 < MOVE)
        if moving: cam = ease(prev, cam, (t - t0) / MOVE)
        if moving or still[0] != i:                                  # камера стоит — кадр тот же, меняется только полоса времени
            base = frame0.copy(); lit_page = page_of(k, u)
            if SIDE:
                key = ('side', k, u['block'] if u else None)
                if key not in cache: cache[key] = lit_page.resize((SIDE, VIEW), Image.LANCZOS)
                base.paste(cache[key], (0, TOP))
            base.paste(shot(lit_page, cam), (W - VW, TOP))
            still[:] = [None if moving else i, base]
        fr = still[1].copy()
        ImageDraw.Draw(fr).rectangle([0, H - 8, int(W * t / end), H], fill=GOLD)   # сколько прошло
        ff.stdin.write(fr.tobytes())
    ff.stdin.close()
    if ff.wait(): sys.exit('ffmpeg не собрал видео')
    print(f'{out}: {at:.0f} с, блоков {sum(1 for x in timeline if x[2])}')
    return out, at, title, sub


# ---------- YouTube ----------

def mishlei():
    """вход в YouTube и канал — одни на все видео проекта: scripts/mishlei-video.py"""
    spec = importlib.util.spec_from_file_location('mishlei_video', os.path.join(ROOT, 'scripts/mishlei-video.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def yt_upload(path, lesson, seconds, title, sub, privacy, playlist=None):
    m = mishlei()
    slides = json.load(open(os.path.join(ROOT, f'public/tanya/slides/{lesson}/slides.json'), encoding='utf-8'))['slides']
    names = [x['title'] for x in slides if x.get('title')]
    head = f'{title}: {names[0]}' if names else title
    short = seconds <= 180 and H > W
    body = '\n'.join([f'{title} · {sub}', *(f'— {n}' for n in names), '', 'Тания — урок в день: текст, перевод слов и слайды — бесплатно',
                      'https://niflaot.app/tanya/', '', 'Слайды — общественное достояние (CC0 1.0).', f'©niflaot.app {m.hebrew_year()}'])
    meta = {'snippet': {'title': (head[:90] + ' #Shorts') if short else head[:100], 'description': body[:4900],
                        'tags': ['Тания', 'Хасидут', 'Хабад', 'Алтер Ребе', 'Нифлаот'], 'categoryId': '27',
                        'defaultLanguage': 'ru', 'defaultAudioLanguage': 'ru'},
            'status': {'privacyStatus': privacy, 'selfDeclaredMadeForKids': False}}
    tok = m.yt_token()
    req = urllib.request.Request('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
                                 data=json.dumps(meta).encode(), method='POST',
                                 headers={'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json; charset=UTF-8',
                                          'X-Upload-Content-Type': 'video/mp4'})
    with urllib.request.urlopen(req) as r: loc = r.headers['Location']
    put = urllib.request.Request(loc, data=open(path, 'rb').read(), method='PUT', headers={'Content-Type': 'video/mp4', 'Authorization': f'Bearer {tok}'})
    with urllib.request.urlopen(put, timeout=900) as r: vid = json.load(r)['id']
    print(f'  YouTube: https://youtu.be/{vid} ({privacy}{", Short" if short else ""})')
    if playlist:
        pl = {'snippet': {'playlistId': playlist, 'resourceId': {'kind': 'youtube#video', 'videoId': vid}}}
        urllib.request.urlopen(urllib.request.Request('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet',
                               data=json.dumps(pl).encode(), method='POST',
                               headers={'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json'}))
    return vid


# ---------- Telegram ----------

def tg_send(path, lesson, seconds, title, sub, day=None, youtube=None):
    """видео — в русский канал (слайды и голос по-русски); подпись — урок и ссылка на день"""
    token, chat = os.environ.get('TELEGRAM_BOT_TOKEN'), os.environ.get('TELEGRAM_CHAT_RU')
    if not token or not chat: sys.exit('Telegram: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_RU не заданы')
    slides = json.load(open(os.path.join(ROOT, f'public/tanya/slides/{lesson}/slides.json'), encoding='utf-8'))['slides']
    names = [x['title'] for x in slides if x.get('title')]
    esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    link = f'https://niflaot.app/?ref=channel#/tanya{"/" + day if day else ""}'
    cap = [f'<b>{esc(title)}</b>' + (f' · {esc(sub)}' if sub else ''), *(f'— {esc(n)}' for n in names), '',
           f'Весь урок — текст, перевод слов и слайды: {link}']
    if youtube: cap.append(f'YouTube: https://youtu.be/{youtube}')
    r = subprocess.run(['curl', '-sS', '--max-time', '600', f'https://api.telegram.org/bot{token}/sendVideo',
                        '--form-string', f'chat_id={chat}', '--form-string', 'caption=' + '\n'.join(cap)[:1000],
                        '--form-string', 'parse_mode=HTML', '--form-string', 'supports_streaming=true',
                        '--form-string', f'width={W}', '--form-string', f'height={H}', '--form-string', f'duration={int(seconds)}',
                        '-F', f'video=@{path};type=video/mp4'], capture_output=True, text=True)
    try: ok = json.loads(r.stdout).get('ok')
    except ValueError: ok = False
    if not ok: sys.exit(f'Telegram: видео не отправлено: {r.stdout[:300] or r.stderr[:300]}')
    print('  Telegram: видео отправлено')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('lesson', nargs='?', help='урок: la-25-7 (папка public/tanya/slides/) или today — урок дня')
    ap.add_argument('--date', help='день для today: 2027-01-24 (иначе — сегодня)')
    ap.add_argument('--max', type=int, help='только урок до стольких секунд (по оценке); длиннее — пропустить')
    ap.add_argument('--upload', choices=['public', 'unlisted', 'private'], help='загрузить на YouTube')
    ap.add_argument('--playlist', help='id плейлиста YouTube')
    ap.add_argument('--telegram', action='store_true', help='отправить видео в русский канал Telegram')
    ap.add_argument('--yt-check', action='store_true', help='только проверить вход в YouTube и показать канал')
    ap.add_argument('--tts', default='gemini', choices=['gemini', 'none'])
    ap.add_argument('--format', default='auto', choices=['auto', 'portrait', 'landscape'], help='auto: до 3 минут — вертикальный, длиннее — альбомный')
    ap.add_argument('--slides', help='только эти страницы: 1 · 1,2')
    ap.add_argument('--out', default=os.path.join(ROOT, 'out/tanya-video'))
    a = ap.parse_args()
    if a.yt_check or a.upload:   # вход — до сборки: не тратить голос на видео, которое некуда загрузить
        m = mishlei(); m.yt_channel(m.yt_token())
        if a.yt_check: return
    if a.telegram and not (os.environ.get('TELEGRAM_BOT_TOKEN') and os.environ.get('TELEGRAM_CHAT_RU')):
        sys.exit('Telegram: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_RU не заданы')
    lesson, day = a.lesson, None
    if not lesson: ap.error('нужен урок или today')
    if lesson == 'today':
        day = a.date or dt.date.today().isoformat()
        ids = say('--day', day)
        if not ids: print(f'{day}: слайдов урока дня нет — видео не делается'); return
        lesson = ids[0]; print(f'{day}: урок {lesson}')
    units = say(lesson)
    if a.max and estimate(units) > a.max:
        print(f'{lesson}: ≈ {estimate(units):.0f} с — длиннее {a.max} с, пропущен (--max)'); return
    os.makedirs(a.out, exist_ok=True)
    out, seconds, title, sub = make(lesson, a.tts, a.out, {int(x) for x in a.slides.split(',')} if a.slides else None, units, a.format)
    vid = yt_upload(out, lesson, seconds, title, sub, a.upload, a.playlist) if a.upload else None
    if a.telegram: tg_send(out, lesson, seconds, title, sub, day, vid if a.upload == 'public' else None)


if __name__ == '__main__':
    main()
