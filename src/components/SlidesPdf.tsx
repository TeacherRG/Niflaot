import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { uiLang } from '../i18n/uiLang';
import { Icon, Sheet } from './ui';
import { addDays } from '../core/rambam';
import { sundayOf, weekHolds, weekPdf, type SlidesKind } from '../core/slidesWeek';

/**
 * «⬇ PDF» под слайдами Тании и Рамбама (владелец, 02.01.2027: «возможность скачивать слайды за неделю»): окно — слайды этого дня,
 * вся неделя (вс–шб) и следующая, если к ней уже есть слайды. Файлы — готовые, в R2 (src/core/slidesWeek.ts).
 */
export function SlidesPdf({ kind, date, day, label }: { kind: SlidesKind; date: string; day: string; label: string }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [holds, setHolds] = useState<Record<string, Awaited<ReturnType<typeof weekHolds>>>>({});
  const sunday = sundayOf(date);
  const next = addDays(sunday, 7);

  useEffect(() => {
    if (!open) return;
    let live = true;
    for (const s of [sunday, next]) weekHolds(kind, s).then((x) => live && setHolds((h) => ({ ...h, [s]: x })));
    return () => {
      live = false;
    };
  }, [open, kind, sunday, next]);

  const range = (s: string) =>
    new Intl.DateTimeFormat(uiLang(locale), { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatRange(new Date(`${s}T12:00:00Z`), new Date(`${addDays(s, 6)}T12:00:00Z`));
  const week = (s: string, title: string) => {
    const h = holds[s];
    if (!h?.slides) return s === sunday ? <p className="print-sheet-note">{t(h ? 'slides.weekNone' : 'rm.loading')}</p> : null;
    return (
      <a className="menu-item" href={weekPdf(kind, s)} target="_blank" rel="noopener" onClick={() => setOpen(false)}>
        <Icon name="print" />
        <span>
          {title} · {range(s)}
          <small>{t(h.days < 7 ? 'slides.weekPart' : 'slides.weekAll', { d: h.days, n: h.slides, mb: h.mb })}</small>
        </span>
      </a>
    );
  };

  return (
    <>
      <button type="button" className="rm-full rm-pdf" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={t('slides.title')} title={t('slides.title')}>
        <span>⬇&nbsp;PDF</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('slides.title')} closeLabel={t('menu.close')}>
        <div className="print-sheet">
          <a className="menu-item" href={day} target="_blank" rel="noopener" onClick={() => setOpen(false)}>
            <Icon name="print" />
            <span>{label}</span>
          </a>
          {week(sunday, t('slides.week'))}
          {week(next, t('slides.next'))}
          <p className="print-sheet-note">{t('slides.note')}</p>
        </div>
      </Sheet>
    </>
  );
}
