#!/usr/bin/env python3
"""
«Письмо Рамбана» — иврит с огласовками (владелец, 07.12.2026: «письмо Рамбана без огласовок, и транслит показывает ерунду»).
Огласованный текст — версия «HeWiki» (Викитека, CC BY-SA) из выгрузки Sefaria:
  storage.googleapis.com/sefaria-export/json/Musar/Rishonim/Iggeret HaRamban/Hebrew/HeWiki.json
Скрипт кладёт его в `public/reading/ramban-letter.json` слово к слову с пословным переводом (`gloss`): куски сопоставляются по буквам
без огласовок (полное / краткое написание — то же слово), ссылки на стихи в скобках и кавычки убираются. Где в нашем тексте было
сокращение (הקב״ה, ב״ה), стоит полное — и перевод делится на слова; слова, которых в версии Викитеки нет, — с огласовками проекта.

    python3 scripts/ramban-letter-nikud.py <HeWiki.json>
"""
import difflib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'reading' / 'ramban-letter.json'
LANGS = ('ru', 'en', 'de', 'uk')
letters = lambda w: re.sub(r'[^א-ת]', '', w)
# слова нашего текста, которых нет в версии Викитеки, — с огласовками проекта
OWN = {'יהיה': 'יִהְיֶה', 'העומד': 'הָעוֹמֵד'}
# сокращения → полные слова и перевод по словам
EXPAND = {
    ('הקבה',): (['הַקָּדוֹשׁ', 'בָּרוּךְ', 'הוּא,'], {'ru': ['Святым,', 'благословен', 'Он'], 'en': ['the Holy One,', 'blessed', 'be He'],
                                               'de': ['dem Heiligen,', 'gelobt', 'sei Er'], 'uk': ['Святим,', 'благословенний', 'Він']}),
    ('בה',): (None, {'ru': ['благословен', 'Он'], 'en': ['blessed', 'be He'], 'de': ['gelobt', 'sei Er'], 'uk': ['благословенний', 'Він']}),
}
# у Рамбана (и в Коэлет 11:10) — «וְהָסֵר»
GLOSS_FIX = {(1, 'והסר'): {'ru': 'и удали', 'en': 'And remove', 'de': 'Und entferne', 'uk': 'і видали'}}


def toks(s: str) -> list[str]:
    return [w for w in s.split() if re.search(r'[א-ת]', w)]


def main() -> None:
    wiki = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))['text']
    d = json.loads(OUT.read_text(encoding='utf-8'))
    verses, gloss = [], {L: [] for L in LANGS}
    for i, (ours, voc) in enumerate(zip(d['verses'], wiki)):
        voc = re.sub(r'\s*\([^)]*\)', '', voc).replace('–', ' ')
        # ״ внутри сокращения (ז״ל) — гершаим; остальные " — кавычки цитат, их нет
        voc = re.sub(r'(?<=[\u05D0-\u05EA\u0591-\u05C7])"(?=[\u05D0-\u05EA])', '״', voc).replace('"', '')
        # Имя вне текста Танаха — как в уроках проекта: אֱלֹקִים
        voc = voc.replace('לֵאלֹהִים', 'לֵאלֹקִים')
        ta, tb = toks(ours), toks(voc)
        sa, sb = [letters(w) for w in ta], [letters(re.sub(r'[֑-ׇ]', '', w)) for w in tb]
        g = {L: d['gloss'][L][i] for L in LANGS}
        assert all(len(g[L]) == len(ta) for L in LANGS), i
        words, gl = [], {L: [] for L in LANGS}
        for op, a1, a2, b1, b2 in difflib.SequenceMatcher(None, sa, sb, autojunk=False).get_opcodes():
            if op == 'equal' or (op == 'replace' and a2 - a1 == b2 - b1):
                for k in range(a2 - a1):
                    words.append(tb[b1 + k])
                    for L in LANGS:
                        gl[L].append(GLOSS_FIX.get((i, sb[b1 + k]), {}).get(L, g[L][a1 + k]))
                continue
            # сокращение в нашем тексте → полные слова у Викитеки
            a, b = a1, b1
            while a < a2:
                exp = EXPAND.get((sa[a],))
                if exp:
                    full, parts = exp
                    n = len(parts['ru'])
                    words += full or tb[b:b + n]
                    for L in LANGS:
                        gl[L] += parts[L]
                    b += n
                elif b < b2 and sa[a] == sb[b] or (b < b2 and difflib.SequenceMatcher(None, sa[a], sb[b]).ratio() > .6):
                    words.append(tb[b])
                    for L in LANGS:
                        gl[L].append(g[L][a])
                    b += 1
                elif sa[a] in OWN:
                    words.append(OWN[sa[a]] + re.sub(r'[א-ת֑-ׇ]', '', ta[a]))
                    for L in LANGS:
                        gl[L].append(g[L][a])
                else:
                    raise SystemExit(f'абзац {i + 1}: не сопоставлено «{ta[a]}» ({sa[a1:a2]} ↔ {sb[b1:b2]})')
                a += 1
            if b < b2 and not (op == 'replace' and EXPAND.get((sa[a1],))):
                raise SystemExit(f'абзац {i + 1}: лишние слова Викитеки {tb[b:b2]}')
        verses.append(' '.join(words))
        for L in LANGS:
            gloss[L].append(gl[L])
            assert len(gl[L]) == len(words), (i, L)
    d['verses'] = verses
    d['gloss'] = gloss
    d['heSource'] = 'Hebrew Wikisource (HeWiki), CC BY-SA 4.0 — via Sefaria'
    d['sourceTitle'] = 'Sefaria · Iggeret HaRamban — Hebrew Wikisource, CC BY-SA 4.0'
    OUT.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{OUT.relative_to(ROOT)}: {len(verses)} абзацев, {sum(len(x) for x in gloss["ru"])} слов')


if __name__ == '__main__':
    main()
