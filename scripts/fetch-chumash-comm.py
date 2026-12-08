#!/usr/bin/env python3
"""Комментарии к «Хумашу — главе недели» (`#/reading/chumash`): Раши и «Кицур Бааль ґа-Турим» на всю Тору, по стихам.

    python3 scripts/fetch-chumash-comm.py      # → public/reading/torah/comm/<rashi|turim>-<язык>/<книга>.json

Из открытой выгрузки Sefaria (из контейнера Claude она бывает закрыта — тогда в GitHub Actions):
  rashi-he  — Раши, издание «On Your Way» (Public Domain);
  rashi-en  — Rashi Chumash, Metsudah Publications, 2009 (CC-BY);
  rashi-de  — Raschis Pentateuchkommentar, пер. р. Зелига Бамбергера, Гамбург, 1922 (Public Domain) — в выгрузке только Берешит,
              к остальным книгам немецкий сайт показывает английский;
  turim-he  — «Кицур Бааль ґа-Турим» (сокращённый комментарий, тот, что печатают в Хумашах), «On Your Way» (Public Domain).
Полного «Бааль ґа-Турима» в открытой выгрузке нет (только несколько комментариев к Берешит); английский «Кицур» есть
лишь у части стихов Берешит — не берём. Русского Раши нет: перевод проекта (как в Пророках) — по мере сил.
Файл: {"<глава>:<стих>": [комментарий, …]} — у комментария начало — слова стиха в <b>; Имена в иврите — ה׳ (как в
комментариях Пророков), в переводах — G-d, L-rd, G-tt (clean() проекта). Нумерация стихов — еврейская, как наш текст Торы.
"""
import importlib.util, json, re, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'reading' / 'torah' / 'comm'
TEXT = ROOT / 'public' / 'reading' / 'torah' / 'text'

_spec = importlib.util.spec_from_file_location('fetch_tanakh', ROOT / 'scripts' / 'fetch-tanakh.py')
ft = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ft)
fs = ft.fs

BOOKS = ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']
R = 'Tanakh/Rishonim on Tanakh/'
SETS = {
    'rashi-he': (R + 'Rashi/Torah/Rashi on {b}/Hebrew/On Your Way.json', 'he'),
    'rashi-en': (R + 'Rashi/Torah/Rashi on {b}/English/Rashi Chumash, Metsudah Publications, 2009.json', 'en'),
    'rashi-de': (R + 'Rashi/Torah/Rashi on {b}/English/Raschis Pentateuchkommentar, trans. Rabb. Dr. Selig Bamberger, Hamburg, 1922. Edited by Igor Itkin [de].json', 'de'),
    'turim-he': (R + "Kitzur Ba'al HaTurim/Torah/Kitzur Ba'al HaTurim on {b}/Hebrew/On Your Way.json", 'he'),
}
FREE = ('Public Domain', 'CC0', 'CC-BY')


def names(t):
    """respect_names() проекта и ещё Имя с огласовками внутри перевода: «Adonoy (יְהֹוָה)» → «Adonoy (ה׳)»;
    немецкие сложные слова — G-ttheit, G-ttvertrauen."""
    t = fs.respect_names(t)
    t = re.sub(r'[א-ת\u0591-\u05C7]+', lambda m: re.sub(r'^([ובכלמש]?)יהוה$', r'\1ה׳', re.sub(r'[\u0591-\u05C7]', '', m.group())) if re.sub(r'[\u0591-\u05C7]', '', m.group()).endswith('יהוה') else m.group(), t)
    return re.sub(r'\bGott(?=[a-zäöüß])', 'G-tt', t)


def html(t, lang):
    if lang == 'he': return ft.comm_html(t, lang)
    # в переводах встречаются слова на иврите: Имена в них — как в иврите комментария (ה׳, אלקים); «ה'» тут часто буква ה — не трогаем
    if lang == 'en': return names(ft.comm_html(t, lang))
    # немецкий: clean() с Именами; слова стиха в <b> — на иврите: ה' → ה׳, אלהים → אלקים
    t = re.sub(r'</?i>', '', fs.clean(ft.strip_footnotes(t.replace('\u200e', '').replace('\u200f', '')), lang)).strip()
    t = names(re.sub(r"(?<![\u05B0-\u05BD\u05BF-\u05C7א-ת])((?:[ובכלמש])?)ה'(?![א-ת])", r'\1ה׳', t))
    return t.replace('<b> ', ' <b>').replace(' </b>', '</b> ')


def main():
    meta = {'books': {}}
    for name, (path, lang) in SETS.items():
        (OUT / name).mkdir(parents=True, exist_ok=True)
        total = 0
        for b in BOOKS:
            try:
                d = fs.load(path.format(b=b))
            except urllib.error.HTTPError as e:
                if e.code == 404 and name == 'rashi-de':
                    print(f'{name}: {b} — нет в выгрузке')
                    continue
                raise
            if d.get('license') not in FREE: raise SystemExit(f'{name} {b}: лицензия {d.get("license")!r}')
            verses = json.loads((TEXT / f'{b}.json').read_text())
            out = {}
            for ci, ch in enumerate(d['text']):
                for vi, xs in enumerate(ch or []):
                    if isinstance(xs, str): xs = [xs]
                    got = [h for h in (html(x, lang) for x in xs if isinstance(x, str) and x.strip()) if h]
                    if not got: continue
                    key = f'{ci + 1}:{vi + 1}'
                    if key not in verses: raise SystemExit(f'{name} {b} {key}: такого стиха в нашем тексте нет')
                    out[key] = got
            (OUT / name / f'{b}.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
            total += sum(len(x) for x in out.values())
            meta[name] = fs.meta(d)
            meta['books'].setdefault(name, []).append(b)
        print(f'{name}: {total} комментариев')
    (OUT / 'index.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
