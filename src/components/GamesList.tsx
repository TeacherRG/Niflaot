import { useI18n } from '../i18n';
import { BOOK_GROUPS_TILE_KEY, TRIBE_GROUPS_TILE_KEY, GROUPS_TILE_KEY, groupsTile, LADDER_TILE_KEY, MELT_TILE_KEY, meltTile, CHAIN_TILE_KEY, chainTile, MASHAL_TILE_KEY, mashalTile, PATCHES_KEY, WORD_DAY_TILE_KEY, ZIP_KEY, dayGameTile, ladderTile, patchesTile, zipTile } from '../core/zipReminder';
import { todayIso } from '../core/habit';
import { chanukahNow } from '../core/chanukah';
import { gameStreak, STREAK_GAMES, type GameStreak } from '../core/gameStreak';

import { LESSONS, PARSHIOT, weekParsha } from '../lessons';
import { MAAMARIM, mashalIn } from '../maamarim';
import { useMode } from '../core/mode';
import { useHebrewLevel } from '../core/hebrewLevel';
import type { GameHebrew } from './GameKit';

/** `need` — the Hebrew a game needs (a badge on «Игры»; владелец, 10.12.2026: «значки — знаем иврит, не знаем иврит») */
export type GameItem = { href: string; name: string; he: string; icon: string; sub: string; done: boolean; menorah: number | null; need: GameHebrew; streak: GameStreak | null };

/** The games of the site with today's line each — the «Игры» tile of the home pages and the «Игры» page (#/games). */
export function useGames(): GameItem[] {
  const { t, locale, ui } = useI18n();
  const mode = useMode();
  const noLetters = useHebrewLevel() === 'none';
  const read = (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const today = todayIso();
  const z = zipTile(read(ZIP_KEY), today);
  const p = patchesTile(read(PATCHES_KEY), today);
  const wd = dayGameTile(read(WORD_DAY_TILE_KEY), today);
  // «Четвёрки» — одна игра, три вида: слова Танаха, книги и колена; плитка одна (groupsTile), вид меняется на странице игры (GroupsModes)
  const grp = groupsTile(read(GROUPS_TILE_KEY), read(BOOK_GROUPS_TILE_KEY), read(TRIBE_GROUPS_TILE_KEY), today, noLetters);
  const grState = (x: { today: boolean; won: boolean }) => t(!x.today ? 'home.grpSt.new' : x.won ? 'home.grpSt.won' : 'home.grpSt.lost');
  const grSub = !grp.words.today && !grp.books.today && !grp.tribes.today ? t('home.grpNew') : grp.words.won && grp.books.won && grp.tribes.won ? t('home.grpAll') : t('home.grpMix', { w: grState(grp.words), b: grState(grp.books), k: grState(grp.tribes) });
  const wl = ladderTile(read(LADDER_TILE_KEY), today);
  const ml = meltTile(read(MELT_TILE_KEY), today);
  const chn = chainTile(read(CHAIN_TILE_KEY), today);
  // Memo-игра урока главы недели (владелец, 22.12.2026: «игру мемо поставь на страницу игр»); нет Memo у главы — последняя с Memo
  const wp = weekParsha(today);
  const memoLesson = LESSONS.find((l) => l.parsha === wp && l.memo) ?? [...LESSONS].reverse().find((l) => l.memo);
  const memoParsha = memoLesson ? PARSHIOT[memoLesson.parsha] : undefined;
  // «Профессиональная притча» — игра к главам маамара (владелец, 24.12.2026: «игра на странице игр отдельной плиткой?»):
  // плитка ведёт к первому ещё не сыгранному дню. Взрослым (как пункт меню «Хасидут») и там, где карточки читаются, —
  // они пока только по-русски (русский и украинский сайт).
  const pmMaamar = [...MAAMARIM].reverse().find((m) => m.mashal?.length);
  const pm = pmMaamar ? mashalTile(read(MASHAL_TILE_KEY), today, pmMaamar.id, pmMaamar.mashal ?? []) : null;
  const pmDays = pmMaamar?.mashal ?? [];
  const pmSub = !pm
    ? ''
    : pm.next === null
      ? t('pm.tileAll')
      : pm.today
        ? t('pm.tileToday', { n: pm.next })
        : pm.played
          ? t('pm.tileNext', { n: pm.next, m: pmDays.length })
          : t('pm.tileNew');
  const ch = chanukahNow();
  // the candles lit this evening: tonight's (before the evening) or now's; the eighth day — all eight
  const candles = ch ? (ch.kind === 'day8' ? 8 : ch.kind === 'until' ? 0 : ch.n) : 0;
  const drSub = !ch
    ? t('dr.tileSub')
    : ch.kind === 'now'
      ? t('dr.ch.now', { n: ch.n })
      : ch.kind === 'tonight'
        ? t('dr.ch.tonight', { n: ch.n })
        : ch.kind === 'day8'
          ? t('dr.ch.day8')
          : t('dr.ch.until', { n: ch.days });
  const items: Omit<GameItem, 'streak'>[] = [
    // «Правда или ложь» — хеврута вдвоём (владелец, 15.12.2026: «добавь и на главную»); игры дня у неё нет — «сыграно» не бывает
    { href: '#/duel', name: t('duel.title'), he: 'אֱמֶת אוֹ שֶׁקֶר', icon: '✓✗', sub: t('duel.tileSub'), done: false, menorah: null, need: 'none' },
    // «Викторина» — плиткой среди игр (владелец, 31.12.2026: «вынеси её в страницу игры»)
    { href: '#/quiz', name: t('lq.title'), he: 'חִידוֹן', icon: '📱', sub: t('lq.tileSub'), done: false, menorah: null, need: 'none' },
    { href: '#/count', name: t('ct.title'), he: 'מִי יְחַשֵּׁב מַהֵר', icon: '⏱', sub: t('ct.tileSub'), done: false, menorah: null, need: 'letters' },
    // «Кто быстрее» — вдвоём на одном экране: слово, лестница, стих, картинки и змейка (владелец, 31.12.2026)
    { href: '#/race', name: t('race.title'), he: 'מִי מַהֵר יוֹתֵר', icon: '👥', sub: t('race.tileSub'), done: false, menorah: null, need: 'letters' },
    { href: '#/dreidel', name: t('dr.title'), he: 'סְבִיבוֹן', icon: '🕎', sub: drSub, done: !ch, menorah: ch ? candles : null, need: 'none' },
    { href: '#/zip', name: 'Zip', he: 'פָּסוּק', icon: '🧩', sub: t(z.today ? 'home.zipDone' : 'home.zipNew', { n: z.l }), done: z.today, menorah: null, need: 'none' },
    { href: '#/patches', name: t('patches.short'), he: 'טְלָאִים', icon: '🟩', sub: t(p.today ? 'home.patchesDone' : 'home.patchesNew', { n: p.l }), done: p.today, menorah: null, need: 'letters' },
    { href: '#/word-day', name: t('wd.title'), he: 'מִלַּת הַיּוֹם', icon: '🔤', sub: t(wd.today ? (wd.won ? 'home.wdWon' : 'home.wdLost') : 'home.wdNew'), done: wd.today, menorah: null, need: 'letters' },
    { href: grp.href, name: t('grp.title'), he: 'רְבִיעִיּוֹת', icon: '🟪', sub: grSub, done: grp.done, menorah: null, need: noLetters ? 'none' : 'letters' },
    { href: '#/ladder', name: t('wl.title'), he: 'סֻלַּם מִלִּים', icon: '🪜', sub: t(wl.today ? (wl.won ? 'home.wlWon' : 'home.wlLost') : 'home.wlNew'), done: wl.today, menorah: null, need: 'reads' },
    { href: '#/melt', name: t('ml.title'), he: 'בְּעַל פֶּה', icon: '📜', sub: ml.due ? t('home.mlDue', { n: ml.due }) : ml.learned ? t('home.mlDone', { n: ml.learned }) : t('home.mlNew'), done: ml.today && !ml.due, menorah: null, need: 'letters' },
    { href: '#/chain', name: t('ch.title'), he: 'שַׁרְשֶׁרֶת', icon: '🔗', sub: chn.due ? t('home.chDue', { n: chn.due }) : chn.learned ? t('home.chDone', { n: chn.learned }) : t('home.chNew'), done: chn.today && !chn.due, menorah: null, need: 'letters' },
    ...(pmMaamar && pm && mode === 'adults' && mashalIn(locale)
      ? [{ href: `#/mashal/${pmMaamar.id}/${pm.next ?? pmDays[pmDays.length - 1]}`, name: t('pm.tileName'), he: 'מָשָׁל', icon: '💼', sub: pmSub, done: pm.today || pm.next === null, menorah: null, need: 'none' as GameHebrew }]
      : []),
    ...(memoLesson && memoParsha
      ? [{ href: `#/${memoLesson.slug}/memo`, name: t('memo.tileName'), he: 'זִכָּרוֹן', icon: '🃏', sub: t('memo.tileSub', { p: ui === 'he' ? memoParsha.he : ((memoParsha.name as Record<string, string>)[locale] ?? memoParsha.name.ru) }), done: false, menorah: null, need: 'none' as GameHebrew }]
      : []),
    // «Слово — картинка» — плиткой, как другие игры (владелец, 22.12.2026: «переведи в плитку игру угадай картинку»)
    { href: '#/pics', name: t('pic.title'), he: 'מִלָּה וּתְמוּנָה', icon: '🖼️', sub: t('pic.menuSub'), done: false, menorah: null, need: 'none' },
    // «Морфемная змейка» из «Шорашим» (владелец, 16.12.2026: «змейка — плитку в разделе игр»): открывает вкладку и сразу игру
    { href: '#/lashon/snake', name: t('snk.title'), he: 'נָחָשׁ', icon: '🐍', sub: t('snk.tileSub'), done: false, menorah: null, need: 'letters' },
  ];
  // серия по каждой игре (src/core/gameStreak.ts); у дрейдла — нет
  return items.map((g) => {
    // все виды «Четвёрок» — одна игра и одна серия
    const id = g.href === '#/book-groups' || g.href === '#/tribe-groups' ? 'groups' : g.href.slice(2);
    return { ...g, streak: STREAK_GAMES.includes(id) ? gameStreak(id, today) : null };
  });
}

/**
 * «Слова · Книги · Колена» — три вида одной игры «Четвёрки» (владелец, 24.12.2026: «соедини плитку „Четвёрки: книги“ в „Четвёрки“»):
 * на «Играх» у них одна плитка, вид меняется здесь, на странице игры. ✓ — этот вид сегодня уже сыгран.
 */
export function GroupsModes({ now }: { now: 'words' | 'books' | 'tribes' }) {
  const { t } = useI18n();
  const today = todayIso();
  const played = (k: string) => {
    try {
      return dayGameTile(localStorage.getItem(k), today).today;
    } catch {
      return false;
    }
  };
  const modes = [
    { id: 'words', href: '#/groups', done: played(GROUPS_TILE_KEY) },
    { id: 'books', href: '#/book-groups', done: played(BOOK_GROUPS_TILE_KEY) },
    { id: 'tribes', href: '#/tribe-groups', done: played(TRIBE_GROUPS_TILE_KEY) },
  ] as const;
  return (
    <nav className="seg grp-modes" aria-label={t('grp.modes')}>
      {modes.map((m) => (
        <a key={m.id} href={m.href} className={m.id === now ? 'on' : ''} aria-current={m.id === now ? 'page' : undefined} title={m.done ? t('grp.modePlayed') : undefined}>
          {t(`grp.mode.${m.id}`)}
          {m.done && (
            <span className="grp-mode-ok">
              <span aria-hidden="true">✓</span>
              <span className="sr-only"> — {t('grp.modePlayed')}</span>
            </span>
          )}
        </a>
      ))}
    </nav>
  );
}

/** «🔥 5 дней подряд» на плитке игры; сегодня ещё не сыграно — «не прервите сегодня» */
export function StreakPill({ s, small }: { s: GameStreak | null; small?: boolean }) {
  const { t } = useI18n();
  if (!s || s.n < 2) return null;
  const label = t(s.today ? 'gs.on' : 'gs.keep', { n: s.n });
  return (
    <span className={'gs-pill' + (s.today ? ' on' : ' wait') + (small ? ' small' : '')} title={label} aria-label={label}>
      <span aria-hidden="true">🔥</span> {small ? s.n : label}
    </span>
  );
}

/** The candles lit this evening (0 — before the first night), or null when it is not around Hanukkah. */
export function tonightCandles(): number | null {
  const ch = chanukahNow();
  return ch ? (ch.kind === 'day8' ? 8 : ch.kind === 'until' ? 0 : ch.n) : null;
}

/** A small hanukkiah: eight candles and the shamash in the middle; `n` candles lit, added from the right (as on the dreidel page). */
export function MiniMenorah({ n }: { n: number }) {
  const { t } = useI18n();
  return (
    <span className="g-menorah" role="img" aria-label={n ? t('dr.ch.candles', { n }) : t('dr.ch.title')}>
      {Array.from({ length: 9 }, (_, i) => {
        const k = i < 4 ? i : i - 1;
        const on = i === 4 || (n > 0 && k >= 8 - n);
        return <i key={i} className={(i === 4 ? 'sh' : '') + (on ? ' on' : '')} />;
      })}
      <span className="g-menorah-base" />
    </span>
  );
}


/**
 * «← Все игры» над названием игры — на страницах игр (владелец, 22.12.2026: «над словом Цепочка — кнопка игры и переход на
 * страницу игры; и так в других»). `icon` — круглая кнопка 🎲 в шапке одноэкранной игры (там нет места над названием).
 */
export function AllGamesLink({ icon }: { icon?: boolean }) {
  const { t } = useI18n();
  return icon ? (
    <a className="wd-help all-games-i" href="#/games" aria-label={t('games.all')} title={t('games.all')}>
      <span aria-hidden="true">🎲</span>
    </a>
  ) : (
    <a className="all-games" href="#/games">
      <span aria-hidden="true">←</span> {t('games.all')}
    </a>
  );
}
