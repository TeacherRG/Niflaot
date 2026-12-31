import { useEffect, useMemo, useRef, useState } from 'react';
import { AllGamesLink } from './GamesList';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Sheet } from './ui';
import { HebrewRuns } from './Hebrew';
import { useMode } from '../core/mode';
import { useAccount } from '../core/account';
import { markStudied } from '../core/habit';
import { earn, useGame } from '../core/coins';
import { localToday } from '../core/tanakh';
import { celebrate, feedback, flash, sfx, still } from '../core/fx';
import { REACTIONS, localView, validCode, type DuelView, type SeatView } from '../core/duel';
import type { QuizDeck } from '../core/quizGame';
import { LESSON_GROUPS, weekParsha } from '../lessons';
import { lessonArt } from '../core/art';
import { memoHasColor, memoImages } from '../core/memo';
import type { DeckInfo, DeckKind } from '../core/quizDecks';
import { createDuel, duelOnline, duelPlayer, duelSet, loadDeck, loadDuelDecks, LOCAL_PIDS, rememberDuelName, saveDuelSet, useDuelRoom, useLocalDuel } from '../core/liveDuel';
import { Bubble, Clock, deckLang, GameBalanceLine, GoOnNote, Invite, Lobby, RoomScore, KEYS_LEFT, KEYS_RIGHT, type Keys, SoundToggle, useKeys, useNow, useRunning, watchSides } from './DuelParts';
import './duelPage.css';

/**
 * «Правда или ложь» (`#/duel`; владелец, 15.12.2026: «изучение Торы — хеврута… экран делится на два, и другой видит у
 * себя, что делает первый»; «может быть и одиночной»). Три способа: одному (`#/duel/solo/<колода>`), вдвоём на одном
 * телефоне — экран пополам, верхняя половина повёрнута к тому, кто сидит напротив (`#/duel/local/<колода>`), и с хеврутой
 * онлайн (`#/duel/<код>`): вверху — живая половина хевруты (думает, ответил(а) за 2,3 с, его ответ и очки, реакции),
 * внизу — своя. Правила — src/core/duel.ts, связь — src/core/liveDuel.ts, сервер — assistant/src/duel.ts.
 */
export function DuelPage({ view, variant }: { view?: string; variant?: string }) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = `${t('duel.title')} · ${t('app.title')}`;
  }, [t]);
  const code = view?.toUpperCase();
  return (
    <>
      <TopBar title={t('duel.title')} />
      <main className="duel tf">
        {!view ? (
          <DuelHome />
        ) : view === 'solo' || view === 'local' ? (
          <LocalGame deckId={variant ?? ''} solo={view === 'solo'} />
        ) : !validCode(code) ? (
          <p className="duel-note">{t('duel.closed')}</p>
        ) : !duelOnline() ? (
          <p className="duel-note">{t('duel.offline')}</p>
        ) : (
          <OnlineGame code={code!} />
        )}
      </main>
    </>
  );
}


/** the themes in their order on the start page (owner, 15.12.2026: «выбор темы — чтобы знали, о чём будет речь») */
const THEMES: DeckKind[] = ['torah', 'stories', 'words', 'gematria', 'books', 'kings', 'tanakh', 'hs'];
const THEME_ICON: Partial<Record<DeckKind, string>> = { torah: '📜', stories: '📗', words: '🔤', gematria: '🔢', books: '📚', kings: '👑', tanakh: '📖', hs: '🕯️' };
/** the deck title without its theme — the theme is the group's label: «Слова Танаха: лёгкие (1–300)» → «Лёгкие (1–300)» */
const short = (title: string) => {
  const m = /^[^:·]+?(?::| ·) (.+)$/.exec(title);
  const s = m ? m[1] : title;
  return s.charAt(0).toUpperCase() + s.slice(1);
};
/** the share of right answers that earns Pelecoin: 8 of 10 */
const WIN_SHARE = 0.8;
const Text = ({ s }: { s: string }) => <HebrewRuns text={s} />;
/** The pictures of a Torah deck: the lessons' heroes and the colour Memo sets of the portion — a picture per statement
 *  (the redesign, owner 22.12.2026: «историческая иллюстрация»); other themes — none. */
function deckArt(deck?: string): { src: string; framed?: boolean }[] {
  // each deck — its own teacher's pictures: Memo pictures of the Baal HaTurim never stand by the Rebbe's questions
  const m = /^(torah|rebbe)-(.+)$/.exec(deck ?? '');
  const g = m ? LESSON_GROUPS.find((x) => x.id === m[2]) : undefined;
  if (!g || !m) return [];
  const ls = m[1] === 'rebbe' ? g.rebbe : g.lessons;
  const pics: { src: string; framed?: boolean }[] = ls.flatMap((l) => lessonArt(l, 'hero') ?? []).map((src) => ({ src }));
  // Memo pictures carry a white frame with captions (portion, number, ©) — the card shows the picture inside it
  for (const l of ls) if (memoHasColor(l)) pics.push(...memoImages(l).map((src) => ({ src, framed: true })));
  return pics;
}
/** a deck of a portion: which reading, which portion (`-plus` — the adults' set of the stories' questions) */
const VIEWS = ['pshat', 'torah', 'rebbe'] as const;
type TorahView = (typeof VIEWS)[number];
const torahDeck = (id: string) => {
  const m = /^(pshat|torah|rebbe)-(.+?)(?:-plus)?$/.exec(id);
  return m ? { view: m[1] as TorahView, parsha: m[2] } : undefined;
};
type Mark = 'ok' | 'bad' | 'late';
const initial = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '?';

/* ───────── the start page: questions and the way to play ───────── */

function DuelHome() {
  const { t, ui } = useI18n();
  const adults = useMode() === 'adults';
  const [decks, setDecks] = useState<DeckInfo[] | null>(null);
  const [deck, setDeck] = useState(duelSet().deck ?? '');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [names, setNames] = useState<[string, string]>(duelSet().names ?? ['', '']);
  const [two, setTwo] = useState(false);
  useEffect(() => {
    loadDuelDecks(adults).then(
      (d) => {
        setDecks(d);
        // the first time — the portion of the week, by the plain meaning when it is there
        const week = d.filter((x) => torahDeck(x.id)?.parsha === weekParsha()).sort((a, b) => VIEWS.indexOf(torahDeck(a.id)!.view) - VIEWS.indexOf(torahDeck(b.id)!.view));
        setDeck((cur) => (d.some((x) => x.id === cur) ? cur : (week[0] ?? d.find((x) => x.kind === 'torah') ?? d[0])?.id ?? ''));
      },
      () => setNote(t('duel.failed')),
    );
  }, [adults, t]);
  const groups = useMemo(() => {
    return THEMES.map((k) => {
      const of = (decks ?? []).filter((d) => d.kind === k);
      // the list comes newest first; the stories go in the order of the Tanakh
      return { k, decks: k === 'words' ? of.sort((x, y) => x.id.localeCompare(y.id)) : k === 'stories' ? of.reverse() : of };
    }).filter((g) => g.decks.length);
  }, [decks]);
  const lang = deckLang(ui);
  const theme = decks?.find((d) => d.id === deck)?.kind;
  // the Torah: a portion is chosen in the list, the reading — by the three buttons under it (owner, 31.12.2026)
  const now = torahDeck(deck);
  const of = (parsha: string, view: TorahView) => decks?.find((d) => torahDeck(d.id)?.parsha === parsha && torahDeck(d.id)?.view === view)?.id;
  const portions = [...new Set((decks ?? []).flatMap((d) => torahDeck(d.id)?.parsha ?? []))];
  const portionName = (parsha: string) => {
    const title = decks!.find((d) => torahDeck(d.id)?.parsha === parsha)!.title;
    return (title[lang as 'ru'] ?? title.en).split(': ').slice(1).join(': ').replace(/^./, (c) => c.toUpperCase());
  };
  const pick = (value: string) => {
    const parsha = value.startsWith('portion:') ? value.slice(8) : '';
    const id = parsha ? ((now && of(parsha, now.view)) ?? of(parsha, 'pshat') ?? of(parsha, 'torah') ?? of(parsha, 'rebbe'))! : value;
    setDeck(id);
    saveDuelSet({ deck: id });
  };
  const online = async () => {
    setBusy(true);
    setNote('');
    try {
      const c = await createDuel(deck, lang);
      location.hash = `#/duel/${c}`;
    } catch {
      setNote(t('duel.offline'));
    } finally {
      setBusy(false);
    }
  };
  const local = () => {
    saveDuelSet({ names });
    location.hash = `#/duel/local/${deck}`;
  };
  const typed = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return (
    <div className="duel-home">
      <AllGamesLink />
      <h1>{t('duel.title')}</h1>
      <p className="duel-he he" lang="he">
        אֱמֶת אוֹ שֶׁקֶר
      </p>
      <p className="duel-lead">{t('duel.lead')}</p>
      <section className="duel-step">
        <h2>{t('duel.theme')}</h2>
        {!decks && !note && <p className="duel-note">…</p>}
        {/* one dropdown: theme groups, and inside each — its decks (words — by level); owner, 16.12.2026 */}
        {decks && (
          <label className="duel-pick">
            <span className="duel-pick-i" aria-hidden="true">{theme ? THEME_ICON[theme] : ''}</span>
            <select value={now ? `portion:${now.parsha}` : deck} onChange={(e) => pick(e.target.value)} aria-label={t('duel.theme')}>
              {groups.map((g) => (
                <optgroup key={g.k} label={t(`lq.group.${g.k}`)}>
                  {g.k === 'torah'
                    ? portions.map((p) => (
                        <option key={p} value={`portion:${p}`}>
                          {portionName(p)}
                        </option>
                      ))
                    : g.decks.map((d) => (
                        <option key={d.id} value={d.id}>
                          {short(d.title[lang as 'ru'] ?? d.title.en)}
                        </option>
                      ))}
                </optgroup>
              ))}
            </select>
            <span className="duel-pick-arrow" aria-hidden="true">▾</span>
          </label>
        )}
        {now && (
          <div className="duel-views" role="radiogroup" aria-label={t('duel.tv.h')}>
            {VIEWS.map((v) => {
              const id = of(now.parsha, v);
              return (
                <button key={v} type="button" role="radio" aria-checked={now.view === v} className={now.view === v ? 'on' : undefined} disabled={!id} onClick={() => id && pick(id)}>
                  {t(`duel.tv.${v}`)}
                  {!id && <small>{t('duel.tv.none')}</small>}
                </button>
              );
            })}
          </div>
        )}
        {theme && (
          <p className="duel-pick-note">
            <b>{t(now ? `duel.tv.${now.view}` : `lq.group.${theme}`)}</b> · {t(now ? `duel.tv.${now.view}.p` : `duel.th.${theme}`)}
          </p>
        )}
      </section>
      <section className="duel-step">
        <h2>{t('duel.how')}</h2>
        <div className="duel-ways">
          <a className={'duel-way' + (deck ? '' : ' off')} href={deck ? `#/duel/solo/${deck}` : undefined}>
            <span className="duel-way-i" aria-hidden="true">🙋</span>
            <b>{t('duel.solo')}</b>
            <small>{t('duel.soloP')}</small>
          </a>
          <button type="button" className={'duel-way' + (two ? ' open' : '')} onClick={() => setTwo((x) => !x)} disabled={!deck} aria-expanded={two}>
            <span className="duel-way-i" aria-hidden="true">👥</span>
            <b>{t('duel.local')} ▾</b>
            <small>{t('duel.localP')}</small>
          </button>
          {two && (
            <div className="duel-names">
              {[0, 1].map((k) => (
                <label key={k}>
                  {t('duel.player', { n: k + 1 })}
                  <input value={names[k]} maxLength={20} placeholder={t('duel.player', { n: k + 1 })} onChange={(e) => setNames((n) => (k ? [n[0], e.target.value] : [e.target.value, n[1]]))} />
                </label>
              ))}
              <button type="button" className="btn" onClick={local}>
                {t('duel.start')}
              </button>
            </div>
          )}
          {duelOnline() && (
            <button type="button" className="duel-way" onClick={online} disabled={!deck || busy}>
              <span className="duel-way-i" aria-hidden="true">🌐</span>
              <b>{t('duel.online')}</b>
              <small>{t('duel.onlineP')}</small>
            </button>
          )}
        </div>
        {duelOnline() && (
          <form
            className="duel-code"
            onSubmit={(e) => {
              e.preventDefault();
              if (validCode(typed)) location.hash = `#/duel/${typed}`;
            }}
          >
            <label>
              {t('duel.haveCode')}
              <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={5} autoCapitalize="characters" placeholder="ABCDE" />
            </label>
            <button type="submit" className="btn ghost" disabled={!validCode(typed)}>
              {t('duel.join')}
            </button>
          </form>
        )}
        {note && <p className="duel-note">{note}</p>}
      </section>
    </div>
  );
}

/* ───────── one half of the screen: the statement and the two buttons ───────── */

interface HalfProps {
  v: DuelView;
  offset: number;
  act: (m: { t: string; i?: number; v?: boolean; e?: number; deck?: string; today?: string }) => void;
  /** two halves on one phone: the other's name and score on this half */
  local?: boolean;
  flip?: boolean;
  /** this half makes the sounds (on one phone — only one of the two, not twice) */
  sound?: boolean;
  /** the game waits while the source is being read (on this device; online the room keeps its own time) */
  hold?: (on: boolean) => void;
  /** keys of this player at a computer */
  keys?: Keys;
}

function Half({ v, offset, act, local, flip, sound = true, keys, hold }: HalfProps) {
  const { t } = useI18n();
  const live = v.phase === 'question' || v.phase === 'reveal';
  const now = useNow(live) + offset;
  const me = v.me!;
  const st = v.st;
  const before = !!st && now < st.shown;
  const left = st ? Math.max(0, st.deadline - now) : 0;
  const span = st ? st.deadline - st.shown : 1;
  const count = st ? Math.ceil((st.shown - now) / 1000) : 0;
  const secs = Math.ceil(left / 1000);
  const score = useRunning(me.score);
  const card = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<{ i: number; v: boolean } | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [marks, setMarks] = useState<Mark[]>([]);
  const art = useMemo(() => deckArt(v.deck), [v.deck]);
  const say = (fx: Parameters<typeof sfx>[0]) => sound && sfx(fx);

  // the countdown before a statement: a tick a second, «go» when it opens
  const lastCount = useRef(0);
  useEffect(() => {
    if (v.phase !== 'question' || !st) return;
    if (before && count !== lastCount.current) {
      lastCount.current = count;
      say('tick');
    } else if (!before && lastCount.current) {
      lastCount.current = 0;
      say('go');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [before, count, v.phase]);
  // the last five seconds tick
  const lastSec = useRef(0);
  useEffect(() => {
    if (v.phase === 'question' && !before && !me.done && secs <= 5 && secs > 0 && secs !== lastSec.current) {
      lastSec.current = secs;
      say('urgent');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secs, v.phase, before, me.done]);
  // the answers open: the sound, the flash, a streak of right answers
  const shownFor = useRef(-1);
  useEffect(() => {
    if (v.phase !== 'reveal' || !v.reveal || shownFor.current === v.i) return;
    shownFor.current = v.i;
    const right = me.pick === v.reveal.t;
    const next = right ? streak + 1 : 0;
    setStreak(next);
    setBest((b) => Math.max(b, next));
    setMarks((m) => {
      const x = [...m];
      x[v.i] = me.pick === undefined ? 'late' : right ? 'ok' : 'bad';
      return x;
    });
    if (me.pick !== undefined && sound) feedback(right ? (next >= 3 ? 'combo' : 'right') : 'wrong', next, card.current);
    else if (me.pick !== undefined) flash(card.current, right ? 'right' : 'wrong');
    if (right) markStudied();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.phase, v.i, v.reveal, me.pick]);
  // a new game — the streak from nothing
  useEffect(() => {
    setStreak(0);
    setBest(0);
    setMarks([]);
  }, [v.game]);

  const answer = (x: boolean) => {
    setPicked({ i: v.i, v: x });
    say('lock');
    act({ t: 'answer', i: v.i, v: x });
  };
  const mine = picked?.i === v.i ? picked.v : me.pick;
  const truth = v.reveal?.t;

  // at a computer: each player answers with own keys
  const keyState = useRef({ v, before, mine, answer, act });
  keyState.current = { v, before, mine, answer, act };
  useKeys(keys, (which) => {
    const k = keyState.current;
    if (which !== 'n') {
      if (k.v.phase === 'question' && !k.before && k.mine === undefined) k.answer(which === 't');
    } else if (k.v.phase === 'reveal' && !k.v.me!.ready) k.act({ t: 'next', i: k.v.i });
    else if (k.v.phase === 'final' && !k.v.me!.again) k.act({ t: 'again' });
  });

  const reveal = v.phase === 'reveal';
  // a long claim is set smaller — the card is seen whole on a phone
  const long = !!st && st.q.length + st.o.length + (st.among?.join(' · ').length ?? 0) > 120;
  const pic = art.length ? art[v.i % art.length] : undefined;
  const asking = (v.phase === 'question' && !before) || reveal;
  return (
    <section className={'duel-half' + (flip ? ' flip' : '')}>
      {/* the HUD: who, score, streak — and the question / total and the clock */}
      <header className="dg-hud">
        <span className="dg-ava" aria-hidden="true">{initial(me.name)}</span>
        <span className="dg-who">
          <span className="dg-name">{me.name}</span>
          <b className="num dg-score">★ {score}</b>
        </span>
        {streak >= 2 && v.phase !== 'final' && (
          <span className="dg-streak" key={streak} title={t('duel.streak', { n: streak })}>
            🔥 <b className="num">{streak}</b>
          </span>
        )}
        {local && v.them && (
          <span className="dg-other">
            {v.them.name} <b className="num">{v.them.score}</b>
          </span>
        )}
        {v.phase !== 'final' && v.n > 0 && (
          <span className="dg-count num" aria-label={t('duel.of', { i: v.i + 1, n: v.n })}>
            {v.i + 1}
            <small>/{v.n}</small>
          </span>
        )}
        <span className="dg-clock">{v.phase === 'question' && !before && st && <Clock left={left} span={span} />}</span>
      </header>
      {v.phase !== 'final' && v.n > 0 && (
        <>
          {!local && <p className="dg-level">{v.title}</p>}
          <ol className="dg-progress" aria-hidden="true">
            {Array.from({ length: v.n }, (_, k) => (
              <li key={k} className={marks[k] ?? (k === v.i ? 'now' : '')} />
            ))}
          </ol>
        </>
      )}
      {st && v.phase !== 'final' && (
        before ? (
          <div className="duel-countdown dg-countdown" aria-live="polite">
            <span>{t('duel.getReady')}</span>
            <b key={count} className="num">{count}</b>
          </div>
        ) : (
          <div ref={card} key={`${v.game}:${v.i}`} className={'duel-card in dg-card' + (long ? ' long' : '') + (reveal ? (mine === undefined ? ' late' : mine === truth ? ' ok' : ' bad') : '') + (v.phase === 'question' && secs <= 5 && !me.done ? ' hurry' : '')}>
            {pic && (
              <div className={'dg-art' + (pic.framed ? ' framed' : '')}>
                <img src={pic.src} alt="" loading="lazy" decoding="async" />
              </div>
            )}
            <p className="duel-q">
              <Text s={st.q} />
            </p>
            {st.among && (
              <p className="duel-among">
                {st.among.map((x, k) => (
                  <span key={k}>
                    {k > 0 && ' · '}
                    <Text s={x} />
                  </span>
                ))}
              </p>
            )}
            <p className="duel-o">
              <Text s={st.o} />
            </p>
            {reveal && !!me.got && <span className="duel-fly num">+{me.got}</span>}
          </div>
        )
      )}
      {asking && (
        <div className={'duel-buttons' + (reveal ? ' shown' : '')}>
          {[true, false].map((x, k) => {
            const state = reveal ? (x === truth ? ' correct' : mine === x ? ' wrong' : ' dim') : mine === x ? ' chosen' : mine !== undefined ? ' dim' : '';
            return (
              <button key={k} type="button" className={'duel-tf ' + (x ? 'yes' : 'no') + state} disabled={mine !== undefined || reveal} aria-pressed={mine === x} onClick={() => answer(x)}>
                <span className="dg-tf-i" aria-hidden="true">{x ? '✓' : '✗'}</span>
                <span className="dg-tf-t">{x ? t('duel.true') : t('duel.false')}</span>
                {reveal && mine === x && <small className="dg-tf-you">{t('duel.yourPick')}</small>}
                {keys && !reveal && <kbd className="duel-key">{keys.label[k]}</kbd>}
              </button>
            );
          })}
          {v.phase === 'question' && mine !== undefined && <p className="duel-wait">{local || !v.them ? t('duel.answeredMe') : t('duel.waitThem')}</p>}
        </div>
      )}
      {reveal && v.reveal && <Reveal key={`r${v.game}:${v.i}`} v={v} act={act} me={me} hold={hold} />}
      {v.phase === 'final' && <Final v={v} act={act} local={local} sound={sound} best={best} />}
      {keys && v.phase !== 'final' && <p className="duel-keys">{t('duel.keys', { t: keys.label[0], f: keys.label[1], n: keys.label[2] })}</p>}
    </section>
  );
}

/**
 * «ⓘ» — откуда вопрос: урок и загадка (стих, книга, отрывок) и ссылка на это место (владелец, 27.12.2026: «эти слова — в
 * кнопку i, и там ссылка»). Ссылка — в новой вкладке: игра одному живёт в памяти страницы и иначе началась бы заново.
 */
function Source({ q, right, ex, at, hold }: { q: string; right: string; ex?: string; at?: string; hold?: (on: boolean) => void }) {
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

function Reveal({ v, act, me, hold }: { v: DuelView; act: HalfProps['act']; me: SeatView; hold?: HalfProps['hold'] }) {
  const { t } = useI18n();
  const r = v.reveal!;
  const late = me.pick === undefined;
  const right = !late && me.pick === r.t;
  return (
    <div className={'duel-reveal dg-reveal ' + (late ? 'late' : right ? 'ok' : 'bad')} aria-live="polite">
      <p className="dg-verdict">
        <span className="dg-v-i" aria-hidden="true">{late ? '⏱' : right ? '★' : '💡'}</span>
        <b>{late ? t('duel.late') : right ? t('duel.right') : t('duel.wrong')}</b>
        {right && !!me.got && <span className="dg-pts num">+{me.got}</span>}
        {v.st && <Source q={v.st.q} right={r.right} ex={r.ex} at={r.at} hold={hold} />}
        {!right && <small>{t('duel.encourage')}</small>}
      </p>
      {!r.t && (
        <p className="duel-truth">
          {t('duel.rightAns')} <b><Text s={r.right} /></b>
        </p>
      )}
      <button type="button" className="btn dg-next" disabled={me.ready} onClick={() => act({ t: 'next', i: v.i })}>
        {me.ready ? t('duel.waitNext') : `${t('duel.next')} →`}
      </button>
    </div>
  );
}

function Final({ v, act, local, sound, best }: { v: DuelView; act: HalfProps['act']; local?: boolean; sound?: boolean; best: number }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const me = v.me!;
  const them = v.them;
  const rights = v.log?.filter((x) => x.me === x.t).length ?? 0;
  // «Продолжить» (owner, 31.12.2026): with friends online the room goes on — the host picks another theme, the points stay
  const online = !local && !!them;
  const [goOn, setGoOn] = useState(false);
  // everyone at the table: me and the friends, by points (owner, 16.12.2026: «игры не только на двоих»)
  const table = [{ s: me, r: rights, mine: true }, ...v.others.map((s, k) => ({ s, r: v.log?.filter((x) => x.oth[k] === x.t).length ?? 0, mine: false }))].sort((a, b) => b.s.score - a.s.score);
  const top = table[0];
  const tie = table.length > 1 && table[1].s.score === top.s.score;
  const won = !them || me.score >= top.s.score;
  const head = !them ? (rights === v.n ? t('duel.perfect') : rights >= Math.ceil(v.n * WIN_SHARE) ? t('duel.great') : rights >= v.n / 2 ? t('duel.good') : t('duel.keepGoing')) : tie ? t('duel.draw') : t('duel.win', { name: top.s.name });
  const score = useRunning(me.score);
  const pct = v.n ? Math.round((rights / v.n) * 100) : 0;
  // 8 of 10 and more — +3 Pelecoin, one per theme a day (owner, 16.12.2026); on one phone — the lower half takes it
  const game = useGame();
  const good = rights >= Math.ceil(v.n * WIN_SHARE);
  const [coin, setCoin] = useState<'won' | 'had' | null>(null);
  useEffect(() => {
    if (!good || !game || (local && !sound)) return;
    setCoin(earn('answer', `du:${localToday()}:${v.title}`) ? 'won' : 'had');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.game, good]);
  // the end: fanfares and confetti — the more right answers, the more
  const done = useRef(-1);
  useEffect(() => {
    if (done.current === v.game || !sound) return;
    done.current = v.game;
    const great = rights === v.n || (them ? won && !tie : rights >= Math.ceil(v.n * 0.7));
    feedback(rights === v.n ? 'perfect' : 'finish', 0, null);
    if (!still()) celebrate(great ? 'grand' : rights >= v.n / 2 ? 'big' : 'small', adults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.game]);
  const [only, setOnly] = useState(false);
  const mistakes = v.log?.filter((x) => x.me !== x.t).length ?? 0;
  const log = (v.log ?? []).map((x, k) => ({ x, k })).filter(({ x }) => !only || x.me !== x.t);
  return (
    <div className="duel-final dg-final">
      <div className={'dg-hero' + (won ? ' won' : '')}>
        <p className={'duel-cup' + (won ? ' won' : '')} aria-hidden="true">{!them ? (good ? '🏆' : rights >= v.n / 2 ? '⭐' : '🌱') : tie ? '🤝' : won ? '🏆' : '🤝'}</p>
        <h2>{head}</h2>
        {!them && <p className="duel-big num">{score}</p>}
        {!them && <p className="dg-hero-sub">{v.title}</p>}
      </div>
      {them && (
        // two and more: a small table — who, points, right answers; the winner first, «you» marked (owner, 16.12.2026)
        <ol className="duel-table">
          {table.map(({ s: x, r, mine }, k) => (
            <li key={k} className={(mine ? 'mine' : '') + (k === 0 && !tie ? ' top' : '')}>
              <span className="duel-table-who">
                {k === 0 && !tie ? '🏆 ' : table.length > 2 ? `${k + 1}. ` : ''}
                {x.name}
                {mine && <small> ({t('duel.you')})</small>}
              </span>
              <b className="num">{mine ? score : x.score}</b>
              <small className="duel-table-r">{t('duel.rights', { n: r, of: v.n })}</small>
              <RoomScore game={v.game} room={x.room} />
            </li>
          ))}
        </ol>
      )}
      <ul className="dg-stats">
        <li>
          <b className="num">{pct}%</b>
          <small>{t('duel.accuracy')}</small>
        </li>
        <li>
          <b className="num">
            {rights}/{v.n}
          </b>
          <small>{t('duel.rightsShort')}</small>
        </li>
        <li>
          <b className="num">🔥 {best}</b>
          <small>{t('duel.bestStreak')}</small>
        </li>
        {game && coin === 'won' && (
          <li className="won">
            <b className="num">🪙 +3</b>
            <small>Pelecoin</small>
          </li>
        )}
      </ul>
      {game && (
        <p className={'duel-coin' + (coin === 'won' ? ' won' : '')}>
          {coin === 'won' ? t('duel.coinWon', { n: Math.ceil(v.n * WIN_SHARE), of: v.n }) : coin === 'had' ? t('duel.coinHad') : t('duel.coinHint', { n: Math.ceil(v.n * WIN_SHARE), of: v.n })}
        </p>
      )}
      {!local && <GameBalanceLine game="duel" room={online ? v.code : undefined} n={v.game} points={me.score} />}
      <div className="duel-final-btns">
        <button type="button" className="btn" disabled={me.again} onClick={() => act({ t: 'again' })}>
          {me.again ? t('duel.waitAgain') : t('duel.again')}
        </button>
        {online ? (
          v.host && (
            <button type="button" className={'btn ghost' + (goOn ? ' open' : '')} aria-expanded={goOn} onClick={() => setGoOn((x) => !x)}>
              {t('duel.goOn')} ▾
            </button>
          )
        ) : (
          <a className="btn ghost" href="#/duel">
            {t('duel.another')}
          </a>
        )}
      </div>
      {online && v.host && goOn && <NextDeck now={v.deck} onPick={(deck) => act({ t: 'deck', deck, today: new Date().toLocaleDateString('sv') })} />}
      {online && !v.host && them && <GoOnNote host={them.name} />}
      {!local && v.log && (
        <section className="dg-review">
          <div className="dg-review-hd">
            <h3>{t('duel.review')}</h3>
            <div className="seg dg-seg" role="group">
              <button type="button" className={only ? '' : 'on'} aria-pressed={!only} onClick={() => setOnly(false)}>
                {t('duel.all')}
              </button>
              <button type="button" className={only ? 'on' : ''} aria-pressed={only} onClick={() => setOnly(true)} disabled={!mistakes}>
                {t('duel.mistakes', { n: mistakes })}
              </button>
            </div>
          </div>
          {only && !mistakes ? (
            <p className="duel-note">{t('duel.noMistakes')}</p>
          ) : (
            <ol className="dg-log">
              {log.map(({ x, k }) => {
                const st: Mark = x.me === undefined ? 'late' : x.me === x.t ? 'ok' : 'bad';
                return (
                  <li key={k} className={st}>
                    <span className="dg-log-n num" aria-label={t(st === 'ok' ? 'duel.right' : st === 'bad' ? 'duel.wrong' : 'duel.late')}>
                      {st === 'ok' ? '✓' : st === 'bad' ? '✗' : '–'}
                    </span>
                    <div className="dg-log-b">
                      <small className="dg-log-q">
                        {k + 1}. <Text s={x.q} />
                      </small>
                      <b>
                        <Text s={x.o} />
                      </b>
                      <span className="dg-log-a">
                        <span className={'dg-chip ' + (x.t ? 'yes' : 'no')}>{x.t ? t('duel.true') : t('duel.false')}</span>
                        {!x.t && (
                          <span>
                            {t('duel.rightAns')} <b><Text s={x.right} /></b>
                          </span>
                        )}
                        <Source q={x.q} right={x.right} ex={x.ex} at={x.at} />
                        {v.others.map((o, j) => (
                          <span key={j} className="dg-log-o">
                            {o.name} {x.oth[j] === undefined ? '–' : x.oth[j] === x.t ? '✓' : '✗'}
                          </span>
                        ))}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}

/** «Продолжить»: the host picks the theme of the next game of the same room (the themes — as on the start page). */
function NextDeck({ now, onPick }: { now?: string; onPick: (deck: string) => void }) {
  const { t, ui } = useI18n();
  const adults = useMode() === 'adults';
  const lang = deckLang(ui);
  const [decks, setDecks] = useState<DeckInfo[] | null>(null);
  const [deck, setDeck] = useState(now ?? '');
  const [failed, setFailed] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    loadDuelDecks(adults).then(
      (d) => {
        setDecks(d);
        setDeck((cur) => (d.some((x) => x.id === cur) ? cur : (d[0]?.id ?? '')));
      },
      () => setFailed(true),
    );
  }, [adults]);
  const groups = THEMES.map((k) => {
    const of = (decks ?? []).filter((d) => d.kind === k);
    return { k, decks: k === 'words' ? of.sort((x, y) => x.id.localeCompare(y.id)) : k === 'stories' ? of.reverse() : of };
  }).filter((g) => g.decks.length);
  const theme = decks?.find((d) => d.id === deck)?.kind;
  return (
    <section className="duel-goon">
      <p>{failed ? t('duel.failed') : t('duel.goOnHint')}</p>
      {decks && (
        <label className="duel-pick">
          <span className="duel-pick-i" aria-hidden="true">{theme ? THEME_ICON[theme] : ''}</span>
          <select
            value={deck}
            onChange={(e) => {
              setDeck(e.target.value);
              setSent(false);
            }}
            aria-label={t('duel.theme')}
          >
            {groups.map((g) => (
              <optgroup key={g.k} label={t(`lq.group.${g.k}`)}>
                {g.decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {short(d.title[lang as 'ru'] ?? d.title.en)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <span className="duel-pick-arrow" aria-hidden="true">▾</span>
        </label>
      )}
      <button
        type="button"
        className="btn"
        disabled={!deck || sent}
        onClick={() => {
          setSent(true);
          onPick(deck);
        }}
      >
        {sent ? '…' : t('duel.choose')}
      </button>
    </section>
  );
}

/* ───────── on this device: alone or two on one device ───────── */

function LocalGame({ deckId, solo }: { deckId: string; solo: boolean }) {
  const { t, ui } = useI18n();
  const { me: account } = useAccount();
  const [deck, setDeck] = useState<QuizDeck | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    loadDeck(deckId, deckLang(ui)).then(setDeck, () => setErr(true));
  }, [deckId, ui]);
  const saved = duelSet().names ?? ['', ''];
  const names = solo ? [account?.user.nick || t('duel.you')] : [saved[0].trim() || t('duel.player', { n: 1 }), saved[1].trim() || t('duel.player', { n: 2 })];
  const game = useLocalDuel(deck, names, solo);
  // keys by where the half is: the left one (or the upper one) — A / D, the other — the arrows
  const [bLeft, setBLeft] = useState(true);
  if (err) return <p className="duel-note">{t('duel.failed')} — <a href="#/duel">{t('duel.another')}</a></p>;
  if (!game.ready) return <p className="duel-note">…</p>;
  const a = game.viewOf(LOCAL_PIDS[0])!;
  if (solo)
    return (
      <div className="duel-board solo">
        <SoundToggle />
        <Half v={a} offset={0} act={(m) => game.act('a', m)} hold={game.hold} keys={KEYS_RIGHT} />
      </div>
    );
  const b = game.viewOf(LOCAL_PIDS[1])!;
  return (
    <div className="duel-board two" ref={(el) => watchSides(el, setBLeft)}>
      <SoundToggle />
      <Half v={b} offset={0} act={(m) => game.act('b', m)} hold={game.hold} local flip sound={false} keys={bLeft ? KEYS_LEFT : KEYS_RIGHT} />
      <Half v={a} offset={0} act={(m) => game.act('a', m)} hold={game.hold} local keys={bLeft ? KEYS_RIGHT : KEYS_LEFT} />
    </div>
  );
}

/* ───────── online: the friend's live half above, mine below ───────── */

function OnlineGame({ code }: { code: string }) {
  const { t, ui } = useI18n();
  const { me: account } = useAccount();
  const [{ pid, name: was }] = useState(() => duelPlayer(code));
  const { view: raw, status, error, send, offset } = useDuelRoom(code, pid);
  // the friend's site may be in another language: the statements (and the links to their source) — from the deck in mine
  const lang = deckLang(ui);
  const deckId = raw?.deck;
  const [deck, setDeck] = useState<QuizDeck | null>(null);
  useEffect(() => {
    if (!deckId || !raw) return setDeck(null);
    let live = true;
    loadDeck(deckId, lang).then((d) => live && setDeck(d), () => {});
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckId, lang, raw?.lang]);
  const view = raw && deck && deck.id === raw.deck ? localView(raw, deck) : raw;
  const [name, setName] = useState(was || account?.user.nick || '');
  const joined = !!view?.me;
  const hello = (n: string) => {
    if (!n.trim()) return;
    rememberDuelName(code, pid, n.trim());
    send({ t: 'hello', name: n.trim() });
  };
  // a name from before (a reload, an account): sit down at once
  useEffect(() => {
    if (status === 'open' && view && !view.me && (was || account?.user.nick) && view.phase === 'lobby') hello(was || account?.user.nick || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, !!view]);
  if (status === 'closed') return <p className="duel-note">{t('duel.closed')} — <a href="#/duel">{t('duel.another')}</a></p>;
  if (!view) return <p className="duel-note">{status === 'lost' ? t('duel.lost') : '…'}</p>;
  if (!joined)
    return (
      <form
        className="duel-enter"
        onSubmit={(e) => {
          e.preventDefault();
          hello(name);
        }}
      >
        <AllGamesLink />
      <h1>{t('duel.title')}</h1>
        <p className="duel-lead">{t('duel.lead')}</p>
        {error === 'full' || error === 'busy' ? (
          <p className="duel-note">{t(error === 'full' ? 'duel.full' : 'duel.busy')}</p>
        ) : (
          <>
            <label>
              {t('duel.yourName')}
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} autoComplete="nickname" placeholder={t('duel.namePh')} />
            </label>
            <button type="submit" className="btn" disabled={!name.trim()}>
              {t('duel.enter')}
            </button>
          </>
        )}
      </form>
    );
  return (
    <div className="duel-board online">
      {status === 'lost' && <p className="duel-lost">{t('duel.lost')}</p>}
      {view.phase === 'lobby' ? (
        <>
          <Invite code={code} />
          {view.game > 1 && <p className="duel-next-up">{t('duel.nextUp', { name: view.title })}</p>}
          <Lobby me={view.me!.name} room={view.me!.room} others={view.others} host={view.host} onStart={() => send({ t: 'start' })} />
        </>
      ) : (
        view.others.length > 0 && (
          <div className={view.others.length > 1 ? 'duel-friends' : ''}>
            {view.others.map((s, k) => (
              <TheirHalf key={k} v={view} them={s} k={k} offset={offset.current} />
            ))}
          </div>
        )
      )}
      <Half v={view} offset={offset.current} act={(m) => send(m)} />
      {view.phase !== 'lobby' && <Reactions v={view} send={send} />}
    </div>
  );
}

/** The friend's half: what they do, live. */
function TheirHalf({ v, them, k, offset }: { v: DuelView; them: SeatView; k: number; offset: number }) {
  const { t } = useI18n();
  const now = useNow(v.phase === 'question') + offset;
  const thinking = v.phase === 'question' && v.st && now >= v.st.shown && !them.done;
  const shown = v.phase === 'reveal' && them.pick !== undefined;
  const right = shown && v.reveal && them.pick === v.reveal.t;
  // the friend answered / sent a reaction — a soft click on this phone
  const was = useRef({ done: them.done, r: them.react?.[1] });
  useEffect(() => {
    if ((them.done && !was.current.done) || (them.react && them.react[1] !== was.current.r)) sfx(them.done && !was.current.done ? 'lock' : 'pop');
    was.current = { done: them.done, r: them.react?.[1] };
  }, [them.done, them.react]);
  return (
    <section className={'duel-them' + (them.done ? ' done' : '') + (shown ? (right ? ' ok' : ' bad') : '')} aria-live="polite">
      <header className="duel-bar">
        <span className="duel-me">
          {them.name} <b className="num">{them.score}</b>
        </span>
        <span className="duel-count">{t('duel.chavruta')}</span>
      </header>
      <div className="duel-them-state">
        {v.phase === 'final' ? (
          <span>{them.again ? t('duel.theyAgain') : t('duel.theyDone', { n: v.log?.filter((x) => x.oth[k] === x.t).length ?? 0, of: v.n })}</span>
        ) : shown ? (
          <span className="duel-them-pick">
            {them.pick ? '✓ ' + t('duel.true') : '✗ ' + t('duel.false')}
            {!!them.got && <b className="duel-plus num">+{them.got}</b>}
          </span>
        ) : v.phase === 'reveal' ? (
          <span>{them.ready ? t('duel.theyNext') : t('duel.late')}</span>
        ) : them.done ? (
          <span className="duel-them-seal">🔒 {t('duel.theyAnswered', { s: ((them.ms ?? 0) / 1000).toFixed(1) })}</span>
        ) : thinking ? (
          <span className="duel-dots">{t('duel.thinking')}</span>
        ) : (
          <span>{t('duel.getReady')}</span>
        )}
        <Bubble r={them.react} />
      </div>
    </section>
  );
}

function Reactions({ v, send }: { v: DuelView; send: (m: object) => void }) {
  const { t } = useI18n();
  return (
    <div className="duel-reacts" role="group" aria-label={t('duel.react')}>
      {REACTIONS.map((e, k) => (
        <button key={k} type="button" onClick={() => send({ t: 'react', e: k })}>
          {e}
        </button>
      ))}
      <SoundToggle />
      <Bubble r={v.me?.react} />
    </div>
  );
}
