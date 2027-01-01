import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { lessonNames } from '../core/names';
import { Sheet } from './ui';
import './tilePicker.css';

/**
 * Выбор темы в играх — отдельное окно с плитками (владелец, 01.01.2027: «не выпадающими списками, а отдельным окном с
 * плитками, эргономично и красиво»). На странице — одна кнопка с нынешним выбором; в окне — плитки группами; у плитки
 * может быть свой следующий шаг (`next`: тема → глава → часть), назад — кнопкой сверху или «Назад» телефона.
 */
export interface PickTile {
  /** unique in the whole window */
  id: string;
  title: string;
  sub?: string;
  /** Hebrew — written out with respectful Names */
  he?: string;
  icon?: string;
  img?: string;
  /** a mark in the corner: «✓ 90%», «3/12» */
  badge?: string;
  /** not open yet */
  off?: boolean;
  /** the next step instead of a choice */
  next?: PickGroup[];
}
export interface PickGroup {
  id: string;
  label?: string;
  /** small tiles in a dense grid — numbers of chapters and verses */
  dense?: boolean;
  tiles: PickTile[];
}

/** Tiles under headings by `key`, the groups in the order they first come; one group alone needs no heading. */
export function groupTiles<T>(items: T[], key: (x: T) => string, label: (key: string) => string | undefined, tile: (x: T) => PickTile): PickGroup[] {
  const by = new Map<string, PickTile[]>();
  for (const x of items) by.set(key(x), [...(by.get(key(x)) ?? []), tile(x)]);
  return [...by].map(([id, tiles]) => ({ id, label: by.size > 1 ? label(id) : undefined, tiles }));
}

const has = (x: PickTile, id: string): boolean => x.id === id || !!x.next?.some((g) => g.tiles.some((y) => has(y, id)));

export function TileGrid({ groups, value, onTap }: { groups: PickGroup[]; value?: string; onTap: (x: PickTile) => void }) {
  return (
    <>
      {groups.filter((g) => g.tiles.length).map((g) => (
        <section key={g.id} className="tp-group">
          {g.label && <h3>{g.label}</h3>}
          <ul className={'tp-grid' + (g.dense ? ' dense' : '')}>
            {g.tiles.map((x) => {
              const on = value !== undefined && has(x, value);
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    className={'tp-tile' + (on ? ' on' : '') + (x.img ? ' pic' : '')}
                    disabled={x.off}
                    aria-pressed={x.next ? undefined : on}
                    onClick={() => onTap(x)}
                  >
                    {x.img ? <img src={x.img} alt="" loading="lazy" /> : x.icon && <span className="tp-i" aria-hidden="true">{x.icon}</span>}
                    <b>{x.title}</b>
                    {x.he && <span className="he tp-he" lang="he" dir="rtl">{lessonNames(x.he)}</span>}
                    {x.sub && <small>{x.sub}</small>}
                    {x.badge && <span className="tp-badge num">{x.badge}</span>}
                    {x.next && <span className="tp-next" aria-hidden="true">›</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

/** The window itself; `start` — open at once on the next step of this tile. */
export function TileSheet({ open, onClose, title, groups, value, start, onPick }: { open: boolean; onClose: () => void; title: string; groups: PickGroup[]; value?: string; start?: string; onPick: (id: string) => void }) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState<string[]>([]);
  // before the paint: the window opened on a theme must not flash the list of themes
  useLayoutEffect(() => {
    if (open) setPath(start ? [start] : []);
  }, [open, start]);
  // the tiles of the step we are on
  const way: PickTile[] = [];
  let now = groups;
  for (const id of path) {
    const x = now.flatMap((g) => g.tiles).find((y) => y.id === id);
    if (!x?.next) break;
    way.push(x);
    now = x.next;
  }
  const base = start ? 1 : 0;
  const deep = way.length > base;
  const up = () => setPath((p) => p.slice(0, -1));
  // «Back» of the phone: a step up, and from the first step — closes the window, not the page
  const back = useRef(() => {});
  back.current = () => {
    if (!deep) return onClose();
    history.pushState({ tilePick: 1 }, '');
    up();
  };
  useEffect(() => {
    if (!open) return;
    history.pushState({ tilePick: 1 }, '');
    const on = () => back.current();
    addEventListener('popstate', on);
    return () => {
      removeEventListener('popstate', on);
      if (history.state?.tilePick) history.back();
    };
  }, [open]);
  // a new step starts from its top, or from the tile chosen now
  useEffect(() => {
    if (!open || !box.current) return;
    box.current.parentElement!.scrollTop = 0;
    const cur = box.current.querySelector<HTMLElement>('.tp-tile.on') ?? box.current.querySelector<HTMLElement>('.tp-back, .tp-tile:not(:disabled)');
    cur?.scrollIntoView({ block: 'nearest' });
    cur?.focus({ preventScroll: true });
  }, [open, way.length]);
  const here = way[way.length - 1];
  return (
    <Sheet open={open} onClose={onClose} title={here?.title ?? title} closeLabel={t('words.close')}>
      <div className="tp" ref={box}>
        {deep && (
          <button type="button" className="tp-back" onClick={up}>
            <span aria-hidden="true">←</span> {way[way.length - 2]?.title ?? title}
          </button>
        )}
        <TileGrid
          key={way.map((x) => x.id).join('/')}
          groups={now}
          value={value}
          onTap={(x) => {
            if (x.next) return setPath([...way.map((y) => y.id), x.id]);
            onClose();
            onPick(x.id);
          }}
        />
      </div>
    </Sheet>
  );
}

/** The button with the present choice; a tap opens the window. */
export function TilePicker({ label, heading, title, icon, sub, groups, value, onPick, small }: { label: string; /** of the window, if not the label */ heading?: string; title: ReactNode; icon?: string; sub?: string; groups: PickGroup[]; value?: string; onPick: (id: string) => void; small?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={'tp-open' + (small ? ' small' : '')} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        {icon && <span className="tp-i" aria-hidden="true">{icon}</span>}
        <span className="tp-open-t">
          <small>{label}</small>
          <b>{title}</b>
          {sub && <small>{sub}</small>}
        </span>
        <svg className="tp-open-g" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          {[[2, 2], [11, 2], [2, 11], [11, 11]].map(([x, y]) => (
            <rect key={`${x}${y}`} x={x} y={y} width="7" height="7" rx="2" />
          ))}
        </svg>
      </button>
      <TileSheet open={open} onClose={() => setOpen(false)} title={heading ?? label} groups={groups} value={value} onPick={onPick} />
    </>
  );
}
