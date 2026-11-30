#!/usr/bin/env python3
"""
Сидур со звуком (владелец, 30.11.2026: «автор thetalkingsiddur.com разрешил брать записи»): какая запись к какому месту текста.

    python3 scripts/siddur-audio.py <папка с mp3>   →   public/reading/siddur/audio.json

Список записей по молитвам — scripts/siddur-audio-list.json (названия и файлы с сайта thetalkingsiddur.com, порядок — как в их
плейлистах; «match» — с каких слов она начинается, если название неоднозначно; «in» — в каком разделе; «until» — где запись кончается, если не там, где начинается следующая). Начало записи ищется в нашем тексте
(public/reading/siddur/<молитва>-he.json) по первым словам названия: буквы без огласовок, без ו / י, «ה» = יְיָ, אלקי = אלהי;
из всех мест берётся возрастающая цепочка с наибольшим числом совпадений (динамика), при равенстве — больше начал строк.
Место — [раздел, строка, номер слова в строке] — номер считает все слова строки, и скрытые вставки (как `src` в splitLines).
Паузы чтеца — ffmpeg silencedetect (порог — средняя громкость записи −14 dB, от 0,25 с): по ним страница раскладывает слова записи (src/core/siddurAudio.ts).
Сами mp3 в git не кладутся: .github/workflows/siddur-audio.yml берёт их с сайта и кладёт в R2 (`files` — id → имя файла там).
"""
import hashlib, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SID = ROOT / 'public' / 'reading' / 'siddur'
LIST = json.loads((ROOT / 'scripts' / 'siddur-audio-list.json').read_text(encoding='utf-8'))
BASE = 'https://pub-17bc5757762c4b4d98f8017e0fba2220.r2.dev/siddur-audio/'
SOURCE = 'https://thetalkingsiddur.com/audios/'
# названия плейлистов, которых нет в нашем тексте теми же словами
ALIAS = {
    'שְׁמוֹנָה עֶשְרה': 'אֲדֹנָי שְׂפָתַי תִּפְתָּח',
    'בָּרוּךְ...יוֹצֵר אוֹר': 'בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם יוֹצֵר',
    'הָרַחֲמָן הוּא יְזַכֵּנוּ...מַגְדִּיל': 'הָרַחֲמָן הוּא יְזַכֵּנוּ',
    'ה צְבָקוֹת': 'יְיָ צְבָאוֹת עִמָּנוּ',
    'הַלְלוּיָהּ, שִׁירוּ להַ שִׁיר חָדָשׁ': 'הַלְלוּיָהּ שִׁירוּ',
    'הַלְלוּיָהּ, הַלְלוּ קל בְּקָדְשׁוֹ': 'הַלְלוּיָהּ הַלְלוּ אֵל',
    'אֶת שֵׁם הָקל': 'אֶת שֵׁם הָאֵל',
}
WORD = r"[א-תיִ-ﭏ][א-ת־יִ-ﭏ֑-ׇװ-״'\"]*"
TOKEN = re.compile(r"⟦\?(!?)([a-z0-9]+)⟧|⟦/⟧|⟦([a-z0-9-]+)⟧|" + WORD)


def key(w: str) -> str:
    w = re.sub(r'[֑-ׇ׳״\'"]', '', w)
    w = w.translate(str.maketrans('ךםןףץ', 'כמנפצ'))
    if w in ('ה', 'יי') or re.fullmatch(r'[והבלמש]?יי', w):
        return 'יי'
    if w.startswith(('אלק', 'ואלק')):
        w = w.replace('ק', 'ה', 1)
    return re.sub(r'[וי]', '', w)


def tokens(prayer: str):
    data = json.loads((SID / f'{prayer}-he.json').read_text(encoding='utf-8'))
    out = []  # (раздел, строка, номер слова, слово)
    for si, s in enumerate(data['sections']):
        for li, line in enumerate(s['lines']):
            ti = 0
            for m in TOKEN.finditer(line):
                if m.group(2) is not None or m.group(0) == '⟦/⟧' or m.group(3) is not None:
                    continue
                out.append((si, li, ti, m.group(0)))
                ti += 1
    return out


def candidates(toks, parts, owner, title):
    tw = [key(w) for pt in re.findall(WORD, title.replace('...', ' ')) for w in pt.split('־')]
    tw = [w for w in tw if w][:3]
    n = len(tw)
    found = [owner[p] for p in range(len(parts) - n + 1) if parts[p:p + n] == tw and (p == 0 or owner[p] != owner[p - 1])]
    out = {}
    for c in found:  # «צִוָּנוּ עַל דִּבְרֵי תוֹרָה» — запись с начала благословения (такое начало — не «настоящее» начало строки)
        ti = toks[c][2]
        if 0 < ti <= 12 and key(toks[c - ti][3]) == 'ברכ':
            out.setdefault(c - ti, False)
        else:
            out[c] = ti == 0
    return sorted(out.items())


def place(prayer: str, recs: list) -> list:
    toks = tokens(prayer)
    parts, owner = [], []
    for ti, t in enumerate(toks):
        for pt in t[3].split('־'):
            if key(pt):
                parts.append(key(pt))
                owner.append(ti)
    titles = [s['title'] for s in json.loads((SID / f'{prayer}-he.json').read_text(encoding='utf-8'))['sections']]
    cands = [[(c, st) for c, st in candidates(toks, parts, owner, r.get('match') or ALIAS.get(r['title'], r['title']))
              if not r.get('in') or titles[toks[c][0]] == r['in']] for r in recs]
    # последняя позиция → (совпадений, из них с начала строки, −сумма разрывов, выбор)
    states = {-1: (0, 0, 0, ())}
    for k, cs in enumerate(cands):
        new = dict(states)
        for last, (cnt, st, gap, path) in states.items():
            for c, at_start in cs:
                if c > last:
                    cand = (cnt + 1, st + at_start, gap - (c - last), path + ((k, c),))
                    if c not in new or cand[:3] > new[c][:3]:
                        new[c] = cand
        best, keep = (-1, -1), {}
        for pos, v in sorted(new.items()):
            if pos == -1 or v[:2] > best:
                keep[pos] = v
                best = max(best, v[:2])
        states = keep
    chosen = dict(max(states.values(), key=lambda v: v[:3])[3])
    out = []
    starts = sorted(chosen.values())
    for k, r in enumerate(recs):
        if k not in chosen:
            print(f'  {prayer}: не нашлось место записи «{r["title"]}» ({r["file"]})', file=sys.stderr)
            continue
        a = chosen[k]
        e = next((s for s in starts if s > a), len(toks))
        if r.get('until'):
            u = [c for c, _ in candidates(toks, parts, owner, r['until']) if c > a]
            if u:
                e = u[0]
        pos = lambda i: list(toks[i][:3]) if i < len(toks) else None
        out.append({'file': r['file'], 'a': pos(a), 'e': pos(e)})
    return out


def pauses(path: Path):
    # порог тишины — от средней громкости записи (−14 dB от неё, в пределах −40…−25): записи сделаны с разным уровнем шума
    vol = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    mean = float(re.search(r'mean_volume: (-?[\d.]+) dB', vol).group(1))
    noise = max(-40.0, min(-25.0, mean - 14))
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', f'silencedetect=noise={noise:.1f}dB:d=0.25', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)]).strip())
    return round(dur, 2), [[round(s, 2), round(e, 2)] for s, e in zip(starts, ends)]


def main() -> None:
    mp3 = Path(sys.argv[1])
    files, ids, prayers = {}, {}, {}
    for prayer, recs in LIST.items():
        rows = []
        for r in place(prayer, recs):
            f = r['file']
            if f not in ids:
                ids[f] = 'a' + hashlib.sha1(f.encode()).hexdigest()[:10]  # от имени файла — не меняется, если список вырос
                files[ids[f]] = f
            d, p = pauses(mp3 / f)
            rows.append({'id': ids[f], 'd': d, 'a': r['a'], 'e': r['e'], 'p': p})
        prayers[prayer] = rows
        print(f'{prayer}: {len(rows)} из {len(recs)} записей')
    out = {'base': BASE, 'source': SOURCE, 'files': files, 'prayers': prayers}
    (SID / 'audio.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
