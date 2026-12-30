#!/usr/bin/env python3
"""«Рассказы Танаха» на YouTube — подкаст с заставкой: выпуск подкаста (mp3 из релиза `podcast`, scripts/podcast.ts)
и неподвижная картинка — рисунок рассказа, название, книга. Один рассказ — одно видео 1920×1080.

  python3 scripts/story-video.py [--lang ru] [--max 2] [--spread 4] [--upload public|unlisted|private] [--only 1] [--out папка]

Без --upload — только файлы. С ним: не больше --max видео в день (по дате в списке), первое выходит сразу, следующие YouTube
открывает сам через --spread часов; что уже загружено — youtube.json в том же релизе (нужен gh с GH_TOKEN). В Шабат — ничего.
Секреты — как у «Мишлей»: YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN; плейлист — YOUTUBE_PLAYLIST.
Нужны ffmpeg, pip: cairosvg pillow."""
import argparse, base64, datetime as dt, html, io, json, os, subprocess, sys, textwrap, urllib.error, urllib.parse, urllib.request
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://github.com/TeacherRG/Niflaot/releases/download/podcast'
W, H = 1920, 1080
UI = {
    'ru': dict(show='Рассказы Танаха', story='Рассказ', more='Текст рассказа, рисунок и вопросы «Проверьте себя»:', pod='Подкаст:',
               voice='Читает синтезированный голос.', tags=['Танах', 'рассказы Танаха', 'Пророки', 'Писания', 'детям', 'Нифлаот', 'аудиокнига']),
    'en': dict(show='Stories of the Tanakh', story='Story', more='The text, a picture and “Check yourself” questions:', pod='Podcast:',
               voice='Read by a synthesized voice.', tags=['Tanakh', 'Bible stories', 'Prophets', 'Writings', 'for kids', 'Niflaot']),
    'de': dict(show='Geschichten des Tanach', story='Geschichte', more='Text, Bild und Fragen zur Selbstkontrolle:', pod='Podcast:',
               voice='Gelesen von einer synthetischen Stimme.', tags=['Tanach', 'Propheten', 'Schriften', 'für Kinder', 'Niflaot']),
}
FEED = {'ru': 'podcast-stories.xml', 'en': 'podcast-stories-en.xml', 'de': 'podcast-stories-de.xml'}


def stories(lang):
    """рассказы Пророков и Писаний по порядку чтения: [(n, название, книга)]"""
    d = json.load(open(os.path.join(ROOT, 'public/stories', '' if lang == 'ru' else lang, 'index.json'), encoding='utf-8'))
    return [(s['n'], s['t'], b['title']) for b in d['books'] if b['section'] != 'torah' for s in b['stories']]


def cover(n, title, book, lang, k, out):
    """заставка: рисунок рассказа во весь кадр, внизу тёмная полоса — «Рассказы Танаха · книга», название, niflaot.app"""
    import cairosvg
    from PIL import Image
    art = Image.open(io.BytesIO(cairosvg.svg2png(url=os.path.join(ROOT, f'public/stories/art/{n}.svg'), output_width=W))).convert('RGB').resize((W, H))
    lines = textwrap.wrap(title, 34)[:3]
    size = 84 if len(lines) == 1 else 72 if len(lines) == 2 else 60
    top = H - 190 - size * 1.18 * len(lines)
    e = html.escape
    text = ''.join(f'<text x="96" y="{top + 78 + size * 1.18 * (i + 1):.0f}" font-size="{size}" font-weight="bold" fill="#fff">{e(l)}</text>' for i, l in enumerate(lines))
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" font-family="DejaVu Serif, Noto Serif, Liberation Serif, serif">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1026" stop-opacity="0"/><stop offset=".3" stop-color="#0B1026" stop-opacity=".82"/><stop offset="1" stop-color="#0B1026" stop-opacity=".95"/></linearGradient></defs>
<rect x="0" y="{top - 130:.0f}" width="{W}" height="{H - top + 130:.0f}" fill="url(#g)"/>
<text x="96" y="{top + 44:.0f}" font-size="40" fill="#E8C86A" letter-spacing="2">{e(UI[lang]["show"])} · {e(book)} · {k}</text>
{text}
<text x="{W - 96}" y="{H - 54}" font-size="36" fill="#E8C86A" text-anchor="end">niflaot.app</text>
</svg>'''
    over = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGBA')
    art.paste(over, (0, 0), over)
    art.save(out)


def yt_token():
    need = ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REFRESH_TOKEN']
    if any(not os.environ.get(k) for k in need): sys.exit('YouTube: нет секретов ' + ', '.join(need))
    data = urllib.parse.urlencode({'client_id': os.environ[need[0]], 'client_secret': os.environ[need[1]],
                                   'refresh_token': os.environ[need[2]], 'grant_type': 'refresh_token'}).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request('https://oauth2.googleapis.com/token', data=data)) as r:
            return json.load(r)['access_token']
    except urllib.error.HTTPError as e:
        sys.exit(f'YouTube: вход не удался — {e.code} {e.read().decode()[:300]}')


def yt_upload(tok, path, meta, playlist):
    req = urllib.request.Request('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
                                 data=json.dumps(meta).encode(), method='POST',
                                 headers={'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4'})
    with urllib.request.urlopen(req) as r:
        loc = r.headers['Location']
    put = urllib.request.Request(loc, data=open(path, 'rb').read(), method='PUT', headers={'Content-Type': 'video/mp4', 'Authorization': f'Bearer {tok}'})
    with urllib.request.urlopen(put, timeout=900) as r:
        vid = json.load(r)['id']
    if playlist:
        pl = {'snippet': {'playlistId': playlist, 'resourceId': {'kind': 'youtube#video', 'videoId': vid}}}
        try:
            urllib.request.urlopen(urllib.request.Request('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', data=json.dumps(pl).encode(),
                                   method='POST', headers={'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json'}))
        except urllib.error.HTTPError as e:  # видео уже на канале: плейлист — не повод упасть и загрузить его завтра ещё раз
            print(f'  ⚠ плейлист: {e.code} {e.read().decode()[:200]}')
    return vid


def get_json(url):
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            return json.load(r)
    except Exception:  # noqa: BLE001
        return {}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lang', default='ru', choices=list(UI))
    ap.add_argument('--max', type=int, default=2, help='видео в день')
    ap.add_argument('--spread', type=float, default=4, help='часов между публикациями')
    ap.add_argument('--upload', choices=['public', 'unlisted', 'private'])
    ap.add_argument('--only', type=int, help='только этот рассказ (номер)')
    ap.add_argument('--out', default=os.path.join(ROOT, 'out/story-video'))
    a = ap.parse_args()
    now = dt.datetime.now(dt.timezone.utc)
    local = now.astimezone(ZoneInfo('Europe/Vienna'))
    if a.upload and (local.weekday() == 5 or (local.weekday() == 4 and local.hour >= 13)):
        print('Шабат — ничего не публикуем'); return
    lang, ui = a.lang, UI[a.lang]
    episodes = get_json(f'{BASE}/episodes.json').get(lang, {})
    done = get_json(f'{BASE}/youtube.json') if a.upload else {}
    mine = done.setdefault(lang, {})
    today = local.date().isoformat()
    left = a.max - sum(1 for v in mine.values() if v.get('day') == today) if a.upload else a.max
    os.makedirs(a.out, exist_ok=True)
    tok = yt_token() if a.upload else None
    made = 0
    for k, (n, title, book) in enumerate(stories(lang), 1):
        if made >= left: break
        slug = f'story-{n}'
        ep = episodes.get(slug)
        if a.only and n != a.only: continue
        if not ep or (a.upload and mine.get(slug, {}).get('ep') == ep['id']): continue
        # по порядку: рассказ, чей выпуск ещё не записан, не пропускаем — ждём его
        mp3, png, mp4 = (os.path.join(a.out, f'{lang}-{slug}.{x}') for x in ('mp3', 'png', 'mp4'))
        urllib.request.urlretrieve(f'{BASE}/{ep["file"]}', mp3)
        cover(n, title, book, lang, k, png)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-loop', '1', '-framerate', '2', '-i', png, '-i', mp3, '-c:v', 'libx264', '-tune', 'stillimage',
                        '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-r', '2', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', mp4], check=True)
        print(f'{slug}: «{title}» — {ep["seconds"] // 60} мин, {os.path.getsize(mp4) / 1e6:.1f} МБ')
        made += 1
        if not a.upload: continue
        intro = json.load(open(os.path.join(ROOT, 'public/stories', '' if lang == 'ru' else lang, f'{n}.json'), encoding='utf-8')).get('intro', '')
        link = f'https://niflaot.app/{"" if lang == "ru" else lang + "/"}stories/{n}/?ref=youtube'
        meta = {'snippet': {'title': f'{title} | {ui["show"]} · {book}'[:100],
                            'description': f'{intro}\n\n{ui["story"]} {k} · {book}\n{ui["more"]} {link}\n{ui["pod"]} https://niflaot.app/{FEED[lang]}\n\n{ui["voice"]}\n© niflaot.app'[:4900],
                            'tags': ui['tags'], 'categoryId': '27', 'defaultLanguage': lang, 'defaultAudioLanguage': lang},
                'status': {'privacyStatus': a.upload, 'selfDeclaredMadeForKids': False}}
        at = None
        if made > 1 and a.upload == 'public':
            at = now + dt.timedelta(hours=a.spread * (made - 1))
            if at.astimezone(ZoneInfo('Europe/Vienna')).weekday() == 4 and at.astimezone(ZoneInfo('Europe/Vienna')).hour >= 13: break
            meta['status'].update(privacyStatus='private', publishAt=at.strftime('%Y-%m-%dT%H:%M:%S.0Z'))
        vid = yt_upload(tok, mp4, meta, os.environ.get('YOUTUBE_PLAYLIST'))
        print(f'  YouTube: https://youtu.be/{vid}' + (f' (выйдет {at:%H:%M} UTC)' if at else ''))
        mine[slug] = {'id': vid, 'ep': ep['id'], 'day': today}
        # список — сразу после каждой загрузки: упадёт следующая — эта не загрузится второй раз
        p = os.path.join(a.out, 'youtube.json')
        json.dump(done, open(p, 'w'), indent=1)
        subprocess.run(['gh', 'release', 'upload', 'podcast', p, '--clobber'], check=True)
    if not made: print('story-video: новых выпусков нет')


if __name__ == '__main__':
    main()
