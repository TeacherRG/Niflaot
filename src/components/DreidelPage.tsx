import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { UI_LOCALES, type UiLocale } from '../i18n/config';
import { useAccount } from '../core/account';
import { announceCoins, refreshWallet, useGame } from '../core/coins';
import { celebrate } from '../core/fx';
import { routeLink, SITE_HOST, type Ref } from '../core/site';
import { track } from '../core/analytics';
import { TopBar } from './TopBar';
import { Sheet } from './ui';
import { Colophon } from './Colophon';
import { QrCode } from './QrCode';
import { Dreidel3D } from './Dreidel3D';
import { MiniMenorah, tonightCandles } from './GamesList';
import { validCode } from '../core/quizGame';
import { cleanSettings, DREIDEL_DEFAULTS, DREIDEL_MAX_PLAYERS, DREIDEL_ROUND_CHOICES, DREIDEL_STARTS, DREIDEL_TURN_MS, roundsOf, shownFace, spinTurn, startGame, startOf } from '../core/dreidelRules';
import type { DreidelRoomState, DreidelSettings } from '../core/dreidelRules';
import { anteSound, coinSound, dreidelSoundOn, fanfare, landSound, primeDreidelSound, setDreidelSound, spinSound } from '../core/dreidelSound';
import { chanukahEvening, chanukahNow, type ChanukahDay } from '../core/chanukah';
import { turimToday } from '../core/turimNotes';
import { PARSHIOT } from '../lessons/parshiot';
import { inIsrael } from '../core/clock';
import { timeZone } from '../core/places';
import { readJSON, writeJSON } from '../core/storage';
import { createDreidelRoom, dreidelAvailable, dreidelHostKey, dreidelPlayer, saveDreidelName, useDreidelRoom } from '../core/liveDreidel';
import type { DreidelView } from '../core/liveDreidel';
import pot1 from '../assets/dreidel/pot-1.webp';
import pot2 from '../assets/dreidel/pot-2.webp';
import pot3 from '../assets/dreidel/pot-3.webp';
import heroArt from '../assets/dreidel/hero.webp';
import winBg from '../assets/dreidel/win-bg.webp';
import { renderWinCard, shareOrSave } from '../core/shareCard';
import './dreidelPage.css';

/** The pot's pile of gelt: a few coins, a heap, a big heap. */
const potPile = (pot: number) => (pot <= 3 ? pot1 : pot <= 9 ? pot2 : pot3);

/**
 * «Дрейдл» — a live room (`#/dreidel`, `#/dreidel/host/<code>`, `#/dreidel/<code>`): the host creates it and invites by a WhatsApp
 * link or a QR code, the players join from their phones. The server draws the letters and keeps the pot (assistant/src/dreidel.ts,
 * rules — src/core/dreidelRules.ts). The host plays too: the host page holds a second, player connection (`seat`). `#/dreidel/solo` —
 * a game against the computer, all in this browser, with virtual coins: the account's Pelecoin are not touched. Texts — `dr.*`.
 */
export function DreidelPage({ code, host }: { code?: string; host?: boolean }) {
  const { t } = useI18n();
  useEffect(() => { document.title = t('dr.docTitle'); }, [t]);
  // the browser plays sound only after a tap on the page
  useEffect(() => {
    const prime = () => primeDreidelSound();
    window.addEventListener('pointerdown', prime, { once: true });
    return () => window.removeEventListener('pointerdown', prime);
  }, []);
  const valid = code && validCode(code.toUpperCase());
  return (
    <>
      <TopBar title={t('dr.title')} />
      <main className="dreidel-page">
        {code === 'solo' || code === 'local' ? (
          <DreidelOffline key={code} kind={code === 'solo' ? 'bots' : 'local'} />
        ) : !code ? (
          <DreidelOffline key="home" kind="local" home />
        ) : !dreidelAvailable() ? (
          <>
            <DreidelHead title={t('dr.title')} art />
            <div className="dreidel-body dreidel-home">
              <section className="dreidel-panel dreidel-start">
                <p className="dreidel-muted">{t('dr.off')}</p>
                <div className="dreidel-stack">
                  <a className="btn dreidel-primary" href="#/dreidel/solo">{t('dr.solo')}</a>
                  <a className="btn" href="#/dreidel/local">{t('dr.local')}</a>
                </div>
              </section>
            </div>
          </>
        ) : !valid ? (
          <><DreidelHead title={t('dr.title')} /><p className="dreidel-muted">{t('dr.badCode')}</p></>
        ) : host ? (
          <DreidelHost code={code.toUpperCase()} />
        ) : (
          <DreidelPlayer code={code.toUpperCase()} />
        )}
      </main>
      <Colophon />
    </>
  );
}

/**
 * A pop-up hint: what to do now and why the button did not work (no name, no friends yet, a wrong code…).
 * `then` runs after «Понятно» — e.g. puts the cursor into the name field; `action` — one more button (invite, confirm).
 */
type Hint = { title: string; body: string; action?: { label: string; href?: string; onClick?: () => void }; share?: string; then?: () => void };
function useHint() {
  const [hint, setHint] = useState<Hint | null>(null);
  return [setHint, <HintDialog key="hint" hint={hint} onClose={() => setHint(null)} />] as const;
}
function HintDialog({ hint, onClose }: { hint: Hint | null; onClose: () => void }) {
  const { t } = useI18n();
  const close = () => { onClose(); if (hint?.then) setTimeout(hint.then, 60); };
  return (
    <Sheet open={!!hint} onClose={close} title={hint?.title ?? ''} closeLabel={t('menu.close')}>
      {hint && (
        <div className="dreidel-hint">
          <p>{hint.body}</p>
          {hint.share && <ShareRow link={roomLink(hint.share)} message={(l) => t('dr.inviteMsg', { link: l })} />}
          <div className="dreidel-hint-btns">
            {hint.action && (hint.action.href
              ? <a className="btn dreidel-whatsapp" href={hint.action.href} target="_blank" rel="noopener noreferrer" onClick={onClose}>{hint.action.label}</a>
              : <button className="btn" onClick={() => { onClose(); hint.action!.onClick?.(); }}>{hint.action.label}</button>)}
            <button className="btn dreidel-primary" data-autofocus onClick={close}>{t('dr.h.ok')}</button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

/** Puts the cursor into the name field (and scrolls to it). */
const focusName = (scope = '') => () => {
  const input = document.querySelector<HTMLInputElement>(scope + ' .dreidel-join-card input');
  input?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  input?.focus();
};

/**
 * «Играть онлайн» on the first screen (`#/dreidel` opens straight into a game on one phone — users asked for it, 09.12.2026):
 * one row — «Организовать игру онлайн» (creates a room, the page of the host) and «У меня есть код» (a window with the code).
 * Without the server the row is not shown.
 */
function OnlineBar() {
  const { t } = useI18n();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [joining, setJoining] = useState(false);
  const join = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const [hint, hintNode] = useHint();
  if (!dreidelAvailable()) return null;
  const create = async () => {
    setBusy(true); setNote('');
    try { const room = await createDreidelRoom(defaultSettings().pe); location.hash = '#/dreidel/host/' + room; }
    catch (e) {
      // the server is busy (the day's rooms are over) or out of reach — the game on this phone goes on
      const busy = e instanceof Error && /\b(503|429)\b/.test(e.message);
      setNote(t(busy ? 'dr.busy' : 'dr.createFail'));
    }
    finally { setBusy(false); }
  };
  return (
    <section className="dreidel-online" aria-label={t('dr.online')}>
      <span className="dreidel-online-icon" aria-hidden="true">🌐</span>
      <div className="dreidel-online-text">
        <b>{t('dr.onlineT')}</b>
        <span>{t('dr.onlineP')}</span>
      </div>
      <div className="dreidel-online-btns">
        <button className="btn dreidel-primary" disabled={busy} onClick={create}>{busy ? t('dr.creating') : t('dr.online')}</button>
        <button className="btn" onClick={() => setJoining(true)}>{t('dr.haveCode')}</button>
      </div>
      {note && <p className="dreidel-error" role="status">{note}</p>}
      <Sheet open={joining} onClose={() => setJoining(false)} title={t('dr.haveCode')} closeLabel={t('menu.close')}>
        <form className="dreidel-join dreidel-hint" onSubmit={(e) => {
          e.preventDefault();
          if (validCode(join)) location.hash = '#/dreidel/' + join;
          else hint({ title: t('dr.h.codeT'), body: t(join ? 'dr.h.code' : 'dr.h.codeEmpty'), then: () => document.querySelector<HTMLInputElement>('.dreidel-join input')?.focus() });
        }}>
          <label>{t('dr.codeLabel')}<input data-autofocus value={code} onChange={(e) => setCode(e.target.value)} maxLength={5} autoCapitalize="characters" autoComplete="off" placeholder="ABC23" /></label>
          <button className="btn dreidel-primary">{t('dr.enter')}</button>
        </form>
      </Sheet>
      {hintNode}
    </section>
  );
}

/** «Как играть» — the rules in a window (the first screen stays the game). */
function RulesLink() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="dreidel-copy dreidel-howto" onClick={() => setOpen(true)}>{t('dr.rulesH')}</button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('dr.rulesH')} closeLabel={t('menu.close')}>
        <div className="dreidel-hint dreidel-rules">
          <p>{t('dr.heroP')}</p>
          <ul className="dreidel-letters">
            {(['dr.nun', 'dr.gimel', 'dr.hei', 'dr.shin'] as const).map((k) => <li key={k} dangerouslySetInnerHTML={{ __html: t(k) }} />)}
          </ul>
          <p>{t('dr.rulesP')}</p>
          <p className="dreidel-muted">{t('dr.lettersNote')}</p>
          <p className="dreidel-muted"><b>{t('dr.soloH')}.</b> {t('dr.soloP')}</p>
          <p className="dreidel-muted"><b>{t('dr.localH')}.</b> {t('dr.localP')}</p>
          <div className="dreidel-hint-btns"><button className="btn dreidel-primary" data-autofocus onClick={() => setOpen(false)}>{t('dr.h.ok')}</button></div>
        </div>
      </Sheet>
    </>
  );
}

/** Below the game on the first screen: against the computer and the rules. */
function HomeLinks() {
  const { t } = useI18n();
  return (
    <div className="dreidel-ways">
      <a className="btn" href="#/dreidel/solo" title={t('dr.soloP')}><IconScreen />{t('dr.solo')}</a>
      <RulesLink />
    </div>
  );
}

/** Without the server the game goes on: on one phone or against the computer (protection from a fall). */
function OfflineWays() {
  const { t } = useI18n();
  return (
    <div className="dreidel-offline">
      <span>{t('dr.offlineWays')}</span>
      <div className="dreidel-stack">
        <a className="btn dreidel-primary" href="#/dreidel/local">{t('dr.local')}</a>
        <a className="btn" href="#/dreidel/solo">{t('dr.solo')}</a>
      </div>
    </div>
  );
}

/** How long the connection has been lost: after a while the page offers to play without the server. */
function useLostFor(status: string) {
  const [long, setLong] = useState(false);
  useEffect(() => {
    if (status === 'open') { setLong(false); return; }
    const timer = setTimeout(() => setLong(true), 20_000);
    return () => clearTimeout(timer);
  }, [status]);
  return long;
}

function Status({ status, error }: { status: string; error?: string }) {
  const { t } = useI18n();
  const long = useLostFor(status);
  if (status === 'closed')
    return <><p className="dreidel-error">{t(error === 'escrow' ? 'dr.closedEscrow' : error === 'ticket' ? 'dr.ticketFail' : 'dr.closed')}</p><OfflineWays /></>;
  if (status !== 'open') return <><p className="dreidel-muted">{t(status === 'lost' ? 'dr.lost' : 'dr.connecting')}</p>{long && <OfflineWays />}</>;
  if (!error) return null;
  if (error === 'full') return <p className="dreidel-error">{t('dr.full', { n: DREIDEL_MAX_PLAYERS })}</p>;
  const keys = { started: 'dr.started', balance: 'dr.balance', escrow: 'dr.escrow', ticket: 'dr.ticketRetry' } as const;
  return <p className="dreidel-error">{t(keys[error as keyof typeof keys] ?? 'dr.needName')}</p>;
}

/**
 * Send a link anywhere, not only to WhatsApp: the phone's own share sheet (where the browser has one), WhatsApp, Telegram, SMS,
 * e-mail and «Скопировать ссылку». `link(ref)` — the address marked with the channel; `message(link)` — the text with the link in it.
 */
function ShareRow({ link, message }: { link: (ref: Ref) => string; message: (link: string) => string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const native = typeof navigator !== 'undefined' && 'share' in navigator;
  const text = (ref: Ref) => message(link(ref));
  // Telegram takes the link apart from the text
  const bare = (ref: Ref) => text(ref).replace(link(ref), '').replace(/\s+([.,:;!?])/g, '$1').trim();
  const copy = async () => {
    try { await navigator.clipboard.writeText(link('copy')); setCopied(true); track('share'); setTimeout(() => setCopied(false), 1800); }
    catch { window.prompt(t('share.copy'), link('copy')); }
  };
  const go = () => track('share');
  return (
    <div className="dreidel-share" role="group" aria-label={t('share.btn')}>
      {native && (
        <button type="button" className="btn dreidel-primary" onClick={() => { go(); navigator.share({ text: bare('share'), url: link('share') }).catch(() => {}); }}>{t('share.more')}</button>
      )}
      <a className="btn dreidel-whatsapp" href={'https://wa.me/?text=' + encodeURIComponent(text('wa'))} target="_blank" rel="noopener noreferrer" onClick={go}>WhatsApp</a>
      <a className="btn dreidel-telegram" href={`https://t.me/share/url?url=${encodeURIComponent(link('tg'))}&text=${encodeURIComponent(bare('tg'))}`} target="_blank" rel="noopener noreferrer" onClick={go}>Telegram</a>
      <a className="btn" href={'sms:?&body=' + encodeURIComponent(text('sms'))} onClick={go}>SMS</a>
      <a className="btn" href={`mailto:?subject=${encodeURIComponent(t('dr.title'))}&body=${encodeURIComponent(text('mail'))}`} onClick={go}>{t('share.mail')}</a>
      <button type="button" className="btn" onClick={copy}>{t(copied ? 'share.copied' : 'share.copy')}</button>
    </div>
  );
}

/** The room's address for a friend: no `?lang` — it opens in the friend's own language. */
const roomLink = (code: string) => (ref: Ref) => `${location.origin}${location.pathname}?ref=${ref}#/dreidel/${code}`;

function Invite({ code }: { code: string }) {
  const { t } = useI18n();
  const link = roomLink(code);
  return (
    <div className="dreidel-invite">
      <QrCode value={link('qr')} size={168} title={t('dr.qr')} />
      <div>
        <b>{t('dr.codeLabel')}</b>
        <strong className="dreidel-code">{code}</strong>
        <ShareRow link={link} message={(l) => t('dr.inviteMsg', { link: l })} />
      </div>
    </div>
  );
}

function DreidelHost({ code }: { code: string }) {
  const { t } = useI18n();
  const key = dreidelHostKey(code);
  const { view, status, error, send } = useDreidelRoom(code, 'role=host&key=' + encodeURIComponent(key ?? ''));
  const [seated, setSeated] = useState(false);
  const [hint, hintNode] = useHint();
  // the first room on this device: how it goes, in three steps
  useEffect(() => {
    if (!view || view.phase !== 'lobby') return;
    try {
      if (localStorage.getItem('niflaot:dreidel-howto')) return;
      localStorage.setItem('niflaot:dreidel-howto', '1');
    } catch { return; }
    hint({ title: t('dr.h.howT'), body: t('dr.h.how') });
  }, [!!view]);
  const start = () => {
    if (!view) return;
    if (!seated) hint({ title: t('dr.h.nameT'), body: t('dr.h.hostName'), then: focusName('.dreidel-seat') });
    else if (view.count < 2) hint({ title: t('dr.h.friendsT'), body: t('dr.h.friends'), share: code });
    else send({ t: 'start' });
  };
  // only the host passes the turn on — after every spin there is time to talk the win over
  const next = () => send({ t: 'next' });
  const end = () => hint({ title: t('dr.h.endT'), body: t('dr.h.end'), action: { label: t('dr.end'), onClick: () => send({ t: 'end' }) } });
  const head = <DreidelHead title={t('dr.roomH')} />;
  if (!key) return <>{head}<p className="dreidel-error">{t('dr.noKey')}</p></>;
  if (!view) return <>{head}<Status status={status} error={error} /></>;
  return (
    <>
    {head}
    <div className={'dreidel-room ' + (view.phase === 'lobby' ? 'dreidel-lobby' : 'dreidel-play')}>
      <Status status={status} error={error} />
      {view.phase === 'lobby' && <Invite code={code} />}
      {/* the host is a player too — their own seat in the room */}
      <DreidelPlayer code={code} seat onSeat={setSeated} hostView={view} onNext={next} />
      {view.phase === 'lobby' ? (
        <>
          <h2>{t('dr.players', { n: view.count })}</h2>
          <PlayerList view={view} />
          <DreidelRules value={rulesOf(view)} onChange={(rules) => send({ t: 'rules', rules })} />
          <button className={'btn dreidel-primary' + (!seated || view.count < 2 ? ' dreidel-soft' : '')} onClick={start}>{t('dr.begin')}</button>
          {!seated ? <p className="dreidel-muted">{t('dr.min2Seat')}</p> : view.count < 2 && <p className="dreidel-muted">{t('dr.min2')}</p>}
        </>
      ) : (
        <>
          {!seated && <GameBoard view={view} onNext={next} />}
          <div className="dreidel-host-actions">
            {view.phase === 'final' && <DreidelRules value={rulesOf(view)} onChange={(rules) => send({ t: 'rules', rules })} />}
            {view.phase === 'final' && <button className="btn dreidel-primary" disabled={!view.again} onClick={() => send({ t: 'again' })}>{t('dr.againBtn')}</button>}
            {view.phase === 'playing' && <button className="btn" onClick={end}>{t('dr.end')}</button>}
            <a href="#/dreidel" className="btn">{t('dr.newGame')}</a>
          </div>
        </>
      )}
      {hintNode}
    </div>
    <CoinNote />
    </>
  );
}

function PlayerList({ view }: { view: DreidelView }) {
  return <ul className="dreidel-player-list">{view.players.map((p, i) => <li key={p.name + '-' + i}><span>{p.name}</span></li>)}</ul>;
}

const FACE_KEY = { 'נ': 'dr.f.nun', 'ג': 'dr.f.gimel', 'ה': 'dr.f.hei', 'ש': 'dr.f.shin', 'פ': 'dr.f.pe' } as const;

/** The house rules of a room as the view tells them. */
const rulesOf = (view: DreidelView): DreidelSettings => cleanSettings({ start: view.start, rounds: view.rounds, pe: view.pe });

/** The rules before anything is chosen: 10 coins, 5 rounds; the dreidel of Israel (פ) where the device's time zone is in Israel. */
function defaultSettings(): DreidelSettings {
  return { ...DREIDEL_DEFAULTS, pe: inIsrael(timeZone()) };
}

/** The house rules: coins each at the start, rounds, ש or פ — chips; for the host's room and the games on this device. */
function DreidelRules({ value, onChange }: { value: DreidelSettings; onChange: (v: DreidelSettings) => void }) {
  const { t } = useI18n();
  const row = <T extends number | boolean>(label: string, options: readonly T[], current: T, text: (v: T) => string, set: (v: T) => DreidelSettings) => (
    <div className="dreidel-rule" role="radiogroup" aria-label={label}>
      <span>{label}</span>
      <div>
        {options.map((o) => (
          <button key={String(o)} type="button" role="radio" aria-checked={o === current} className={'btn' + (o === current ? ' on' : '')} onClick={() => onChange(set(o))}>{text(o)}</button>
        ))}
      </div>
    </div>
  );
  return (
    <details className="dreidel-rules-set">
      <summary>{t('dr.set.h')} <small>{t('dr.set.summary', { coins: value.start, rounds: value.rounds, letter: value.pe ? 'פ' : 'ש' })}</small></summary>
      {row(t('dr.set.start'), DREIDEL_STARTS, value.start, String, (start) => ({ ...value, start }))}
      {row(t('dr.set.rounds'), DREIDEL_ROUND_CHOICES, value.rounds, String, (rounds) => ({ ...value, rounds }))}
      {row(t('dr.set.letter'), [false, true] as const, value.pe, (pe) => t(pe ? 'dr.set.pe' : 'dr.set.shin'), (pe) => ({ ...value, pe }))}
    </details>
  );
}

/**
 * The page header — first on every dreidel page: «Ханука 5787 · חנוכה», the title, a line under it, the sound switch;
 * the night of Hanukkah right under it. `who` — the player's own name, as a chip next to the title.
 */
function DreidelHead({ title, sub, who, art, noSound }: { title: string; sub?: string; who?: string; art?: boolean; noSound?: boolean }) {
  const { t, ui } = useI18n();
  return (
    <>
      <header className={'dreidel-head' + (art ? ' with-art' : '')}>
        <div className="dreidel-head-text">
          <span className="dreidel-eyebrow">{t('dr.season')}{ui !== 'he' && <> · <span className="he" lang="he">חנוכה</span></>}</span>
          <h1>{title}{who && <span className="dreidel-who">{who}</span>}</h1>
        </div>
        {!art && <ChanukahBanner />}
        {!noSound && <SoundToggle />}
      </header>
      {art ? (
        <>
          <ChanukahBanner />
          <div className="dreidel-art">
            <div className="dreidel-art-frame">
              <img className="dreidel-hero-art" src={heroArt} width={1280} height={714} alt={t('dr.heroAlt')} fetchPriority="high" />
            </div>
          </div>
        </>
      ) : null}
      {sub && <p className="dreidel-lead">{sub}</p>}
    </>
  );
}

/** A note at the very bottom of the page — the Pelecoin and the virtual coins (new players do not know what they are). */
function CoinNote({ text }: { text?: string }) {
  const { t } = useI18n();
  const { token, me } = useAccount();
  const game = useGame();
  const withAccount = !!token && !!me?.user.active && game;
  return <p className="dreidel-footnote">* {text ?? t(withAccount ? 'dr.reserve' : token && !game ? 'dr.gameOff' : 'dr.guestCoins')}</p>;
}

const IconScreen = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>
);

/** «ХАНУКА!»: a second-by-second countdown to the evening of the next night (by the reader's city); in the evening — the night and its candles. */
function ChanukahBanner({ overlap }: { overlap?: boolean }) {
  const { t } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  const [day, setDay] = useState<ChanukahDay | null>(() => chanukahNow());
  const [at, setAt] = useState<Date | null>(() => chanukahEvening());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  // the evening came — find the next one
  useEffect(() => {
    if (at && now < at.getTime()) return;
    setDay(chanukahNow());
    setAt(chanukahEvening());
  }, [Math.floor(now / 60_000), at && now >= at.getTime()]);
  if (!day) return null;
  const n = day.kind === 'now' || day.kind === 'tonight' ? day.n : 0;
  const left = at ? Math.max(0, Math.round((at.getTime() - now) / 1000)) : null;
  const clock = left === null ? '' : [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map((v) => String(v).padStart(2, '0')).join(':');
  const line = day.kind === 'now' ? t('dr.ch.now', { n }) : day.kind === 'tonight' ? t('dr.ch.tonight', { n }) : day.kind === 'day8' ? t('dr.ch.day8') : '';
  return (
    <div className={'dreidel-chanukah' + (overlap ? ' overlap' : '') + (n ? ' on' : '')} role="timer" aria-label={t('dr.ch.title') + (clock ? ' ' + clock : '') + (line ? '. ' + line : '')}>
      <span className="dreidel-menorah" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <i key={i} className={(i === 4 ? 'shamash ' : '') + (i === 4 || lit(i, n) ? 'lit' : '')} />)}
      </span>
      <b className="dreidel-ch-title">{t('dr.ch.title')}</b>
      {clock && (
        <span className="dreidel-countdown" aria-hidden="true">
          {clock.split('').map((c, i) => c === ':' ? <i key={i} className="sep">:</i> : <span key={i + c} className="dg">{c}</span>)}
        </span>
      )}
      {/* нажатие — благословения на зажигание свечей в сидуре (владелец, 06.12.2026) */}
      {line && (
        <a className="dreidel-ch-line dreidel-ch-link" href="#/reading/siddur/chanukah">
          {line}
          {n > 0 && <small>{t('dr.ch.candles', { n })}</small>}
          <span className="dreidel-ch-go">{t('dr.ch.blessings')} →</span>
        </a>
      )}
    </div>
  );
}

/** The menorah: 8 candles and the shamash in the middle; night `n` lights `n` candles from the right (as they are added). */
function lit(i: number, n: number) {
  const k = i < 4 ? i : i - 1; // 0…7 without the shamash, left to right
  return k >= 8 - n;
}

/** The column on the right of the dreidel (a game on this device): the sound, «Игры» (#/games), tonight's hanukkiah → the blessings. */
function SideTools() {
  const { t } = useI18n();
  const candles = tonightCandles();
  return (
    <div className="dreidel-side-tools">
      <SoundToggle />
      <a className="dreidel-side-btn" href="#/games">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" />
        </svg>
        <span>{t('menu.games')}</span>
      </a>
      {candles !== null && (
        <a className="dreidel-side-btn dreidel-side-menorah" href="#/reading/siddur/chanukah" title={t('dr.ch.blessings')}>
          <MiniMenorah n={candles} />
          <span>{t('dr.side.bless')}</span>
        </a>
      )}
    </div>
  );
}

/** 🔊 / 🔇 — the sounds of the game, on this device. */
function SoundToggle() {
  const { t } = useI18n();
  const [on, setOn] = useState(dreidelSoundOn);
  return (
    <button type="button" className="dreidel-sound" aria-pressed={on} title={t(on ? 'dr.soundOff' : 'dr.soundOn')} aria-label={t(on ? 'dr.soundOff' : 'dr.soundOn')}
      onClick={() => { setDreidelSound(!on); setOn(!on); if (!on) primeDreidelSound(); }}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
        {on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  );
}

/**
 * The game table: the pot on it (big, always next to the dreidel), the dreidel, the result of the last spin, «Крутить», the players.
 * While the dreidel spins the board still shows the state before the spin — the letter, the pot and the coins change only when it lands.
 */
function GameBoard({ view, me, onSpin, onSettled, onNext, offline }: { view: DreidelView; me?: boolean; onSpin?: () => void; onSettled?: () => void; onNext?: () => void; offline?: 'bots' | 'local' }) {
  const solo = !!offline;
  const local = offline === 'local';
  const { t } = useI18n();
  const [shown, setShownRaw] = useState(view);
  const [spinning, setSpinning] = useState(false);
  // what each player won or lost on the last spin (the spinner's letter and everyone's coin into the pot) — next to their coins
  const [deltas, setDeltas] = useState<{ id: number; by: Record<string, number> }>({ id: 0, by: {} });
  const shownRef = useRef(view);
  const setShown = (next: DreidelView) => {
    const before = shownRef.current;
    shownRef.current = next;
    if (next.last && next.last.id !== before.last?.id && before.phase === 'playing') {
      // only the spinner's win or loss — the coin everyone puts into the pot is said once, in the result card (not «−1» on every card)
      const by: Record<string, number> = {};
      if (next.last.delta) by[next.last.name] = next.last.delta;
      setDeltas({ id: next.last.id, by });
    } else if (next.phase !== 'playing' || !next.last) setDeltas({ id: 0, by: {} });
    setShownRaw(next);
  };
  // the game began (or «Ещё партию») — bring the table onto the screen: the host was scrolled down to the «Начать» button
  const section = useRef<HTMLElement>(null);
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    const fresh = shown.phase === 'playing' && !shown.last;
    if (!fresh) { startedAt.current = null; return; }
    if (startedAt.current !== null) return;
    startedAt.current = Date.now();
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.4) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [shown.phase, !shown.last]);
  const latest = useRef(view);
  latest.current = view;
  const animating = useRef<number | null>(null);
  const stopSpin = useRef<() => void>(() => {});
  const spinningRef = useRef(false);
  useEffect(() => () => stopSpin.current(), []);
  const shownPhase = useRef(shown.phase);
  shownPhase.current = shown.phase;
  useEffect(() => {
    const id = view.last?.id ?? 0;
    // a new game in the room («Ещё партию»): nothing to animate
    if (!view.last && !spinning) { animating.current = 0; setShown(view); return; }
    if (animating.current === null) { animating.current = id; setShown(view); return; }
    if (spinning) return;
    if (id !== animating.current) { animating.current = id; spinningRef.current = true; setSpinning(true); stopSpin.current = spinSound(); return; }
    // the host ended the game without a spin — celebrate the result too
    if (view.phase === 'final' && shownPhase.current !== 'final') { celebrate('big'); fanfare(); }
    setShown(view);
  }, [view]);
  const landed = () => {
    if (!spinningRef.current) return;
    spinningRef.current = false;
    stopSpin.current();
    setSpinning(false);
    const next = latest.current;
    setShown(next);
    onSettled?.();
    landSound();
    if (next.last) coinSound(next.last.delta);
    if (next.last?.ante) anteSound();
    if (next.phase === 'final') { celebrate('big'); fanfare(); }
    else if (next.last && next.last.delta > 0 && (local || (next.me && next.last.name === next.me.name))) celebrate('small');
  };
  // the dreidel did not report that it landed (a hidden tab, a lost scene) — show the result anyway
  useEffect(() => {
    if (!spinning) return;
    const timer = setTimeout(landed, 6000);
    return () => clearTimeout(timer);
  }, [spinning]);
  const left = useTurnLeft(view);
  // my turn has come — a short buzz (phones that can), so a player who looked away notices
  const myTurnNow = !!me && !!view.me?.canSpin;
  useEffect(() => { if (myTurnNow) try { navigator.vibrate?.(120); } catch {} }, [myTurnNow, view.last?.id]);
  const face = spinning ? view.last?.face : shown.last?.face;
  const pe = !!view.pe;
  const last = shown.last;
  const rich = shown.players.filter((p) => p.coins > 0);
  // Every game has a result: the last one with coins; stopped early — whoever has the most coins; several with the most — they win
  // together; everyone equal — friendship won.
  const top = Math.max(0, ...shown.players.map((p) => p.coins));
  const leaders = rich.length === 1 ? rich : shown.players.filter((p) => p.coins === top);
  const winner = shown.phase === 'final' && leaders.length === 1 ? leaders[0].name : null;
  const friendship = shown.phase === 'final' && leaders.length > 1 && leaders.length === shown.players.length;
  const myTurn = !!me && !!view.me?.canSpin && !spinning;
  const potDelta = last && !spinning && !last.ante ? -last.delta : 0;
  // a hosted room after a spin: everyone sees the coins; the host taps «Продолжать» when the win is talked over
  // (and only once the board shows this spin: in the first render after the server's answer the dreidel has not started yet —
  // without this check «Продолжать» flashed for a moment before the spin)
  const paused = shown.phase === 'playing' && !!view.waiting && !spinning && view.last?.id === shown.last?.id;
  const potBox = (
    <div className="dreidel-pot" aria-live="polite">
      <img className={'dreidel-pot-pile' + (shown.pot ? '' : ' empty')} src={potPile(shown.pot)} alt="" aria-hidden="true" width={64} height={40} />
      <span className="dreidel-pot-label">{t('dr.pot')}</span>
      <b key={shown.pot} className="dreidel-pot-n">{shown.pot}</b>
    </div>
  );
  const turnBox = shown.phase === 'playing' && (
    <div className="dreidel-turn">
      {shown.rounds && <span className="dreidel-round">{t('dr.round', { n: shown.round ?? 1, m: shown.rounds })}{solo ? ' ' : ' · '}</span>}
      <span>{t(paused ? 'dr.nextUp' : 'dr.turn')}</span> <b>{(spinning ? view.last?.name : shown.turnName) ?? '—'}</b>
    </div>
  );
  return (
    <section ref={section} className={'dreidel-game' + (shown.phase === 'final' ? ' is-final' : '') + (paused ? ' is-paused' : '')}>
      <div className={'dreidel-stage' + (solo ? ' side' : '')}>
      {/* a game on this device: the pot, the round and whose turn — beside the dreidel, not on it; the sound — on the right (владелец, 09.12.2026) */}
      {solo && (
        <div className="dreidel-side-info">
          {potBox}
          {turnBox}
        </div>
      )}
      <div className="dreidel-table">
        {!solo && potBox}
        {!solo && turnBox}
        {!solo && <span className="dreidel-mark" aria-hidden="true">© {SITE_HOST} 5787</span>}
        <Dreidel3D
          face={face}
          spinning={spinning}
          onSpinEnd={landed}
          pe={pe}
          onTap={myTurn && shown.phase === 'playing' && !paused ? onSpin : undefined}
          tapLabel={local ? t('dr.spinName', { name: view.me?.name ?? '—' }) : t('dr.spin')}
        />
      </div>
      {/* on the right: the sound on top, «Игры» under it, the hanukkiah of tonight → the blessings in the siddur (владелец, 09.12.2026) */}
      {solo && <SideTools />}
      </div>
      {last && !spinning && (
        <div className={'dreidel-result' + (last.delta > 0 ? ' win' : last.delta < 0 ? ' lose' : '')} key={last.id}>
          <strong className="he" lang="he">{shownFace(last.face, pe)}</strong>
          <div>
            <b>{t(FACE_KEY[shownFace(last.face, pe)])}</b>
            <span>{last.name}: {last.delta > 0 ? '+' + last.delta : last.delta === 0 ? '±0' : last.delta} 🪙{potDelta ? ` · ${t('dr.pot')} ${potDelta > 0 ? '+' : ''}${potDelta}` : ''}</span>
            {paused && <span className="dreidel-pot-now">{t('dr.pot')}: {shown.pot} 🪙</span>}
            {last.auto && <span className="dreidel-ante">{last.name === shown.me?.name ? t('dr.autoMe') : t('dr.autoOther', { name: last.name })}</span>}
            {last.ante && <span className="dreidel-ante">{t(last.ante === 'round' ? 'dr.anteRound' : 'dr.anteEmpty')}</span>}
          </div>
        </div>
      )}
      {shown.phase === 'playing' && !last && view.waiting === false && <p className="dreidel-muted dreidel-lot">{t('dr.byLot')}</p>}
      {paused && (onNext
        ? <>
            <button className="btn dreidel-primary dreidel-next" onClick={onNext}>{t('dr.next')} →</button>
            <p className="dreidel-muted dreidel-next-p">{t('dr.nextP', { name: shown.turnName ?? '—' })}</p>
          </>
        : <p className="dreidel-wait">{t('dr.waitHost', { name: shown.turnName ?? '—' })}</p>)}
      {me && shown.phase === 'playing' && !paused && (
        myTurn
          ? <>
              {local && <p className="dreidel-pass" role="status">{t('dr.passTo', { name: view.me?.name ?? '—' })}</p>}
              <button className="btn dreidel-primary dreidel-spin" onClick={onSpin}>{local ? t('dr.spinName', { name: view.me?.name ?? '—' }) : t('dr.spin')}</button>
              <p className="dreidel-muted dreidel-tap">{t('dr.tapHint')}</p>
              {left !== null && <TurnTimer left={left} text={t(left <= 5 ? 'dr.timerMeLow' : 'dr.timerMe', { n: left })} />}
            </>
          : <>
              <p className="dreidel-wait">{spinning ? t('dr.spinning') : t('dr.waitTurn', { name: shown.turnName ?? '—' })}</p>
              {!spinning && left !== null && <TurnTimer left={left} text={t('dr.timerOther', { n: left })} />}
            </>
      )}
      {shown.phase === 'playing' && <PlayerCoins view={shown} spinning={spinning} local={local} deltas={deltas} />}
      {shown.phase === 'final' && (
        <div className="dreidel-final">
          <div className="dreidel-final-head"><span aria-hidden="true">{friendship ? '🤝' : '🏆'}</span><h2>{t('dr.finished')}</h2></div>
          <p className="dreidel-verdict">{winner ? t('dr.winner', { name: winner })
            : friendship ? t('dr.friendship', { n: top })
            : t('dr.together', { names: leaders.map((p) => p.name).join(', '), n: top })}</p>
          {shown.ended && <p className="dreidel-muted">{t(shown.ended === 'host' ? 'dr.endedHost' : shown.ended === 'rounds' ? 'dr.endedRounds' : 'dr.endedTime', { n: shown.rounds ?? 5 })}</p>}
          {shown.me?.account && <AccountResult me={shown.me} />}
          {!solo && me && <p className="dreidel-muted">{t('dr.againWait')}</p>}
          {winner && me && (local || winner === shown.me?.name) && <ShareWin />}
          {solo && (
            <div className="dreidel-challenge">
              <b>{t('dr.challenge')}</b>
              <ShareRow link={(ref) => routeLink('dreidel', ref)} message={(l) => t('dr.challengeMsg', { link: l })} />
            </div>
          )}
          <LearnToday />
        </div>
      )}
      {shown.phase !== 'playing' && <PlayerCoins view={shown} spinning={spinning} local={local} />}
    </section>
  );
}

/**
 * After a game: the first time today — the card of today's lesson right away (Torah with Baal HaTurim: the parsha and the day,
 * the two comments in short, «Читать весь урок дня»); later games the same day — only the invitation to learn (owner, 02.12.2026:
 * «он будет играть несколько раз»). Once a day on this device: `niflaot:dreidel-daycard` = the date.
 */
const DAY_CARD_KEY = 'niflaot:dreidel-daycard';
function LearnToday() {
  const { t, ui, locale } = useI18n();
  const today = localDay();
  const [card] = useState(() => {
    let seen = '';
    try { seen = localStorage.getItem(DAY_CARD_KEY) ?? ''; } catch {}
    return seen === today ? null : turimToday(today, locale);
  });
  useEffect(() => {
    if (!card) return;
    try { localStorage.setItem(DAY_CARD_KEY, today); } catch {}
  }, [card, today]);
  const hello = <b>{t('dr.chanukah')}{ui !== 'he' && <> <span className="he" lang="he">חנוכה שמח</span></>}</b>;
  if (!card?.notes.length)
    return (
      <div className="dreidel-learn">
        {hello}
        <span>{t('dr.learnP')}</span>
        <a className="btn dreidel-primary" href="#/turim">{t('dr.learnTurim')}</a>
      </div>
    );
  const parsha = PARSHIOT[card.lesson.parsha];
  return (
    <div className="dreidel-learn dreidel-day">
      {hello}
      <span className="dreidel-day-h">{t('dr.day.h')}</span>
      <span className="dreidel-day-sub">{t('dr.day.sub', { parsha: parsha?.name[locale] ?? '', n: card.n })} · <span className="he" lang="he">{parsha?.he}</span></span>
      <ul>
        {card.notes.map((x) => (
          <li key={x.ref}>
            <small>{x.ref}</small>
            <b>{x.title}</b>
            {x.lesson && <span>{x.lesson}</span>}
          </li>
        ))}
      </ul>
      <a className="btn dreidel-primary" href={card.href}>{t('dr.day.open')}</a>
    </div>
  );
}
const localDay = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** For a player with an account: what went to their Pelecoin after this game (shown once with the «+N» pop-up too). */
function AccountResult({ me }: { me: NonNullable<DreidelView['me']> }) {
  const { t } = useI18n();
  const shown = useRef(false);
  useEffect(() => {
    if (me.gained && !shown.current) { shown.current = true; announceCoins(me.gained); }
  }, [me.gained]);
  const text = me.gained ? t('dr.gained', { n: me.gained })
    : me.capped ? t('dr.capped')
    : me.gained === 0 ? t('dr.gainedNone')
    : t('dr.gaining');
  return <p className={'dreidel-account' + (me.gained ? ' plus' : '')} role="status">{text}</p>;
}

/** The invited friend may speak another language: the page opens in their browser's language, and here they can switch it. */
function LangChoice() {
  const { t, ui, setLocale } = useI18n();
  return (
    <div className="dreidel-langs" role="group" aria-label={t('dr.lang')}>
      <span>{t('dr.lang')}</span>
      {(Object.keys(UI_LOCALES) as UiLocale[]).map((l) => (
        <button key={l} type="button" lang={l} className={'btn' + (l === ui ? ' on' : '')} aria-pressed={l === ui} onClick={() => setLocale(l)}>{UI_LOCALES[l].label}</button>
      ))}
    </div>
  );
}

/** Seconds left of the current turn (the server's deadline, corrected by the server's clock in the view); null — no timer. */
function useTurnLeft(view: DreidelView): number | null {
  const skew = useMemo(() => Date.now() - view.now, [view]);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!view.turnEnd) return;
    const timer = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(timer);
  }, [view.turnEnd]);
  if (!view.turnEnd || view.phase !== 'playing') return null;
  return Math.max(0, Math.ceil((view.turnEnd - (Date.now() - skew)) / 1000));
}

/** The turn's time: a bar that runs out (red in the last 5 seconds) and a line saying what happens when it does. */
function TurnTimer({ left, text }: { left: number; text: string }) {
  const share = Math.max(0, Math.min(1, left / (DREIDEL_TURN_MS / 1000)));
  return (
    <div className={'dreidel-timer' + (left <= 5 ? ' low' : '')} role="timer" aria-live={left <= 5 ? 'polite' : 'off'}>
      <div className="dreidel-timer-bar"><i style={{ width: `${share * 100}%` }} /></div>
      <span>{text}</span>
    </div>
  );
}

/** «Поделиться победой» — the owner's picture with «חנוכה שמח», the words and a QR code to the game. */
function ShareWin() {
  const { t, ui } = useI18n();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const share = async () => {
    setBusy(true);
    try {
      const link = routeLink('dreidel', 'card', ui);
      const blob = await renderWinCard({ bg: winBg, eyebrow: t('dr.winEyebrow'), he: 'חנוכה שמח', title: t('dr.winCardT'), cta: t('dr.winCardP'), link, site: SITE_HOST, season: t('dr.season') });
      const how = await shareOrSave(blob, 'niflaot-dreidel.png', t('dr.challengeMsg', { link }));
      if (how === 'saved') setNote(t('dr.winSaved'));
    } finally { setBusy(false); }
  };
  return (
    <>
      <button className="btn dreidel-primary" disabled={busy} onClick={share}>{t('dr.shareWin')}</button>
      {note && <small className="dreidel-muted">{note}</small>}
    </>
  );
}

/**
 * The scoreboard: your own coins first, big, with your place; then every player — whose turn it is, who leads, and what each
 * of them just won or lost (+3, −1) next to their coins. On one phone — no «you»: the phone goes round.
 */
function PlayerCoins({ view, spinning, local, deltas }: { view: DreidelView; spinning?: boolean; local?: boolean; deltas?: { id: number; by: Record<string, number> } }) {
  const { t } = useI18n();
  const myName = local ? null : view.me?.name ?? null;
  const mine = myName !== null ? view.players.find((p) => p.name === myName) : undefined;
  const top = Math.max(0, ...view.players.map((p) => p.coins));
  const leaders = view.players.filter((p) => p.coins === top && top > 0);
  const place = mine ? 1 + view.players.filter((p) => p.coins > mine.coins).length : 0;
  const sign = (n: number) => (n > 0 ? '+' + n : '−' + Math.abs(n));
  const myDelta = mine && deltas?.by[mine.name];
  // the table is a ranking: most coins first (ties — in the turn order, sharing a place); after each spin the rows that change
  // place slide to the new one (FLIP), with ▲ / ▼ next to them until the next change
  const ranked = view.players
    .map((p, i) => ({ p, i, rank: 1 + view.players.filter((q) => q.coins > p.coins).length }))
    .sort((a, b) => b.p.coins - a.p.coins || a.i - b.i);
  const order = ranked.map(({ p, i }) => p.name + '-' + i);
  const list = useRef<HTMLUListElement>(null);
  const rects = useRef(new Map<string, DOMRect>());
  const prevOrder = useRef<string[]>(order);
  const prevRanks = useRef(new Map<string, number>());
  const [moves, setMoves] = useState<{ id: number; by: Record<string, number> }>({ id: 0, by: {} });
  const orderKey = order.join('|');
  const seenSpin = useRef(deltas?.id ?? 0);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const before = prevOrder.current;
    const spin = deltas?.id ?? 0;
    // a new spin landed: ▲ / ▼ where the place changed (not just the row — when one player drops, the tied ones above keep
    // their place); they stay until the next spin
    if (spin !== seenSpin.current) {
      const by: Record<string, number> = {};
      // ▲ / ▼ only at the spinner: the others moved only because of them (owner, 07.12.2026: «шумная подсветка»)
      ranked.forEach(({ p, i, rank }) => { if (!(p.name in (deltas?.by ?? {}))) return; const k = p.name + '-' + i; const was = prevRanks.current.get(k); if (was && was !== rank) by[k] = was - rank; });
      setMoves((m) => (Object.keys(by).length ? { id: m.id + 1, by } : Object.keys(m.by).length ? { id: m.id, by: {} } : m));
    }
    seenSpin.current = spin;
    if (before.join('|') !== orderKey) {
      prevOrder.current = order;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (const li of Array.from(el.children) as HTMLElement[]) {
        const old = rects.current.get(li.dataset.k ?? '');
        if (!old || still) continue;
        const now = li.getBoundingClientRect();
        const dx = old.left - now.left, dy = old.top - now.top;
        if (!dx && !dy) continue;
        li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    }
    prevRanks.current = new Map(ranked.map(({ p, i, rank }) => [p.name + '-' + i, rank]));
    rects.current = new Map((Array.from(el.children) as HTMLElement[]).map((li) => [li.dataset.k ?? '', li.getBoundingClientRect()]));
  });
  return (
    <div className="dreidel-score">
      {mine && (
        <div className={'dreidel-mine' + (mine.coins > 0 ? '' : ' out')} role="status" aria-live="polite">
          <span className="dreidel-mine-label">{t('dr.mineH')}</span>
          <b className="dreidel-mine-n" key={'c' + mine.coins}>{mine.coins} <span aria-hidden="true">🪙</span></b>
          {myDelta ? <i key={'d' + deltas!.id} className={'dreidel-delta ' + (myDelta > 0 ? 'up' : 'down')}>{sign(myDelta)}</i> : null}
          {view.players.length > 1 && <small>{t('dr.place', { p: place, m: view.players.length })}</small>}
        </div>
      )}
      <h3 className="dreidel-score-h">{t('dr.scoreH')}</h3>
      <ul className={'dreidel-coins' + (view.players.length > 16 ? ' many crowd' : view.players.length > 8 ? ' many' : '')} ref={list}>
        {ranked.map(({ p, i, rank }) => {
          const key = p.name + '-' + i;
          const turn = !spinning && view.phase === 'playing' && p.name === view.turnName;
          const isMe = p.name === myName;
          const lead = leaders.length === 1 && leaders[0] === p && view.players.length > 1;
          const d = deltas?.by[p.name];
          const move = moves.by[key];
          return (
            <li key={key} data-k={key} className={[p.coins > 0 ? '' : 'out', turn ? 'turn' : '', isMe ? 'mine' : ''].filter(Boolean).join(' ') || undefined}>
              <span className="dreidel-rank" aria-label={t('dr.place', { p: rank, m: view.players.length })}>{rank}</span>
              <span>
                {turn && <i aria-hidden="true">▶ </i>}
                {lead && <span className="dreidel-crown" title={t('dr.leader')} aria-label={t('dr.leader')}>👑 </span>}
                {p.name}{isMe && p.name !== t('dr.you') && <small> · {t('dr.you')}</small>}
              </span>
              <span className="dreidel-coins-n">
                {move ? <i key={'m' + moves.id} className={'dreidel-move ' + (move > 0 ? 'up' : 'down')} aria-hidden="true">{move > 0 ? '▲' : '▼'}</i> : null}
                {d ? <i key={'d' + deltas!.id} className={'dreidel-delta ' + (d > 0 ? 'up' : 'down')}>{sign(d)}</i> : null}
                <b key={'c' + p.coins} className={d ? 'dreidel-pop' : undefined}>{p.coins} 🪙</b>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A player's seat. `seat` — the host's own seat on the host page: a short form in the lobby, then the board with «Крутить». */
function DreidelPlayer({ code, seat, onSeat, hostView, onNext }: { code: string; seat?: boolean; onSeat?: (seated: boolean) => void; hostView?: DreidelView; onNext?: () => void }) {
  const { t } = useI18n();
  const stored = useMemo(() => dreidelPlayer(code), [code]);
  const { token, me: account } = useAccount();
  const [name, setName] = useState(stored.name || account?.user.nick || '');
  const [joined, setJoined] = useState(false);
  useEffect(() => { if (!name.trim() && account?.user.nick) setName(account.user.nick); }, [account?.user.nick]);
  // Pelecoin switched off in the account («Игровой режим») — play without the account's coins: no ticket, no reward
  const game = useGame();
  const withAccount = !!token && !!account?.user.active && game;
  const query = useCallback(async () => {
    if (withAccount) {
      const response = await fetch((import.meta.env?.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '') + '/account/dreidel-ticket', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ room: code }),
      });
      // no ticket (the server is not linked to the wallets) — play on without the Pelecoin reward
      if (response.ok) {
        const data = await response.json() as { ticket: string; name: string };
        return 'role=player&ticket=' + encodeURIComponent(data.ticket);
      }
    }
    return 'role=player&pid=' + stored.pid;
  }, [code, stored.pid, token, withAccount]);
  const { view, status, error, send, reconnect } = useDreidelRoom(code, query);
  // The host's seat is a second connection: if it fell behind the host's own (the game began, the seat still shows the lobby),
  // the host would not see the board — show the host's view meanwhile and connect the seat again.
  const behind = !!seat && !!hostView && !!view?.me && hostView.phase !== view.phase && hostView.phase !== 'lobby';
  useEffect(() => {
    if (!behind) return;
    const timer = setTimeout(reconnect, 1200);
    return () => clearTimeout(timer);
  }, [behind, reconnect]);
  useEffect(() => { if (token && view && (view.phase === 'playing' || view.phase === 'final')) void refreshWallet(token); }, [token, view?.phase]);
  useEffect(() => { if (token && status === 'closed') void refreshWallet(token); }, [token, status]);
  useEffect(() => {
    if (status === 'open' && (joined || view?.me) && name.trim()) send({ t: 'hello', name });
  }, [status]);
  const seated = !!view?.me;
  useEffect(() => { onSeat?.(seated); }, [seated]);
  const [hint, hintNode] = useHint();
  // the server said no — explain it in a pop-up, with what to do
  useEffect(() => {
    if (error === 'started') hint({ title: t('dr.h.startedT'), body: t('dr.h.started') });
    else if (error === 'full') hint({ title: t('dr.h.fullT'), body: t('dr.full', { n: DREIDEL_MAX_PLAYERS }) + ' ' + t('dr.h.full') });
    else if (error === 'name') hint({ title: t('dr.h.nameT'), body: t('dr.h.name'), then: focusName(seat ? '.dreidel-seat' : '') });
  }, [error]);
  // The host always plays: their seat joins by itself when the name is known (the account's nick or the name from before).
  const autoSent = useRef<DreidelView | null>(null);
  useEffect(() => {
    if (!seat || status !== 'open' || !view || view.me || view.phase !== 'lobby' || autoSent.current) return;
    if (!withAccount && !name.trim()) return;
    autoSent.current = view;
    const n = name.trim() || account?.user.nick || '';
    if (n) saveDreidelName(code, n);
    setJoined(true);
    send({ t: 'hello', name: n });
  }, [seat, status, view, withAccount]);
  useEffect(() => { if (status !== 'open') autoSent.current = null; }, [status]);
  if (behind && hostView) return <GameBoard view={hostView} onNext={onNext} />;
  if (seat && view && !view.me && view.phase !== 'lobby') return null;
  if (seat && view?.me && view.phase === 'lobby') return <p className="dreidel-seated">✓ {t('dr.seated', { name: view.me.name })}</p>;
  if (!view && error !== 'escrow' && error !== 'ticket') return seat ? null : <><DreidelHead title={t('dr.title')} /><Status status={status} error={error} /></>;
  if (!view || !view.me)
    return (
      <>
      {!seat && <DreidelHead title={t('dr.joinH')} />}
      <div className={seat ? 'dreidel-seat' : 'dreidel-room'}>
        <Status status={status} error={error} />
        {seat && <h2>{t('dr.seatH')}</h2>}
        {seat && <p className="dreidel-muted">{t('dr.seatP')}</p>}
        <form
          className="dreidel-join-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) { hint({ title: t('dr.h.nameT'), body: t(seat ? 'dr.h.hostName' : 'dr.h.name'), then: focusName(seat ? '.dreidel-seat' : '') }); return; }
            saveDreidelName(code, name.trim()); setJoined(true); send({ t: 'hello', name: name.trim() }); }}
        >
          <label>{t('dr.yourName')}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} autoComplete="nickname" placeholder={t('dr.namePh')} /></label>
          <button className={'btn dreidel-primary' + (name.trim() ? '' : ' dreidel-soft')}>{t('dr.join')}</button>
        </form>
        {hintNode}
        {!seat && <LangChoice />}
      </div>
      {!seat && <CoinNote />}
      </>
    );
  if (!seat && view.phase === 'lobby')
    return (
      <>
      <DreidelHead title={t('dr.title')} who={view.me.name} />
      <div className="dreidel-room">
        <Status status={status} error={error} />
        <p className="dreidel-seated">✓ {t('dr.waitStart')}</p>
        <p className="dreidel-muted">{t('dr.set.summary', { coins: rulesOf(view).start, rounds: rulesOf(view).rounds, letter: view.pe ? 'פ' : 'ש' })}</p>
        <h2>{t('dr.players', { n: view.count })}</h2>
        <PlayerList view={view} />
      </div>
      </>
    );
  const board = <GameBoard view={view} me onSpin={() => send({ t: 'spin' })} onNext={onNext} />;
  if (seat) return <><Status status={status} error={error} />{board}</>;
  return (
    <>
    <DreidelHead title={t('dr.title')} who={view.me.name} />
    <div className="dreidel-room dreidel-play">
      <Status status={status} error={error} />
      {board}
    </div>
    </>
  );
}

const random = () => crypto.getRandomValues(new Uint32Array(1))[0];

/** The names of a game on one phone and the house rules of the games on this device — for next time. */
const LOCAL_KEY = 'niflaot:dreidel-local';
type LocalSaved = { names?: string[]; rules?: DreidelSettings };
const LOCAL_MAX = 8;

/**
 * A game on this device, virtual coins only (no wallet, no server — it works offline too):
 * `bots` — you and 1–3 computer players; `local` — 2–8 people pass the phone round (Pass & Play), each taps «Крутить» on their turn.
 * `home` — the first screen `#/dreidel`: the game on one phone starts at once (the names of last time, or «Игрок 1», «Игрок 2»),
 * with «Организовать игру онлайн» above it (`OnlineBar`).
 */
function DreidelOffline({ kind, home }: { kind: 'bots' | 'local'; home?: boolean }) {
  const { t } = useI18n();
  const { me: account } = useAccount();
  const saved = useMemo(() => readJSON<LocalSaved>(LOCAL_KEY, {}), []);
  const [bots, setBots] = useState(1);
  const [names, setNames] = useState<string[]>(() => (saved.names?.length ?? 0) >= 2 ? saved.names!.slice(0, LOCAL_MAX) : ['', '']);
  const [rules, setRules] = useState<DreidelSettings>(() => cleanSettings(saved.rules, defaultSettings()));
  const [busy, setBusy] = useState(false);
  const [hint, hintNode] = useHint();
  const fallback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const myName = account?.user.nick || t('dr.you');
  const local = kind === 'local';
  function newRoom(names_ = names): DreidelRoomState {
    const playerNames = () => names_.map((n, i) => n.trim() || t('dr.playerN', { n: i + 1 }));
    const next: DreidelRoomState = { phase: 'lobby', turn: 0, pot: 0, spinId: 0, players: [], ...rules };
    if (local) {
      const list = playerNames();
      // two players may not share a name: the board tells them apart by it
      list.forEach((n, i) => next.players.push({ pid: 'p' + i, name: list.indexOf(n) === i ? n : `${n} (${i + 1})`, coins: 0 }));
      writeJSON(LOCAL_KEY, { names: names_.map((n) => n.trim()), rules });
    } else {
      next.players.push({ pid: 'me', name: myName, coins: 0 });
      for (let i = 1; i <= bots; i++) next.players.push({ pid: 'bot' + i, name: bots === 1 ? t('dr.bot') : t('dr.botN', { n: i }), coins: 0 });
      writeJSON(LOCAL_KEY, { ...saved, rules });
    }
    startGame(next);
    return next;
  }
  const [room, setRoom] = useState<DreidelRoomState | null>(() => (home ? newRoom() : null));
  const play = () => { setBusy(false); setRoom(newRoom()); };
  /** «＋ Добавить игрока» during a game on one phone: a new game with one more player (at the very start — at once, later — after asking). */
  const addPlayer = () => {
    if (names.length >= LOCAL_MAX) { hint({ title: t('dr.h.fullT'), body: t('dr.localMax', { n: LOCAL_MAX }) }); return; }
    const more = [...names, ''];
    const go = () => { setNames(more); setBusy(false); setRoom(newRoom(more)); };
    if (!room || room.spinId === 0 || room.phase === 'final') go();
    else hint({ title: t('dr.addT'), body: t('dr.addP', { n: more.length }), action: { label: t('dr.addGo'), onClick: go } });
  };
  const spin = (pid: string) => {
    setRoom((r) => {
      if (!r) return r;
      const copy: DreidelRoomState = structuredClone(r);
      return spinTurn(copy, pid, random(), Date.now()) ? copy : r;
    });
    setBusy(true);
    clearTimeout(fallback.current);
    fallback.current = setTimeout(() => setBusy(false), 5000); // the animation did not report its end
  };
  const settled = () => { clearTimeout(fallback.current); setBusy(false); };
  useEffect(() => () => clearTimeout(fallback.current), []);
  const current = room?.phase === 'playing' ? room.players[room.turn] : undefined;
  // the computer spins by itself, a moment after the dreidel has stopped
  useEffect(() => {
    if (local || !current || current.pid === 'me' || busy) return;
    const timer = setTimeout(() => spin(current.pid), 900);
    return () => clearTimeout(timer);
  }, [current?.pid, room?.spinId, busy]);
  if (!room)
    return (
      <>
      <DreidelHead title={t(local ? 'dr.localH' : 'dr.soloH')} />
      {home && <OnlineBar />}
      <div className="dreidel-setup">
        <section className="dreidel-panel">
          {local ? (
            <>
              <h2>{t('dr.localNames')}</h2>
              <p className="dreidel-muted">{t('dr.localP')}</p>
              <ol className="dreidel-local-names">
                {names.map((n, i) => (
                  <li key={i}>
                    <input value={n} maxLength={20} autoComplete="off" aria-label={t('dr.playerN', { n: i + 1 })} placeholder={t('dr.playerN', { n: i + 1 })}
                      onChange={(e) => setNames((all) => all.map((x, k) => (k === i ? e.target.value : x)))} />
                    {names.length > 2 && (
                      <button type="button" className="dreidel-remove" aria-label={t('dr.removePlayer', { name: n.trim() || t('dr.playerN', { n: i + 1 }) })}
                        onClick={() => setNames((all) => all.filter((_, k) => k !== i))}>×</button>
                    )}
                  </li>
                ))}
              </ol>
              <button type="button" className="btn" onClick={() => {
                if (names.length >= LOCAL_MAX) hint({ title: t('dr.h.fullT'), body: t('dr.localMax', { n: LOCAL_MAX }) });
                else setNames((all) => [...all, '']);
              }}>{t('dr.addPlayer')}</button>
            </>
          ) : (
            <>
              <h2>{t('dr.botsQ')}</h2>
              <div className="dreidel-bots" role="radiogroup" aria-label={t('dr.botsQ')}>
                {[1, 2, 3].map((n) => (
                  <button key={n} role="radio" aria-checked={bots === n} className={'btn' + (bots === n ? ' on' : '')} onClick={() => setBots(n)}>{n}</button>
                ))}
              </div>
            </>
          )}
          <DreidelRules value={rules} onChange={setRules} />
          <button className="btn dreidel-primary" onClick={play}>{t('dr.soloStart')}</button>
        </section>
        {hintNode}
        {home ? <HomeLinks /> : <a className="dreidel-copy" href="#/dreidel">{t('dr.withFriends')}</a>}
      </div>
      <CoinNote text={t('dr.soloCoins')} />
      </>
    );
  // on one phone the board belongs to whoever's turn it is; against the computer — to you
  const meNow = local ? (current ?? room.players[0]) : room.players[0];
  const view: DreidelView = {
    code: '',
    phase: room.phase,
    players: room.players.map((p) => ({ name: p.name, coins: p.coins })),
    count: room.players.length,
    pot: room.pot,
    turnName: current?.name ?? null,
    round: room.round,
    rounds: roundsOf(room),
    start: startOf(room),
    pe: !!room.pe,
    ended: room.ended ?? null,
    last: room.last ? { id: room.last.id, name: room.last.name, face: room.last.face, delta: room.last.delta, at: room.last.at, ante: room.last.ante } : null,
    now: Date.now(),
    me: { name: meNow.name, coins: meNow.coins, canSpin: !!current && (local || current.pid === 'me') && !busy },
  };
  return (
    <>
    {/* the first screen: no title — the game and «Организовать игру онлайн» (владелец, 09.12.2026) */}
    {!home && <DreidelHead title={t(local ? 'dr.localH' : 'dr.soloH')} noSound />}
    {home && <OnlineBar />}
    <div className="dreidel-room dreidel-play">
      <GameBoard view={view} me offline={kind} onSpin={() => current && spin(current.pid)} onSettled={settled} />
      <div className="dreidel-host-actions">
        {room.phase === 'final' && <button className="btn dreidel-primary" onClick={play}>{t('dr.again')}</button>}
        {local && <button className="btn" onClick={addPlayer}>{t('dr.addPlayer')}</button>}
        <button className="btn" onClick={() => setRoom(null)}>{t('dr.newGame')}</button>
      </div>
      {home && <HomeLinks />}
      {hintNode}
    </div>
    <CoinNote text={t('dr.soloCoins')} />
    </>
  );
}
