#!/usr/bin/env python3
"""
Слайды одного урока Тании или главы дня «Мишне Торы» — одним PDF, чтобы их можно было скачать и распечатать (владелец, 26–27.12.2026).
python3 scripts/slides-pdf.py <папка для PDF> [<папка слайдов> …]   (без списка — вся Тания и весь Рамбам)
→ <папка>/<папка слайдов>.pdf: страница — один слайд целиком; книжный слайд — лист A4 (210 × 297 мм), лежачий — ширина 297 мм.
Порядок слайдов — из public/tanya|rambam/slides/<id>/slides.json (тот же, что на сайте). Запускает .github/workflows/tanya-slides-pdf.yml,
он же кладёт файлы в R2: <папка слайдов>/slides.pdf (адреса — tanyaPdf в src/core/tanya.ts, rambamPdf в src/core/rambam.ts). Нужен Pillow.
"""
import json
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SLIDES = ROOT / 'rambam-slides'


def meta_of(name: str) -> Path:
    return ROOT / 'public' / ('tanya' if name.startswith('tanya-') else 'rambam') / 'slides' / name.removeprefix('tanya-') / 'slides.json'


def build(name: str, out: Path) -> int:
    meta = json.loads(meta_of(name).read_text('utf-8'))
    pages = [Image.open(SLIDES / name / s['img']).convert('RGB') for s in meta['slides']]
    assert pages, f'{name}: нет слайдов'
    first = pages[0]
    dpi = first.width / ((210 if first.height > first.width else 297) / 25.4)
    # страницы разной ширины — к ширине первой, чтобы лист PDF был один
    pages = [p if p.width == pages[0].width else p.resize((pages[0].width, round(p.height * pages[0].width / p.width)), Image.LANCZOS) for p in pages]
    pages[0].save(out / f'{name}.pdf', 'PDF', save_all=True, append_images=pages[1:], resolution=dpi, quality=88, title=f'Niflaot · {name}', author='niflaot.app')
    return len(pages)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    names = sys.argv[2:] or sorted(p.name for p in SLIDES.iterdir() if p.is_dir() and meta_of(p.name).exists())
    for n in names:
        if not meta_of(n).exists():  # сиха, сойфер, маамар — у них кнопки PDF нет
            print(f'{n}: не Тания и не Рамбам — пропущено')
            continue
        k = build(n, out)
        print(f'{n}: {k} стр., {(out / f"{n}.pdf").stat().st_size // 1024} КБ')
