#!/usr/bin/env python3
"""
Один раз, на своём компьютере: получить YOUTUBE_REFRESH_TOKEN для .github/workflows/mishlei-video.yml.

1. console.cloud.google.com → новый проект → «APIs & Services» → включить «YouTube Data API v3».
2. «OAuth consent screen»: External, добавить свой Google-аккаунт в «Test users»; затем «Publish app»
   (в режиме Testing токен живёт 7 дней).
3. «Credentials» → «Create credentials» → «OAuth client ID» → тип «Desktop app» → скачать Client ID и Client secret.
4. python3 scripts/youtube-token.py <CLIENT_ID> <CLIENT_SECRET>
   Откроется браузер: войти в аккаунт, которому принадлежит канал (если каналов несколько — выбрать нужный).
5. GitHub → Settings → Secrets and variables → Actions: YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN.
"""
import http.server, json, sys, urllib.parse, urllib.request, webbrowser

if len(sys.argv) != 3:
    sys.exit(__doc__)
cid, secret = sys.argv[1:]
PORT = 8765
redirect = f'http://127.0.0.1:{PORT}'
url = 'https://accounts.google.com/o/oauth2/v2/auth?' + urllib.parse.urlencode({
    'client_id': cid, 'redirect_uri': redirect, 'response_type': 'code', 'access_type': 'offline', 'prompt': 'consent',
    'scope': 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube'})
code = {}


class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        code.update(urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query))
        self.send_response(200); self.send_header('Content-Type', 'text/plain; charset=utf-8'); self.end_headers()
        self.wfile.write('Готово, окно можно закрыть.'.encode())

    def log_message(self, *a):
        pass


print('Открываю браузер. Если не открылся — откройте ссылку:\n', url)
webbrowser.open(url)
http.server.HTTPServer(('127.0.0.1', PORT), H).handle_request()
if 'code' not in code:
    sys.exit(f'нет кода: {code}')
body = urllib.parse.urlencode({'code': code['code'][0], 'client_id': cid, 'client_secret': secret,
                               'redirect_uri': redirect, 'grant_type': 'authorization_code'}).encode()
tok = json.load(urllib.request.urlopen('https://oauth2.googleapis.com/token', body))
print('\nYOUTUBE_REFRESH_TOKEN =', tok.get('refresh_token') or f'не выдан: {tok}')
