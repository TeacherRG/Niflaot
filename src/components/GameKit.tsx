/**
 * Общее для игр дня (владелец, 10.12.2026: «нужно время, но friendly», «онбординг: первое, второе, третье», «значки — знаем иврит,
 * не знаем иврит», «по сложности — в настройках»): спокойные часы (`useGameClock`, `GameClock` — полоса с запасом, время вышло —
 * ничего не теряется), сложность (`useDifficulty`, `DifficultyPicker`: легко / обычно / трудно; по умолчанию — по уровню иврита),
 * знакомство по шагам (`Coach`: подсвечивает кнопку и говорит, что нажать — «Шаг 1 из 5») и значок уровня иврита (`HebrewBadge`).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { hebrewLevel, type HebrewLevel } from '../core/hebrewLevel';
import { isReader } from '../core/mode';
import { dailyAdvice, dismiss, dismissed, target, type DailyGame } from '../core/gameAdapt';

/* ───────── the clock: counts only while the game is open on the screen ───────── */

/** time spent, in ms: grows while `running` and the page is visible; `save` gets it every 5 s, on hiding and at the end */
export function useGameClock(running: boolean, start: number, save: (ms: number) => void): number {
  const [ms, setMs] = useState(start);
  const ref = useRef(start);
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    ref.current = start;
    setMs(start);
  }, [start]);
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let since = 0;
    const tick = () => {
      const now = performance.now();
      if (document.visibilityState === 'visible') {
        ref.current += Math.min(now - last, 2000);
        setMs(ref.current);
        since += now - last;
        if (since > 5000) (saveRef.current(ref.current), (since = 0));
      }
      last = now;
    };
    const id = window.setInterval(tick, 500);
    const hide = () => document.visibilityState === 'hidden' && saveRef.current(ref.current);
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', hide);
      saveRef.current(ref.current);
    };
  }, [running]);
  return ms;
}

export const clockText = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** the friendly clock: a bar that drains over a generous time; time out — a calm line, the game goes on */
export function GameClock({ ms, limit, done }: { ms: number; limit: number; done?: boolean }) {
  const { t } = useI18n();
  const left = Math.max(0, limit - ms);
  const share = left / limit;
  const over = ms >= limit;
  return (
    <div className={`gk-clock${over ? ' over' : share < 0.25 ? ' low' : ''}`} role="timer" aria-label={t('gk.clockLabel', { t: clockText(ms), of: clockText(limit) })}>
      <span className="gk-clock-t">
        ⏱ {clockText(ms)}
        <small> {done ? '' : over ? t('gk.over') : t('gk.of', { of: clockText(limit) })}</small>
      </span>
      {!over && !done && (
        <span className="gk-clock-bar" aria-hidden="true">
          <i style={{ width: `${share * 100}%` }} />
        </span>
      )}
    </div>
  );
}

/* ───────── difficulty ───────── */

export type Difficulty = 'easy' | 'normal' | 'hard';
export const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
/** by the player's Hebrew: does not know the letters — easy, reads — hard, otherwise — normal */
const byLevel = (l: HebrewLevel): Difficulty => (l === 'none' ? 'easy' : l === 'reads' ? 'hard' : 'normal');

export function useDifficulty(game: string): [Difficulty, (d: Difficulty) => void] {
  const key = `niflaot:${game}-level`;
  const [d, setD] = useState<Difficulty>(() => {
    try {
      const v = localStorage.getItem(key) as Difficulty | null;
      if (v && DIFFICULTIES.includes(v)) return v;
    } catch {}
    return byLevel(hebrewLevel());
  });
  const set = useCallback(
    (v: Difficulty) => {
      setD(v);
      try {
        localStorage.setItem(key, v);
      } catch {}
    },
    [key],
  );
  return [d, set];
}

/** «Сложность»: three choices, each with what it changes in this game (`what` — its line per level) */
export function DifficultyPicker({ value, onChange, what }: { value: Difficulty; onChange: (d: Difficulty) => void; what: Record<Difficulty, string> }) {
  const { t } = useI18n();
  return (
    <details className="gk-set">
      <summary>
        ⚙ {t('gk.level')}: <b>{t(`gk.d.${value}` as MessageKey)}</b>
      </summary>
      <div className="gk-set-body" role="radiogroup" aria-label={t('gk.level')}>
        {DIFFICULTIES.map((d) => (
          <label key={d} className={`gk-opt${d === value ? ' on' : ''}`}>
            <input type="radio" name="gk-level" checked={d === value} onChange={() => onChange(d)} />
            <span>
              <b>{t(`gk.d.${d}` as MessageKey)}</b>
              <small>{what[d]}</small>
            </span>
          </label>
        ))}
      </div>
    </details>
  );
}

/** «Сложность» as a compact switch «Легко | Обычно | Трудно», the chosen one's line under it (the redesign of «Слово дня», 15.12.2026) */
export function DifficultySeg({ value, onChange, what }: { value: Difficulty; onChange: (d: Difficulty) => void; what: Record<Difficulty, string> }) {
  const { t } = useI18n();
  return (
    <div className="gk-seg-wrap">
      <p className="gk-seg-h">{t('gk.level')}</p>
      <div className="seg gk-seg" role="radiogroup" aria-label={t('gk.level')}>
        {DIFFICULTIES.map((d) => (
          <button key={d} type="button" role="radio" aria-checked={d === value} className={d === value ? 'on' : ''} onClick={() => onChange(d)}>
            {t(`gk.d.${d}` as MessageKey)}
          </button>
        ))}
      </div>
      <p className="gk-seg-what">{what[value]}</p>
    </div>
  );
}

/* ───────── the game follows the player (src/core/gameAdapt.ts) ───────── */

/**
 * A daily game's offer: two lost days in a row — «Похоже, сложновато — попробовать «Легко»?», three easy wins — a harder one.
 * Only offers: the player decides; «Не сейчас» hides it until the next result. `what` — the same lines as in «Сложность».
 */
export function DailyAdapt({ game, today, value, onChange, what }: { game: DailyGame; today: string; value: Difficulty; onChange: (d: Difficulty) => void; what: Record<Difficulty, string> }) {
  const [{ advice, n }] = useState(() => dailyAdvice(game, today));
  const [hidden, setHidden] = useState(() => dismissed(game, n));
  const to = target(value, advice);
  if (!to || hidden) return null;
  return (
    <AdaptOffer
      kind={advice!}
      action={(t) => t(advice === 'easier' ? 'ad.tryEasier' : 'ad.tryHarder', { d: t(`gk.d.${to}` as MessageKey) })}
      note={what[to]}
      onYes={() => (onChange(to), setHidden(true))}
      onNo={() => (dismiss(game, n), setHidden(true))}
    />
  );
}

/** the plaque itself — also for the level games (Zip, «Лоскуты»: «Сыграть уровень полегче») */
export function AdaptOffer({ kind, action, note, onYes, onNo }: { kind: 'easier' | 'harder'; action: (t: ReturnType<typeof useI18n>['t']) => string; note?: string; onYes: () => void; onNo: () => void }) {
  const { t } = useI18n();
  return (
    <div className={`gk-adapt ${kind}`} role="status">
      <p>
        <b>{t(kind === 'easier' ? 'ad.easierH' : 'ad.harderH')}</b> {t(kind === 'easier' ? 'ad.easierP' : 'ad.harderP')}
        {note && <small>{note}</small>}
      </p>
      <div className="gk-adapt-btns">
        <button className="btn" onClick={onYes}>{action(t)}</button>
        <button className="btn ghost" onClick={onNo}>{t('ad.no')}</button>
      </div>
    </div>
  );
}

/* ───────── the Hebrew a game needs ───────── */

export type GameHebrew = 'none' | 'letters' | 'reads';
export function HebrewBadge({ need }: { need: GameHebrew }) {
  const { t } = useI18n();
  return <span className={`gk-badge ${need}`}>{t(`gk.he.${need}` as MessageKey)}</span>;
}

/* ───────── step by step: the first visit of a game ───────── */

export interface CoachStep {
  sel: string;
  t: MessageKey;
  b: MessageKey;
}
const seen = (k: string) => {
  try {
    return !!localStorage.getItem(k);
  } catch {
    return true;
  }
};
/** opens by itself on the first visit (once the controls are on the screen); `again` — open it once more («?») */
export function useCoach(key: string): [boolean, () => void, () => void] {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (isReader() || seen(key)) return;
    const id = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(id);
  }, [key]);
  const close = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(key, '1');
    } catch {}
  }, [key]);
  return [open, () => setOpen(true), close];
}

const visible = (el: Element | null): el is HTMLElement => {
  if (!(el instanceof HTMLElement)) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
};

/** the steps one by one: the control lit, a note by it — «Шаг N из M», what to press and why; «Назад» / «Далее», Esc closes */
export function Coach({ steps, open, onClose }: { steps: CoachStep[]; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number; arrow: number; above: boolean } | null>(null);
  const note = useRef<HTMLDivElement>(null);
  const list = open ? steps.filter((s) => visible(document.querySelector(s.sel))) : [];
  const step = list[i];
  useEffect(() => {
    if (open) setI(0);
  }, [open]);
  const place = useCallback(() => {
    const el = step && document.querySelector(step.sel);
    if (!visible(el)) return;
    const r = el.getBoundingClientRect();
    setBox({ top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 });
  }, [step]);
  useLayoutEffect(() => {
    if (!step) return;
    const el = document.querySelector(step.sel);
    if (!visible(el)) return;
    const r = el.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight - 90) el.scrollIntoView({ block: 'center' });
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => (window.removeEventListener('resize', place), window.removeEventListener('scroll', place, true));
  }, [step, place]);
  useLayoutEffect(() => {
    const n = note.current;
    if (!n || !box) return;
    const [w, h, gap, edge] = [n.offsetWidth, n.offsetHeight, 12, 10];
    const below = box.top + box.height + gap;
    const above = below + h > innerHeight - edge && box.top - gap - h > edge;
    const top = above ? box.top - gap - h : Math.min(below, Math.max(edge, innerHeight - edge - h));
    const centre = box.left + box.width / 2;
    const left = Math.max(edge, Math.min(innerWidth - edge - w, centre - w / 2));
    setPos({ top, left, above, arrow: Math.max(18, Math.min(w - 18, centre - left)) });
  }, [box, i]);
  useEffect(() => {
    if (!step) return;
    note.current?.querySelector<HTMLButtonElement>('.tour-next')?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [step, onClose]);
  if (!open || !step || !box) return null;
  const last = i === list.length - 1;
  return (
    <div className="tour gk-coach no-print">
      <div className="tour-veil" onClick={(e) => e.stopPropagation()} />
      <div className="tour-spot" style={{ top: box.top, left: box.left, width: box.width, height: box.height }} />
      <div
        ref={note}
        className={`tour-note${pos?.above ? ' above' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gk-h"
        aria-describedby="gk-b"
        style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? 'visible' : 'hidden', ['--tour-arrow' as string]: `${pos?.arrow ?? 0}px` }}
      >
        <button className="tour-x" onClick={onClose} aria-label={t('tour.skip')} title={t('tour.skip')}>
          ×
        </button>
        <small className="gk-step">{t('gk.step', { n: i + 1, of: list.length })}</small>
        <b id="gk-h">{t(step.t)}</b>
        <p id="gk-b">{t(step.b)}</p>
        <div className="tour-row">
          {i > 0 && (
            <button className="btn ghost" onClick={() => setI(i - 1)}>
              {t('tour.back')}
            </button>
          )}
          <button className="btn tour-next" onClick={() => (last ? onClose() : setI(i + 1))}>
            {t(last ? 'gk.play' : 'tour.next')}
          </button>
        </div>
      </div>
    </div>
  );
}
