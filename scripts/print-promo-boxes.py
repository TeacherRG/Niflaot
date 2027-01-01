"""TrimBox и BleedBox (вылет 3 мм) в PDF для типографии — после scripts/print-promo.mjs."""
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
MM = 72 / 25.4
for f, tw, th in (('niflaot-plakat-A3', 297, 420), ('niflaot-flyer-A5', 148, 210)):
    p = f'print/{f}.pdf'
    w = PdfWriter(clone_from=PdfReader(p))
    for g in w.pages:
        W, H = float(g.mediabox.width), float(g.mediabox.height)
        g.bleedbox = RectangleObject((0, 0, W, H))
        g.trimbox = RectangleObject((3 * MM, H - (3 + th) * MM, (3 + tw) * MM, H - 3 * MM))
    w.write(p)
