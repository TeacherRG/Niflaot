import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AllGamesLink } from './GamesList';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { useMode } from '../core/mode';
import { useAccount } from '../core/account';
import { markStudied } from '../core/habit';
import { earn, useGame } from '../core/coins';
import { localToday } from '../core/tanakh';
import { celebrate, feedback, flash, sfx, still } from '../core/fx';
import { CHAIN_GROUPS, CHAIN_LISTS, chainList, type ChainLang } from '../core/chainLists';
import { FAMILY, LIVES, REACTIONS, localChainView, validCode, type ChainDuelView, type SeatView } from '../core/chainDuel';
import { decodeFamily, encodeFamily, loadFamilies } from '../core/chainFamily';
import { chainDueParts, chainLearned, loadChain, partId } from '../core/chain';
import { todayIso } from '../core/habit';
import { duelPlayer, rememberDuelName } from '../core/liveDuel';
import { chainOnline, chainSet, createChainDuel, LOCAL_PIDS, saveChainSet, useChainRoom, useLocalChain, type ChainMsg } from '../core/liveChain';
import { Bubble, Clock, contentLang, GameBalanceLine, GoOnNote, Invite, Lobby, RoomScore, KEYS_LEFT, KEYS_RIGHT, type Keys, SoundToggle, useKeys, useNow, useRunning, watchSides } from './DuelParts';
import './duelPage.css';
import './chainDuelPage.css';

/**
 * «Цепочка» — одна игра (владелец, 22.12.2026: «сделай только один… оставь только ссылку, которая просто цепочка»): стартовая
 * страница — `#/chain` (App.tsx), учить одному — `#/chain/<список>/<часть>` (ChainPage.tsx). Прежде — «Цепочка вдвоём» (`#/chain-duel`; владелец, 16.12.2026: «Сделай так же «Цепочку» вдвоём»). Как «Правда или ложь»:
 * одному (`#/chain-duel/solo/<список>/<часть>`), вдвоём на одном телефоне (`…/local/…`, верхняя половина повёрнута) и с
 * хеврутой онлайн (`#/chain-duel/<код>`: вверху — живая полоса хевруты: сколько звеньев собрал(а) и сколько ошибок,
 * реакции). Сначала оба смотрят всю цепочку, потом собирают её по памяти из плиток. Правила — src/core/chainDuel.ts,
 * сервер — assistant/src/chainDuel.ts.
 */
export function ChainDuelPage({ view, a, b }: { view?: string; a?: string; b?: string }) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = `${t('cd.title')} · ${t('app.title')}`;
  }, [t]);
  // the old address of the start page (`#/chain-duel`) — the one game now lives at `#/chain`
  useEffect(() => {
    if (!view && location.hash.startsWith('#/chain-duel')) history.replaceState(null, '', '#/chain');
  }, [view]);
  const code = view?.toUpperCase();
  const fam = a === FAMILY && decodeFamily(b) ? b : undefined;
  const part = fam ? 0 : Number(b ?? 0);
  return (
    <>
      <TopBar title={t('cd.title')} />
      <main className="duel cd">
        {!view ? (
          <ChainHome />
        ) : view === 'solo' || view === 'local' ? (
          fam || (a && chainList(a) && chainList(a)!.parts[part]) ? (
            <LocalGame list={a!} part={part} fam={fam} solo={view === 'solo'} />
          ) : (
            <p className="duel-note">{t('duel.closed')} — <a href="#/chain">{t('cd.another')}</a></p>
          )
        ) : !validCode(code) ? (
          <p className="duel-note">{t('duel.closed')}</p>
        ) : !chainOnline() ? (
          <p className="duel-note">{t('duel.offline')}</p>
        ) : (
          <OnlineGame code={code!} />
        )}
      </main>
    </>
  );
}

const chainLang = (locale: string) => contentLang(locale) as ChainLang;
/** what the game is about: the list and its part */
function useChainName(list: string, part: number, fam?: string) {
  const { t, locale } = useI18n();
  if (list === FAMILY) return decodeFamily(fam)?.t || t('ch.my.title');
  const l = chainList(list);
  if (!l) return '';
  const lang = chainLang(locale);
  return l.parts.length > 1 ? `${l.title[lang]} · ${l.parts[part]?.t?.[lang] ?? t('cd.part', { n: part + 1 })}` : l.title[lang];
}

/* ───────── the start page ───────── */

function ChainHome() {
  const { t, locale } = useI18n();
  const lang = chainLang(locale);
  const set = chainSet();
  // own family chains (owner, 21.12.2026: «продублируй в цепочке с друзьями»): value `my:<code>`
  const fams = useMemo(loadFamilies, []);
  const famCodes = fams.map(encodeFamily);
  const startFam = set.list === FAMILY && set.fam && decodeFamily(set.fam) ? set.fam : undefined;
  const [list, setList] = useState(startFam ? FAMILY : set.list && chainList(set.list) ? set.list : 'tribes');
  const [fam, setFam] = useState<string | undefined>(startFam);
  const family = list === FAMILY && fam ? decodeFamily(fam) : null;
  const l = chainList(list);
  const [part, setPart] = useState(set.part !== undefined && l?.parts[set.part] ? set.part : 0);
  const [names, setNames] = useState<[string, string]>(set.names ?? ['', '']);
  const [two, setTwo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const pickList = (id: string) => {
    if (id === 'my:new') {
      location.hash = '#/chain/my/new';
      return;
    }
    if (id.startsWith('my:')) {
      const f = id.slice(3);
      setList(FAMILY);
      setFam(f);
      setPart(0);
      saveChainSet({ list: FAMILY, fam: f, part: 0 });
      return;
    }
    setList(id);
    setPart(0);
    saveChainSet({ list: id, part: 0 });
  };
  const pickPart = (p: number) => {
    setPart(p);
    saveChainSet({ part: p });
  };
  const size = family ? family.n.length : (l?.parts[part]?.items.length ?? 0);
  // the learning game of «Цепочка»: link by link, reviews (src/core/chain.ts)
  const store = useMemo(loadChain, []);
  const due = chainDueParts(store, todayIso());
  const ps = l ? store.u[partId(l.id, part)] : undefined;
  const got = l && !family ? (chainLearned(ps) ? size : Math.min(ps?.[0] ?? 0, size)) : 0;
  const learnHref = family ? `#/chain/my/${fam}` : l && l.parts.length > 1 ? `#/chain/${list}/${part + 1}` : `#/chain/${list}`;
  const path = family ? `${FAMILY}/${fam}` : `${list}/${part}`;
  const online = async () => {
    setBusy(true);
    setNote('');
    try {
      location.hash = `#/chain-duel/${await createChainDuel(list, part, lang, family ? fam : undefined)}`;
    } catch {
      setNote(t('duel.offline'));
    } finally {
      setBusy(false);
    }
  };
  const local = () => {
    saveChainSet({ names });
    location.hash = `#/chain-duel/local/${path}`;
  };
  const typed = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return (
    <div className="duel-home">
      <AllGamesLink />
      <h1>{t('cd.title')}</h1>
      <p className="duel-he he" lang="he">
        שַׁרְשֶׁרֶת
      </p>
      <p className="duel-lead">{t('cd.lead', { lives: LIVES })}</p>
      {due.length > 0 && (
        <section className="duel-step cd-due">
          <h2>{t('ml.dueH')}</h2>
          <ul>
            {due.map((u) => {
              const [lid, i] = u.split(':');
              const dl = chainList(lid);
              if (!dl) return null;
              const name = dl.parts.length > 1 ? `${dl.title[lang]} · ${dl.parts[Number(i)]?.t?.[lang] ?? t('cd.part', { n: Number(i) + 1 })}` : dl.title[lang];
              return (
                <li key={u}>
                  <a href={dl.parts.length > 1 ? `#/chain/${lid}/${Number(i) + 1}` : `#/chain/${lid}`}>↻ {name}</a>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <section className="duel-step">
        <h2>{t('cd.list')}</h2>
        <label className="duel-pick">
          <span className="duel-pick-i" aria-hidden="true">🔗</span>
          <select value={family ? `my:${fam}` : list} onChange={(e) => pickList(e.target.value)} aria-label={t('cd.list')}>
            <optgroup label={t('ch.my.mine')}>
              {fams.map((f, k) => (
                <option key={famCodes[k]} value={`my:${famCodes[k]}`}>
                  👪 {f.t || t('ch.my.title')}
                </option>
              ))}
              {family && !famCodes.includes(fam!) && <option value={`my:${fam}`}>👪 {family.t || t('ch.my.title')}</option>}
              <option value="my:new">＋ {t('ch.my.new')}</option>
            </optgroup>
            {CHAIN_GROUPS.map((g) => (
              <optgroup key={g} label={t(`ch.g.${g}`)}>
                {CHAIN_LISTS.filter((x) => x.g === g).map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title[lang]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <span className="duel-pick-arrow" aria-hidden="true">▾</span>
        </label>
        {l && l.parts.length > 1 && (
          <label className="duel-pick cd-part">
            <span className="duel-pick-i" aria-hidden="true">#</span>
            <select value={part} onChange={(e) => pickPart(Number(e.target.value))} aria-label={t('cd.partL')}>
              {l.parts.map((p, k) => (
                <option key={k} value={k}>
                  {p.t?.[lang] ?? t('cd.part', { n: k + 1 })} · {t('cd.links', { n: p.items.length })}
                </option>
              ))}
            </select>
            <span className="duel-pick-arrow" aria-hidden="true">▾</span>
          </label>
        )}
        {family ? (
          <p className="duel-pick-note">
            <span dir="auto">{family.n.join(' → ')}</span> · {t('cd.links', { n: size })}
            {famCodes.includes(fam!) && (
              <>
                <br />
                <a href={`#/chain/my/e${famCodes.indexOf(fam!)}`}>✎ {t('ch.my.change')}</a>
              </>
            )}
          </p>
        ) : (
          <p className="duel-pick-note">
            <span className="he" lang="he">{l?.he}</span> · {t('cd.links', { n: size })}
            {got > 0 && <> · {t('cd.progress', { n: got, of: size })}</>}
            {l?.id === 'moshe' && (
              <>
                <br />
                <a href={`#/moshe/${part + 1}`}>{t('lm.learn1')} →</a>
              </>
            )}
          </p>
        )}
      </section>
      <section className="duel-step">
        <h2>{t('duel.how')}</h2>
        {/* четыре способа — плитками 2 × 2 (владелец, 22.12.2026) */}
        <div className="duel-ways cd-ways">
          <a className="duel-way" href={learnHref}>
            <span className="duel-way-i" aria-hidden="true">🙋</span>
            <b>{t('cd.learnT')}</b>
            <small>{t('cd.learnP')}</small>
          </a>
          <a className="duel-way" href={`#/chain-duel/solo/${path}`}>
            <span className="duel-way-i" aria-hidden="true">⏱</span>
            <b>{t('cd.timedT')}</b>
            <small>{t('cd.soloP')}</small>
          </a>
          <button type="button" className={'duel-way' + (two ? ' open' : '')} onClick={() => setTwo((x) => !x)} aria-expanded={two}>
            <span className="duel-way-i" aria-hidden="true">👥</span>
            <b>{t('duel.local')} ▾</b>
            <small>{t('cd.localS')}</small>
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
          {chainOnline() && (
            <button type="button" className="duel-way" onClick={online} disabled={busy}>
              <span className="duel-way-i" aria-hidden="true">🌐</span>
              <b>{t('duel.online')}</b>
              <small>{t('cd.onlineS')}</small>
              {family && <small>{t('cd.myOnline')}</small>}
            </button>
          )}
        </div>
        {chainOnline() && (
          <form
            className="duel-code"
            onSubmit={(e) => {
              e.preventDefault();
              if (validCode(typed)) location.hash = `#/chain-duel/${typed}`;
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

/* ───────── one half: look, then put the chain back ───────── */

interface HalfProps {
  v: ChainDuelView;
  offset: number;
  act: (m: ChainMsg) => void;
  local?: boolean;
  flip?: boolean;
  sound?: boolean;
  /** keys of this player at a computer: ← / → over the tiles, ↓ — take it */
  keys?: Keys;
}

/** a link: Hebrew — right to left; a family name — as it was typed */
const Word = ({ v, he }: { v: ChainDuelView; he: string }) =>
  v.fam ? <span className="ch-name" dir="auto">{he}</span> : <span className="he" lang="he">{he}</span>;

const Hearts = ({ misses }: { misses: number }) => (
  <span className="cd-hearts" aria-label={`${LIVES - misses}/${LIVES}`}>
    {Array.from({ length: LIVES }, (_, k) => (
      <i key={k} className={k < LIVES - misses ? '' : 'lost'}>♥</i>
    ))}
  </span>
);

function Half({ v, offset, act, local, flip, sound = true, keys }: HalfProps) {
  const { t } = useI18n();
  const live = v.phase === 'show' || v.phase === 'recall';
  const now = useNow(live) + offset;
  const me = v.me!;
  const before = v.phase === 'show' && now < v.at;
  const count = Math.ceil((v.at - now) / 1000);
  const left = Math.max(0, v.deadline - now);
  const span = Math.max(1, v.deadline - v.at);
  const secs = Math.ceil(left / 1000);
  const score = useRunning(me.score);
  const say = (fx: Parameters<typeof sfx>[0]) => sound && sfx(fx);
  const tiles = useRef<HTMLDivElement>(null);
  const slots = useRef<HTMLOListElement>(null);

  // the countdown: a tick a second, «go» when the chain opens
  const lastCount = useRef(0);
  useEffect(() => {
    if (v.phase !== 'show') return;
    if (before && count !== lastCount.current) {
      lastCount.current = count;
      say('tick');
    } else if (!before && lastCount.current) {
      lastCount.current = 0;
      say('go');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [before, count, v.phase]);
  // the last five seconds of putting it back tick
  const lastSec = useRef(0);
  useEffect(() => {
    if (v.phase === 'recall' && !me.done && secs <= 5 && secs > 0 && secs !== lastSec.current) {
      lastSec.current = secs;
      say('urgent');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secs, v.phase, me.done]);
  // a link in place — a sound and a flash; a mistake — the tile shakes
  const was = useRef({ n: me.n, miss: me.miss?.[1] ?? 0, game: v.game });
  useEffect(() => {
    const w = was.current;
    if (w.game !== v.game) {
      was.current = { n: me.n, miss: me.miss?.[1] ?? 0, game: v.game };
      return;
    }
    if (me.n > w.n) {
      const slot = slots.current?.children[me.n - 1] as HTMLElement | undefined;
      if (sound) feedback(me.n >= 3 ? 'combo' : 'right', me.n, slot ?? null);
      else flash(slot ?? null, 'right');
      markStudied();
    }
    if (me.miss && me.miss[1] !== w.miss) {
      const tile = tiles.current?.children[me.miss[0]] as HTMLElement | undefined;
      if (sound) feedback('wrong', 0, tile ?? null);
      else flash(tile ?? null, 'wrong');
    }
    was.current = { n: me.n, miss: me.miss?.[1] ?? 0, game: v.game };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.n, me.miss?.[1], v.game]);

  const placed = new Set(me.got);
  // at a computer: a cursor over the tiles — ← / → (A / D) move it, ↓ (S) takes the tile; before — «remembered», after — «again»
  const [cur, setCur] = useState(0);
  const free = (v.tiles ?? []).map((_, k) => k).filter((k) => !placed.has(k));
  const at = free.includes(cur) ? cur : (free.find((k) => k > cur) ?? free[free.length - 1] ?? 0);
  const keyState = useRef({ v, before, free, at, act });
  keyState.current = { v, before, free, at, act };
  useKeys(keys, (which) => {
    const k = keyState.current;
    const me = k.v.me!;
    if (k.v.phase === 'recall' && !me.done && k.free.length) {
      const i = k.free.indexOf(k.at);
      if (which === 'n') k.act({ t: 'pick', k: k.at });
      else setCur(k.free[(i + (which === 'f' ? 1 : -1) + k.free.length) % k.free.length]);
    } else if (which === 'n') {
      if (k.v.phase === 'show' && !k.before && !me.ready) k.act({ t: 'ready' });
      else if (k.v.phase === 'final' && !me.again) k.act({ t: 'again' });
    }
  });
  const name = useChainName(v.list, v.part, v.fam);
  const initial = [...me.name.trim()][0]?.toUpperCase() ?? '?';
  return (
    <section className={'duel-half cd-half' + (flip ? ' flip' : '')}>
      <header className="dg-hud">
        <span className="dg-ava" aria-hidden="true">{initial}</span>
        <span className="dg-who">
          <span className="dg-name">{me.name}</span>
          <b className="num dg-score">★ {score}</b>
        </span>
        {v.phase === 'recall' && <Hearts misses={me.misses} />}
        {local && v.them && (
          <span className="dg-other">
            {v.them.name} <b className="num">{v.them.score}</b>
          </span>
        )}
        {v.phase !== 'final' && (
          <span className="dg-count num">
            {v.phase === 'recall' ? (
              <>
                {me.n}
                <small>/{v.size}</small>
              </>
            ) : (
              <small>🔗 {v.size}</small>
            )}
          </span>
        )}
        <span className="dg-clock">{live && !before && <Clock left={left} span={span} />}</span>
      </header>
      {v.phase !== 'final' && (
        <p className="dg-level">
          {name}
          {v.phase === 'show' && !before && <b> · {t('cd.look')}</b>}
        </p>
      )}
      {/* «сила цепочки» — как в «Учить одному»: растёт с каждым звеном */}
      {v.phase === 'recall' && (
        <span className="cd-power" aria-hidden="true">
          <i style={{ width: `${(100 * me.n) / v.size}%` }} />
        </span>
      )}
      {before && (
        <div className="duel-countdown dg-countdown" aria-live="polite">
          <span>{t('cd.getReady', { n: v.size })}</span>
          <b key={count} className="num">{count}</b>
        </div>
      )}
      {v.phase === 'show' && !before && v.links && (
        <>
          <ol className="cd-links in dg-chain">
            {v.links.map((x, k) => (
              <li key={k}>
                <b className="num">{k + 1}</b>
                <Word v={v} he={x.he} />
                {x.tr && <small>{x.tr}</small>}
              </li>
            ))}
          </ol>
          <button type="button" className="btn cd-go" disabled={me.ready} onClick={() => act({ t: 'ready' })}>
            {me.ready ? (v.them && !v.them.ready ? t('duel.waitThem') : '…') : `${t('cd.remembered')} →`}
            {keys && !me.ready && <kbd className="duel-key">{keys.label[2]}</kbd>}
          </button>
        </>
      )}
      {v.phase === 'recall' && v.tiles && (
        <>
          <ol ref={slots} className="cd-slots dg-chain" aria-label={t('cd.chain')}>
            {Array.from({ length: v.size }, (_, k) => {
              const tile = me.got[k];
              return (
                <li key={k} className={tile !== undefined ? 'got' : k === me.n && !me.done ? 'now' : ''}>
                  <b className="num">{k + 1}</b>
                  {tile !== undefined ? <Word v={v} he={v.tiles![tile].he} /> : <span aria-hidden="true">?</span>}
                </li>
              );
            })}
          </ol>
          {me.done ? (
            <p className={'duel-wait dg-done ' + (me.n >= v.size ? 'ok' : 'bad')}>
              <span className="dg-v-i" aria-hidden="true">{me.n >= v.size ? '★' : '💡'}</span>
              <span>
                <b>{me.n >= v.size ? t('cd.doneMe') : t('cd.brokeMe')}</b> {local || !v.them ? '' : t('duel.waitThem')}
              </span>
            </p>
          ) : (
            <>
              <p className="cd-ask">{t('cd.ask', { n: me.n + 1 })}</p>
              <div ref={tiles} className={'cd-tiles' + (secs <= 5 ? ' hurry' : '')}>
                {v.tiles.map((x, k) => (
                  <button key={`${v.game}:${k}`} type="button" className={'cd-tile' + (keys && k === at ? ' kbd' : '')} disabled={placed.has(k)} onClick={() => act({ t: 'pick', k })}>
                    <Word v={v} he={x.he} />
                    {x.tr && <small>{x.tr}</small>}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {v.phase === 'final' && <Final v={v} act={act} local={local} sound={sound} />}
      {keys && v.phase !== 'final' && <p className="duel-keys">{t('cd.keys', { a: keys.label[0], b: keys.label[1], n: keys.label[2] })}</p>}
    </section>
  );
}

function Final({ v, act, local, sound }: { v: ChainDuelView; act: HalfProps['act']; local?: boolean; sound?: boolean }) {
  const { t } = useI18n();
  const adults = useMode() === 'adults';
  const me = v.me!;
  const them = v.them;
  const whole = me.n >= v.size;
  // everyone at the table by points (owner, 16.12.2026: «игры не только на двоих»)
  const table = [{ s: me as SeatView, mine: true }, ...v.others.map((s) => ({ s, mine: false }))].sort((a, b) => b.s.score - a.s.score);
  const tie = table.length > 1 && table[1].s.score === table[0].s.score;
  const won = !them || me.score >= table[0].s.score;
  const head = !them ? (whole ? t('cd.soloWhole') : t('cd.soloBroke', { n: me.n, of: v.size })) : tie ? t('duel.draw') : t('duel.win', { name: table[0].s.name });
  const score = useRunning(me.score);
  // the whole chain with at most one mistake — +3 Pelecoin, once a day for this chain; on one phone — the lower half
  const game = useGame();
  const good = whole && me.misses <= 1;
  const [coin, setCoin] = useState<'won' | 'had' | null>(null);
  useEffect(() => {
    if (!good || !game || (local && !sound) || v.fam) return;
    setCoin(earn('answer', `cd:${localToday()}:${v.list}:${v.part}`) ? 'won' : 'had');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.game, good]);
  const done = useRef(-1);
  useEffect(() => {
    if (done.current === v.game || !sound) return;
    done.current = v.game;
    feedback(whole && !me.misses ? 'perfect' : 'finish', 0, null);
    if (!still()) celebrate(whole && (them ? won && !tie : !me.misses) ? 'grand' : whole ? 'big' : 'small', adults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.game]);
  const name = useChainName(v.list, v.part, v.fam);
  // «Продолжить» (owner, 31.12.2026): with friends online the room goes on — the host picks another chain, the points stay
  const online = !local && !!them;
  const [goOn, setGoOn] = useState(false);
  return (
    <div className="duel-final dg-final">
      <div className={'dg-hero' + (won ? ' won' : '')}>
        <p className={'duel-cup' + (won ? ' won' : '')} aria-hidden="true">{won && whole ? '🏆' : whole ? '🔗' : '🌱'}</p>
        <h2>{head}</h2>
        {!them && <p className="duel-big num">{score}</p>}
        <p className="dg-hero-sub">{name}</p>
      </div>
      {them && (
        <ol className="duel-table">
          {table.map(({ s: x, mine }, k) => (
            <li key={k} className={(mine ? 'mine' : '') + (k === 0 && !tie ? ' top' : '')}>
              <span className="duel-table-who">
                {k === 0 && !tie ? '🏆 ' : table.length > 2 ? `${k + 1}. ` : ''}
                {x.name}
                {mine && <small> ({t('duel.you')})</small>}
              </span>
              <b className="num">{x.score}</b>
              <small className="duel-table-r">{t('duel.of', { i: x.n, n: v.size })}</small>
              <RoomScore game={v.game} room={x.room} />
            </li>
          ))}
        </ol>
      )}
      <ul className="dg-stats">
        <li>
          <b className="num">
            {me.n}/{v.size}
          </b>
          <small>{t('cd.statLinks')}</small>
        </li>
        <li>
          <b className="num">♥ {LIVES - me.misses}</b>
          <small>{t('cd.statMiss', { m: me.misses })}</small>
        </li>
        {game && coin === 'won' && (
          <li className="won">
            <b className="num">🪙 +3</b>
            <small>Pelecoin</small>
          </li>
        )}
      </ul>
      {game && !v.fam && <p className={'duel-coin' + (coin === 'won' ? ' won' : '')}>{coin === 'won' ? t('cd.coinWon') : coin === 'had' ? t('cd.coinHad') : t('cd.coinHint')}</p>}
      {!local && <GameBalanceLine game="chain" room={online ? v.code : undefined} n={v.game} points={me.score} />}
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
          <a className="btn ghost" href="#/chain">
            {t('cd.another')}
          </a>
        )}
      </div>
      {online && v.host && goOn && <NextChain v={v} onPick={(m) => act({ t: 'next', ...m })} />}
      {online && !v.host && them && <GoOnNote host={them.name} />}
      {!local && v.links && (
        <section className="dg-review">
          <div className="dg-review-hd">
            <h3>{t('cd.whole', { name })}</h3>
          </div>
          <ol className="dg-log">
            {v.links.map((x, k) => {
              const st = k < me.n ? 'ok' : k === me.n && !whole ? 'bad' : 'late';
              return (
                <li key={k} className={st} style={{ '--i': Math.min(k, 14) } as CSSProperties}>
                  <span className="dg-log-n num">{k + 1}</span>
                  <div className="dg-log-b">
                    <b>
                      <Word v={v} he={x.he} />
                    </b>
                    {x.tr && <small className="dg-log-q">{x.tr}</small>}
                  </div>
                </li>
              );
            })}
          </ol>
          {v.tiles && v.decoy && (
            <p className="cd-decoys">
              {t('cd.decoys')}{' '}
              {v.tiles.filter((_, k) => v.decoy![k]).map((x, k) => (
                <span key={k} className="dg-chip no">
                  <Word v={v} he={x.he} />
                </span>
              ))}
            </p>
          )}
        </section>
      )}
    </div>
  );
}

/** «Продолжить»: the host picks the next chain of the same room (the lists — as on the start page). */
function NextChain({ v, onPick }: { v: ChainDuelView; onPick: (m: { list: string; part: number; fam?: string }) => void }) {
  const { t, locale } = useI18n();
  const lang = chainLang(locale);
  const fams = useMemo(loadFamilies, []);
  const famCodes = fams.map(encodeFamily);
  const [list, setList] = useState(v.list);
  const [fam, setFam] = useState(v.fam);
  const [part, setPart] = useState(v.part);
  const family = list === FAMILY && fam ? decodeFamily(fam) : null;
  const l = chainList(list);
  const size = family ? family.n.length : (l?.parts[part]?.items.length ?? 0);
  const pickList = (id: string) => {
    setPart(0);
    if (id.startsWith('my:')) {
      setList(FAMILY);
      setFam(id.slice(3));
    } else {
      setList(id);
      setFam(undefined);
    }
  };
  return (
    <section className="duel-goon">
      <p>{t('duel.goOnHint')}</p>
      <label className="duel-pick">
        <span className="duel-pick-i" aria-hidden="true">🔗</span>
        <select value={family ? `my:${fam}` : list} onChange={(e) => pickList(e.target.value)} aria-label={t('cd.list')}>
          {(fams.length > 0 || family) && (
            <optgroup label={t('ch.my.mine')}>
              {fams.map((f, k) => (
                <option key={famCodes[k]} value={`my:${famCodes[k]}`}>
                  👪 {f.t || t('ch.my.title')}
                </option>
              ))}
              {family && !famCodes.includes(fam!) && <option value={`my:${fam}`}>👪 {family.t || t('ch.my.title')}</option>}
            </optgroup>
          )}
          {CHAIN_GROUPS.map((g) => (
            <optgroup key={g} label={t(`ch.g.${g}`)}>
              {CHAIN_LISTS.filter((x) => x.g === g).map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title[lang]}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="duel-pick-arrow" aria-hidden="true">▾</span>
      </label>
      {!family && l && l.parts.length > 1 && (
        <label className="duel-pick cd-part">
          <span className="duel-pick-i" aria-hidden="true">#</span>
          <select value={part} onChange={(e) => setPart(Number(e.target.value))} aria-label={t('cd.partL')}>
            {l.parts.map((p, k) => (
              <option key={k} value={k}>
                {p.t?.[lang] ?? t('cd.part', { n: k + 1 })} · {t('cd.links', { n: p.items.length })}
              </option>
            ))}
          </select>
          <span className="duel-pick-arrow" aria-hidden="true">▾</span>
        </label>
      )}
      <button type="button" className="btn" disabled={size < 3} onClick={() => onPick({ list, part: family ? 0 : part, ...(family ? { fam } : {}) })}>
        {t('duel.choose')} · {t('cd.links', { n: size })}
      </button>
    </section>
  );
}

/* ───────── on this device ───────── */

function LocalGame({ list, part, solo, fam }: { list: string; part: number; solo: boolean; fam?: string }) {
  const { t, locale } = useI18n();
  const { me: account } = useAccount();
  const saved = chainSet().names ?? ['', ''];
  const names = useMemo(
    () => (solo ? [account?.user.nick || t('duel.you')] : [saved[0].trim() || t('duel.player', { n: 1 }), saved[1].trim() || t('duel.player', { n: 2 })]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [solo],
  );
  const game = useLocalChain(list, part, chainLang(locale), names, solo, fam);
  // keys by where the half is: the left one (or the upper one) — A / D / S, the other — the arrows
  const [bLeft, setBLeft] = useState(true);
  if (!game.ready) return <p className="duel-note">…</p>;
  const a = game.viewOf(LOCAL_PIDS[0])!;
  if (solo)
    return (
      <div className="duel-board solo">
        <SoundToggle />
        <Half v={a} offset={0} act={(m) => game.act('a', m)} keys={KEYS_RIGHT} />
      </div>
    );
  const b = game.viewOf(LOCAL_PIDS[1])!;
  return (
    <div className="duel-board two" ref={(el) => watchSides(el, setBLeft)}>
      <SoundToggle />
      <Half v={b} offset={0} act={(m) => game.act('b', m)} local flip sound={false} keys={bLeft ? KEYS_LEFT : KEYS_RIGHT} />
      <Half v={a} offset={0} act={(m) => game.act('a', m)} local keys={bLeft ? KEYS_RIGHT : KEYS_LEFT} />
    </div>
  );
}

/* ───────── online ───────── */

function OnlineGame({ code }: { code: string }) {
  const { t, locale } = useI18n();
  const { me: account } = useAccount();
  const [{ pid, name: was }] = useState(() => duelPlayer(code));
  const { view: raw, status, error, send, offset } = useChainRoom(code, pid);
  // the friend's room may be in another language: the captions — in mine
  const lang = chainLang(locale);
  const view = useMemo(() => (raw ? localChainView(raw, lang) : raw), [raw, lang]);
  const [name, setName] = useState(was || account?.user.nick || '');
  const title = useChainName(view?.list ?? '', view?.part ?? 0, view?.fam);
  const hello = (n: string) => {
    if (!n.trim()) return;
    rememberDuelName(code, pid, n.trim());
    send({ t: 'hello', name: n.trim() });
  };
  useEffect(() => {
    if (status === 'open' && view && !view.me && (was || account?.user.nick) && view.phase === 'lobby') hello(was || account?.user.nick || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, !!view]);
  if (status === 'closed') return <p className="duel-note">{t('duel.closed')} — <a href="#/chain">{t('cd.another')}</a></p>;
  if (!view) return <p className="duel-note">{status === 'lost' ? t('duel.lost') : '…'}</p>;
  if (!view.me)
    return (
      <form
        className="duel-enter"
        onSubmit={(e) => {
          e.preventDefault();
          hello(name);
        }}
      >
        <AllGamesLink />
      <h1>{t('cd.title')}</h1>
        <p className="duel-lead">{title}</p>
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
          <Invite code={code} path="chain-duel" msgKey="cd.inviteMsg" title={t('cd.title')} />
          {view.game > 1 && <p className="duel-next-up">{t('duel.nextUp', { name: title })}</p>}
          <Lobby me={view.me.name} room={view.me.room} others={view.others} host={view.host} onStart={() => send({ t: 'start' })} />
        </>
      ) : (
        view.others.length > 0 && (
          <div className={view.others.length > 1 ? 'duel-friends' : ''}>
            {view.others.map((s, k) => (
              <TheirHalf key={k} v={view} them={s} />
            ))}
          </div>
        )
      )}
      <Half v={view} offset={offset.current} act={(m) => send(m)} />
      {view.phase !== 'lobby' && <Reactions v={view} send={send} />}
    </div>
  );
}

/** The friend's strip: how many links, how many mistakes — not which (the order would be seen). */
function TheirHalf({ v, them }: { v: ChainDuelView; them: SeatView }) {
  const { t } = useI18n();
  const was = useRef({ n: them.n, m: them.misses, r: them.react?.[1] });
  useEffect(() => {
    const w = was.current;
    if (them.n > w.n) sfx('lock');
    else if (them.misses > w.m || (them.react && them.react[1] !== w.r)) sfx('pop');
    was.current = { n: them.n, m: them.misses, r: them.react?.[1] };
  }, [them.n, them.misses, them.react]);
  return (
    <section className={'duel-them' + (them.done ? ' done' : '')} aria-live="polite">
      <header className="duel-bar">
        <span className="duel-me">
          {them.name} <b className="num">{them.score}</b>
        </span>
        {v.phase === 'recall' && <Hearts misses={them.misses} />}
        <span className="duel-count">{t('duel.chavruta')}</span>
      </header>
      <div className="duel-them-state">
        {v.phase === 'final' ? (
          <span>{them.again ? t('duel.theyAgain') : '…'}</span>
        ) : v.phase === 'show' ? (
          <span className={them.ready ? 'duel-them-seal' : 'duel-dots'}>{them.ready ? '✓ ' + t('cd.theyReady') : t('cd.theyLook')}</span>
        ) : (
          <div className="cd-them-row">
            <span className="cd-them-bar" aria-hidden="true">
              {Array.from({ length: v.size }, (_, k) => (
                <i key={k} className={k < them.n ? 'got' : ''} />
              ))}
            </span>
            <span className="num">
              {them.done
                ? them.n >= v.size
                  ? t('cd.theyDone', { s: ((them.ms ?? 0) / 1000).toFixed(1) })
                  : t('cd.theyBroke', { n: them.n })
                : t('duel.of', { i: them.n, n: v.size })}
            </span>
          </div>
        )}
        <Bubble r={them.react} />
      </div>
    </section>
  );
}

function Reactions({ v, send }: { v: ChainDuelView; send: (m: object) => void }) {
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
