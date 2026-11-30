#!/usr/bin/env python3
"""
«Святой язык» детям — «Основа: слова Торы» (владелец, 30.11.2026: «детям — частотное ядро слов Торы, главы — бонус»): самые частые
слова пяти книг Торы, которые есть в словаре Танаха с переводом на ru / en / de (src/tanakh/words.json и words/<язык>.json), —
без имён, мест, Имён Всевышнего, арамейских и служебных пометок «(указывает на…)». Частота — по леммам Open Scriptures Hebrew Bible
(CC BY 4.0; кэш — `python3 scripts/fetch-words.py fetch`).

    python3 scripts/lashon-torah-core.py      # → src/lashon/torah-core.json
"""
import collections, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WLC = ROOT / '.cache' / 'oshb' / 'wlc'
TORAH = ['Gen', 'Exod', 'Lev', 'Num', 'Deut']
N = 300

words = json.loads((ROOT / 'src' / 'tanakh' / 'words.json').read_text())['words']
tr = {l: json.loads((ROOT / 'src' / 'tanakh' / 'words' / f'{l}.json').read_text()) for l in ('ru', 'en', 'de')}
ok = {w['id']: w for w in words
      if not w.get('aram') and not re.match(r'np|n-pr', w['pos']) and all(w['id'] in tr[l] for l in tr)
      and not tr['ru'][w['id']].startswith('(')
      # the Names (written as the project writes them: אֱלֹקִים, אֵ-ל, אֲדֹ-נָי, שַׁ-דַּי) — never a word of a game
      and '-' not in w['he'] and not re.sub(r'[\u0591-\u05C7]', '', w['he']).startswith(('אלק', 'יהו'))}
merged = {}
fw = (ROOT / 'scripts' / 'fetch-words.py').read_text()
for a, b in re.findall(r"'(\d+)':\s*'(\d+)'", fw[fw.find('MERGE'):]):
    merged.setdefault(a, b)
count = collections.Counter()
for b in TORAH:
    text = (WLC / f'{b}.xml').read_text(encoding='utf-8')
    for lem in re.findall(r'<w lemma="([^"]*)"', text):
        for part in lem.split('/'):
            m = re.match(r'(\d+)', part.strip())
            if m:
                n = merged.get(m[1], m[1])
                if n in ok:
                    count[n] += 1
ids = [n for n, _ in count.most_common(N)]
out = {'source': 'Open Scriptures Hebrew Bible (CC BY 4.0): lemma frequency in the five books of the Torah', 'ids': ids, 'n': [count[i] for i in ids]}
(ROOT / 'src' / 'lashon' / 'torah-core.json').write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(len(ids), 'words; the first:', ' '.join(ok[i]['he'] for i in ids[:25]))
