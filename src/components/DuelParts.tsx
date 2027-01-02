import { useEffect, useRef, useState } from 'react';
import { creditGame, gameBalanceOnline, useGameBalance } from '../core/gameBalance';
import type { ScoreGame } from '../core/gameScore';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { QrCode } from './QrCode';
import { track } from '../core/analytics';
import { setSound, soundOn, still } from '../core/fx';
import type { Ref } from '../core/site';
import type { DeckInfo, DeckKind, TorahLevel } from '../core/quizDecks';
import { Sheet } from './ui';
import { groupTiles, TilePicker, type PickTile } from './TilePicker';
import { PARSHIOT } from '../lessons/parshiot';
import { bookOfParshaId, PARSHA_START } from '../core/torahPlace';
import { chainList } from '../core/chainLists';
import { HebrewRuns } from './Hebrew';
import { REACTIONS } from '../core/duel';

/** Общее для игр вдвоём — «Правда или ложь» (DuelPage.tsx) и «Цепочка вдвоём» (ChainDuelPage.tsx). */

// the language of the question decks — the interface's one (src/core/quizDecks.ts has Ukrainian too); Hebrew — English
export const deckLang = (ui: string) => (['ru', 'en', 'de', 'uk'].includes(ui) ? ui : 'en');
// the content language: Ukrainian — Russian, Hebrew — English (as everywhere on the site)
export const contentLang = (locale: string) => (['ru', 'en', 'de'].includes(locale) ? locale : locale === 'uk' ? 'ru' : 'en');
/* ───────── the themes of the questions («Правда или ложь», «Викторина») ───────── */

/** the themes in their order on the start page (owner, 15.12.2026: «выбор темы — чтобы знали, о чём будет речь») */
export const DECK_KINDS: DeckKind[] = ['torah', 'stories', 'words', 'gematria', 'books', 'kings', 'tanakh', 'hs'];
export const THEME_ICON: Partial<Record<DeckKind, string>> = { torah: '📜', stories: '📗', words: '🔤', gematria: '🔢', books: '📚', kings: '👑', tanakh: '📖', hs: '🕯️' };
/** the deck title without its theme — the theme is the group's label: «Слова Танаха: лёгкие (1–300)» → «Лёгкие (1–300)» */
export const shortTitle = (title: string) => {
  const m = /^[^:·]+?(?::| ·) (.+)$/.exec(title);
  const s = m ? m[1] : title;
  return s.charAt(0).toUpperCase() + s.slice(1);
};
/** decks of a theme: the list comes newest first; the stories go in the order of the Tanakh, the words — by level */
export function sortDecks(decks: DeckInfo[], k: DeckKind): DeckInfo[] {
  const of = decks.filter((d) => d.kind === k);
  // the index comes reversed: the chapters of Tanakh and the maamarim — back in their order
  return k === 'words' ? of.sort((x, y) => x.id.localeCompare(y.id)) : k === 'stories' || k === 'tanakh' || k === 'hs' ? of.reverse() : of;
}
/** the Torah decks by portion, the newest first; in a portion — its levels: stories, Baal HaTurim, the Rebbe's talk */
export function torahChapters(decks: DeckInfo[], lang: string): { parsha: string; name: string; decks: DeckInfo[] }[] {
  const order: TorahLevel[] = ['stories', 'turim', 'rebbe'];
  const by = new Map<string, DeckInfo[]>();
  for (const d of decks) if (d.parsha && d.level) by.set(d.parsha, [...(by.get(d.parsha) ?? []), d]);
  return [...by].map(([parsha, ds]) => ({
    parsha,
    name: shortTitle(ds[0].title[lang as 'ru'] ?? ds[0].title.en).split(' · ')[0],
    decks: ds.sort((x, y) => order.indexOf(x.level!) - order.indexOf(y.level!)),
  }));
}
/** the name of a portion in Hebrew — on its tile */
const PARSHA_HE = new Map(Object.values(PARSHA_START).flat().map(([id], k) => [id, chainList('parshiot')!.parts.flatMap((p) => p.items)[k]?.[0]]));
export const parshaHe = (id: string): string | undefined => PARSHA_HE.get(id) ?? (PARSHIOT as Record<string, { he: string } | undefined>)[id]?.he;
const WORDS_ICON: Record<string, string> = { 'words-1': '🌱', 'words-2': '🌿', 'words-3': '🌳' };
export const deckIcon = (d: DeckInfo) => WORDS_ICON[d.id] ?? THEME_ICON[d.kind];
type T = ReturnType<typeof useI18n>['t'];
type Chapter = ReturnType<typeof torahChapters>[number];
/** the portions under the five books (owner, 01.01.2027: «сгруппированы по темам?») */
export const torahGroups = (chapters: Chapter[], t: T, tile: (c: Chapter) => PickTile) =>
  groupTiles(chapters, (c) => bookOfParshaId(c.parsha)?.toLowerCase() ?? '', (b) => (b ? t(`shn.book.${b}` as MessageKey) : undefined), tile);
const KETUVIM = /^stories-(tehillim|wisdom|scrolls|exile)/;
/** «Рассказы Танаха» — the Prophets and the Writings; the other themes have one group */
export const deckGroups = (decks: DeckInfo[], t: T, tile: (d: DeckInfo) => PickTile) =>
  groupTiles(decks, (d) => (d.kind !== 'stories' ? 'all' : KETUVIM.test(d.id) ? 'ketuvim' : 'neviim'), (g) => (g === 'all' ? undefined : t(`rep.col.${g}` as MessageKey)), tile);
/** «Пророки и Писания»: the books under the two sections → the chapters as small tiles (owner, 02.01.2027: «не по датам, а по главам») */
export const bookGroups = (decks: DeckInfo[], lang: string, t: T, tile: (d: DeckInfo, chapter: string) => PickTile) => {
  const by = new Map<string, DeckInfo[]>();
  for (const d of decks) if (d.book) by.set(d.book.slug, [...(by.get(d.book.slug) ?? []), d]);
  return groupTiles(
    [...by.values()],
    ([d]) => d.book!.section,
    (g) => t(`rep.col.${g}` as MessageKey),
    (ds) => ({
      id: `book:${ds[0].book!.slug}`,
      title: ds[0].book!.name[lang as 'ru'],
      he: ds[0].book!.he,
      next: [{ id: ds[0].book!.slug, label: t('search.navChapter'), dense: true, tiles: ds.map((d) => tile(d, d.title.ru.split(' ').pop()!)) }],
    }),
  );
};
/** «Правда или ложь»: the theme — a window with tiles (owner, 01.01.2027): theme → portion or deck; under a portion of the Torah — its levels */
export function DeckPick({ decks, deck, onPick }: { decks: DeckInfo[]; deck: string; onPick: (id: string) => void }) {
  const { t, ui } = useI18n();
  const lang = deckLang(ui);
  const now = decks.find((d) => d.id === deck);
  const chapters = torahChapters(decks, lang);
  const levels = chapters.find((c) => c.parsha === now?.parsha)?.decks ?? [];
  const choose = (v: string) => {
    const c = v.startsWith('parsha:') && chapters.find((x) => x.parsha === v.slice(7));
    // the same level in another portion, if it has one
    onPick(c ? (c.decks.find((d) => d.level === now?.level) ?? c.decks[0]).id : v);
  };
  const name = (d: DeckInfo) => shortTitle(d.title[lang as 'ru'] ?? d.title.en);
  const tiles: PickTile[] = DECK_KINDS.flatMap((k): PickTile[] => {
    const of = sortDecks(decks, k);
    if (!of.length) return [];
    const head = { title: t(`lq.group.${k}`), sub: t(`duel.th.${k}`), icon: THEME_ICON[k] };
    if (k === 'torah' && chapters.length)
      return [{ id: 'th:torah', ...head, next: torahGroups(chapters, t, (c) => ({ id: `parsha:${c.parsha}`, title: c.name, he: parshaHe(c.parsha) })) }];
    if (k === 'tanakh') return [{ id: 'th:tanakh', ...head, next: bookGroups(of, lang, t, (d, title) => ({ id: d.id, title })) }];
    return of.length === 1 ? [{ id: of[0].id, ...head }] : [{ id: `th:${k}`, ...head, next: deckGroups(of, t, (d) => ({ id: d.id, title: name(d), icon: k === 'words' ? deckIcon(d) : undefined })) }];
  });
  return (
    <>
      <TilePicker
        label={now ? t(`lq.group.${now.kind}`) : t('duel.theme')}
        heading={t('duel.theme')}
        title={now ? (chapters.find((c) => c.parsha === now.parsha)?.name ?? name(now)) : '…'}
        icon={now && THEME_ICON[now.kind]}
        groups={[{ id: 'themes', tiles }]}
        value={now?.parsha ? `parsha:${now.parsha}` : deck}
        onPick={choose}
      />
      {levels.length > 0 && (
        <div className="duel-levels" role="group" aria-label={t('lq.level')}>
          {levels.map((d) => (
            <button key={d.id} type="button" aria-pressed={d.id === deck} onClick={() => onPick(d.id)}>
              {t(`lq.level.${d.level!}`)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
export const Text = ({ s }: { s: string }) => <HebrewRuns text={s} />;
export const initial = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '?';

/**
 * «ⓘ» — откуда вопрос: урок и загадка (стих, книга, отрывок) и ссылка на это место (владелец, 27.12.2026: «эти слова — в
 * кнопку i, и там ссылка»). Ссылка — в новой вкладке: игра одному живёт в памяти страницы и иначе началась бы заново.
 */
export function Source({ q, right, ex, at, hold }: { q: string; right: string; ex?: string; at?: string; hold?: (on: boolean) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    hold?.(true);
    history.pushState({ duelSrc: 1 }, '');
    const back = () => setOpen(false);
    addEventListener('popstate', back);
    return () => {
      hold?.(false);
      removeEventListener('popstate', back);
      if (history.state?.duelSrc) history.back();
    };
  }, [open, hold]);
  if (!ex && !at) return null;
  return (
    <>
      <button type="button" className="dg-info" aria-label={t('duel.source')} title={t('duel.source')} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span aria-hidden="true">i</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('duel.source')} closeLabel={t('ct.whyClose')}>
        <div className="dg-src">
          <p className="dg-src-q"><Text s={q} /></p>
          <p className="dg-src-a"><Text s={right} /></p>
          {ex && <p className="dg-src-ex"><Text s={ex} /></p>}
          {at && (
            <a className="btn" href={`#/${at}`} target="_blank" rel="noopener">
              {t('duel.sourceOpen')} ↗
            </a>
          )}
        </div>
      </Sheet>
    </>
  );
}

/* ───────── the clock ───────── */

export function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const i = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(i);
  }, [on]);
  return now;
}
/** A number that runs up to its new value (the score). */
export function useRunning(to: number) {
  const [n, setN] = useState(to);
  const from = useRef(to);
  useEffect(() => {
    if (still() || from.current === to) {
      from.current = to;
      return setN(to);
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      setN(Math.round(a + (to - a) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = to;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return n;
}

/** The clock of a statement: a ring that runs out, the seconds inside; the last five — red, with a tick. */
export function Clock({ left, span }: { left: number; span: number }) {
  const sec = Math.ceil(left / 1000);
  const R = 20;
  const C = 2 * Math.PI * R;
  return (
    <span className={'duel-clock' + (sec <= 5 ? ' urgent' : '')} aria-label={`${sec}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={R} className="bg" />
        <circle cx="24" cy="24" r={R} className="fg" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - left / span) }} />
      </svg>
      <b key={sec <= 5 ? sec : 'n'} className="num">{sec}</b>
    </span>
  );
}
/** 🔊 / 🔇 — the sounds of the games (shared with «Святой язык» and the other games). */
export function SoundToggle() {
  const { t } = useI18n();
  const [on, setOn] = useState(soundOn());
  return (
    <button type="button" className="duel-sound" aria-pressed={on} aria-label={t(on ? 'duel.soundOff' : 'duel.soundOn')} title={t(on ? 'duel.soundOff' : 'duel.soundOn')} onClick={() => { setSound(!on); setOn(!on); }}>
      {on ? '🔊' : '🔇'}
    </button>
  );
}
const roomLink = (code: string, path = 'duel') => (ref: Ref) => `${location.origin}${location.pathname}?ref=${ref}#/${path}/${code}`;
/** A reaction floats up for 2.5 s. */
export function Bubble({ r }: { r?: [number, number] }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!r) return;
    setShow(true);
    const tm = setTimeout(() => setShow(false), 2500);
    return () => clearTimeout(tm);
  }, [r?.[1]]);
  return show && r ? <span className="duel-bubble" key={r[1]} aria-hidden="true">{REACTIONS[r[0]]}</span> : null;
}
export function Invite({ code, path = 'duel', msgKey = 'duel.inviteMsg', title }: { code: string; path?: string; msgKey?: MessageKey; title?: string }) {
  const { t } = useI18n();
  const link = roomLink(code, path);
  const [copied, setCopied] = useState(false);
  const msg = (ref: Ref) => t(msgKey, { link: link(ref) });
  const go = () => track('share');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link('copy'));
      setCopied(true);
      go();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(t('share.copy'), link('copy'));
    }
  };
  return (
    <section className="duel-invite">
      <h2>{t('duel.invite')}</h2>
      <p>{t('duel.inviteP')}</p>
      <div className="duel-invite-row">
        <QrCode value={link('qr')} size={132} title={t('duel.invite')} />
        <div>
          <span className="duel-code-l">{t('duel.code')}</span>
          <strong className="duel-code-v">{code}</strong>
        </div>
      </div>
      <div className="duel-share">
        {'share' in navigator && (
          <button type="button" className="btn" onClick={() => { go(); navigator.share({ text: msg('share') }).catch(() => {}); }}>
            {t('share.more')}
          </button>
        )}
        <a className="btn ghost" href={'https://wa.me/?text=' + encodeURIComponent(msg('wa'))} target="_blank" rel="noopener noreferrer" onClick={go}>WhatsApp</a>
        <a className="btn ghost" href={`https://t.me/share/url?url=${encodeURIComponent(link('tg'))}&text=${encodeURIComponent(title ?? t('duel.title'))}`} target="_blank" rel="noopener noreferrer" onClick={go}>Telegram</a>
        <button type="button" className="btn ghost" onClick={copy}>{t(copied ? 'share.copied' : 'share.copy')}</button>
      </div>
    </section>
  );
}

/* ───────── two at one computer: each player has own keys ───────── */

/** a player's keys: t / f — the two choices (true / false, or ← / → over the tiles), n — the action; `KeyboardEvent.code` and how they look */
export interface Keys {
  t: string[];
  f: string[];
  n: string[];
  label: [string, string, string];
}
export const KEYS_LEFT: Keys = { t: ['KeyA'], f: ['KeyD'], n: ['KeyS'], label: ['A', 'D', 'S'] };
export const KEYS_RIGHT: Keys = { t: ['ArrowLeft'], f: ['ArrowRight'], n: ['ArrowDown', 'Enter'], label: ['←', '→', '↓'] };

/** this player's keys; not while typing, not with Ctrl / Alt / ⌘ */
export function useKeys(keys: Keys | undefined, on: (which: 't' | 'f' | 'n') => void) {
  const cb = useRef(on);
  cb.current = on;
  useEffect(() => {
    if (!keys) return;
    const h = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
      const which = keys.t.includes(e.code) ? 't' : keys.f.includes(e.code) ? 'f' : keys.n.includes(e.code) ? 'n' : null;
      if (!which) return;
      e.preventDefault();
      cb.current(which);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [keys]);
}

/** which half is on the left: side by side — by position, one above the other — the upper (first) one */
const sideWatch = new WeakMap<HTMLElement, () => void>();
export function watchSides(el: HTMLElement | null, set: (bLeft: boolean) => void) {
  if (!el || sideWatch.has(el)) return;
  const check = () => {
    const [b, a] = el.querySelectorAll<HTMLElement>(':scope > .duel-half');
    if (!a || !b) return;
    const rb = b.getBoundingClientRect();
    const ra = a.getBoundingClientRect();
    set(Math.abs(rb.left - ra.left) < 4 ? true : rb.left < ra.left);
  };
  sideWatch.set(el, check);
  new ResizeObserver(check).observe(el);
  check();
}

/* ───────── the lobby: who is at the table, «Start» for the first ───────── */

/** Под приглашением: кто уже за столом (до 8), у первого — «Начать игру» (от двоих), у остальных — кого ждём. */
export function Lobby({ me, room, others, host, onStart }: { me: string; room?: number; others: { name: string; room?: number }[]; host: boolean; onStart: () => void }) {
  const { t } = useI18n();
  const all = (host ? [{ name: me, room, mine: true }, ...others] : [others[0], { name: me, room, mine: true }, ...others.slice(1)]).filter(Boolean) as { name: string; room?: number; mine?: boolean }[];
  const n = others.length + 1;
  // the room goes on after a game (owner, 31.12.2026: «очки сохраняются»): the room score next to each name
  const scores = all.some((p) => (p.room ?? 0) > 0);
  return (
    <section className="duel-lobby" aria-live="polite">
      <p className="duel-lobby-n">{t('duel.atTable', { n })}</p>
      <ul className="duel-lobby-list">
        {all.map((p, k) => (
          <li key={k} className={p.mine ? 'mine' : ''}>
            {k === 0 ? '⭐ ' : ''}
            {p.name}
            {p.mine && <small> ({t('duel.you')})</small>}
            {scores && <b className="num duel-lobby-room"> ★ {p.room ?? 0}</b>}
          </li>
        ))}
      </ul>
      {host ? (
        <>
          <button type="button" className="btn" disabled={n < 2} onClick={onStart}>
            {t('duel.startGame')}
          </button>
          {n < 2 && <p className="duel-note">{t('duel.needMore')}</p>}
        </>
      ) : (
        <p className="duel-note">{t('duel.waitHost', { name: others[0]?.name ?? '' })}</p>
      )}
    </section>
  );
}

/** The room score under a name in the final table — from the second game in the room on. */
export function RoomScore({ game, room }: { game: number; room: number }) {
  const { t } = useI18n();
  return game > 1 ? <small className="duel-table-room">{t('duel.room', { n: room })}</small> : null;
}

/** After a game, for a guest: the first at the table picks what is next — the room, the link and the score stay. */
export function GoOnNote({ host }: { host: string }) {
  const { t } = useI18n();
  return <p className="duel-note duel-goon-note">{t('duel.goOnHost', { name: host })}</p>;
}

/**
 * «Игровой баланс» под итогом игры (owner, 31.12.2026: «сохранять и плюсовать игровой баланс для каждого
 * зарегистрированного пользователя»): the points of this game go to the account once (`room` — the code of an online
 * room, without it — a game on this device) and the sum is shown; a guest sees where to sign in.
 */
export function GameBalanceLine({ game, room, n, points }: { game: ScoreGame; room?: string; n: number; points: number }) {
  const { t } = useI18n();
  const b = useGameBalance();
  const [mount] = useState(() => Math.random().toString(36).slice(2, 10));
  const ref = room ? `${room}-${n}-${new Date().toISOString().slice(0, 10)}` : `solo-${mount}-${n}`;
  useEffect(() => {
    if (b.signed && points > 0) void creditGame(game, ref, points);
  }, [b.signed, game, ref, points]);
  if (!b.signed)
    return gameBalanceOnline ? (
      <p className="duel-balance guest">
        <a href="#/account">{t('duel.balanceGuest')}</a>
      </p>
    ) : null;
  if (b.total === null) return null;
  return (
    <p className="duel-balance">
      🎮 {t('duel.balance')}: <b className="num">{b.total}</b>
      {b.last?.ref === ref && <span className="duel-balance-plus num"> +{b.last.gained}</span>}
      {!!b.can && (
        <>
          {' '}
          · <a href="#/coins">{t('coins.convLink')}</a>
        </>
      )}
    </p>
  );
}
