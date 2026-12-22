import { useCallback, useRef, useState, type ReactNode } from 'react';
import type { MessageKey } from '../i18n/locales/ru';
import { useDismiss } from './ui';
import { useI18n } from '../i18n';

/** «ⓘ» — подсказки к странице не на экране, а по нажатию (Пророки и Писания, грамматический разбор) */
export function InfoMenu({ hints = [], label = 'tanakh.info', children }: { hints?: { key: MessageKey; dot?: boolean }[]; label?: MessageKey; children?: ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);
  return (
    <div className="tk-print" ref={root}>
      <button type="button" className="lang-btn tk-print-btn tk-info-btn" aria-label={t(label)} title={t(label)} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span aria-hidden="true">ⓘ</span>
      </button>
      {open && (
        <div className="lang-list tk-print-list tk-info-list" role="dialog" aria-label={t(label)}>
          {hints.map((h) => (
            <p key={h.key} className={h.dot ? 'kp-hint' : undefined}>
              {h.dot && <span className="kp-dot" aria-hidden="true" />} {t(h.key)}
            </p>
          ))}
          {children}
        </div>
      )}
    </div>
  );
}

