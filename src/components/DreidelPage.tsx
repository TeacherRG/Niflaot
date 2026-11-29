import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { useAccount } from '../core/account';
import { refreshWallet } from '../core/coins';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { QrCode } from './QrCode';
import { Dreidel3D } from './Dreidel3D';
import { validCode } from '../core/quizGame';
import { DREIDEL_MAX_PLAYERS } from '../core/dreidelRules';
import { createDreidelRoom, dreidelAvailable, dreidelHostKey, dreidelPlayer, saveDreidelName, useDreidelRoom } from '../core/liveDreidel';
import type { DreidelView } from '../core/liveDreidel';
import './dreidelPage.css';

/**
 * «Дрейдл» — a live room (`#/dreidel`, `#/dreidel/host/<code>`, `#/dreidel/<code>`): the host creates it and invites by a WhatsApp
 * link or a QR code, the players join from their phones. The server draws the letters and keeps the pot (assistant/src/dreidel.ts,
 * rules — src/core/dreidelRules.ts). Texts — `dr.*`.
 */
export function DreidelPage({ code, host }: { code?: string; host?: boolean }) {
  const { t } = useI18n();
  useEffect(() => { document.title = t('dr.docTitle'); }, [t]);
  const valid = code && validCode(code.toUpperCase());
  return (
    <>
      <TopBar title={t('dr.title')} />
      <main className="dreidel-page">
        {!dreidelAvailable() ? (
          <section className="dreidel-panel"><h1>{t('dr.title')}</h1><p>{t('dr.off')}</p></section>
        ) : !code ? (
          <DreidelHome />
        ) : !valid ? (
          <p className="dreidel-muted">{t('dr.badCode')}</p>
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

function DreidelHome() {
  const { t } = useI18n();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const join = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const create = async () => {
    setBusy(true); setNote('');
    try { const room = await createDreidelRoom(); location.hash = '#/dreidel/host/' + room; }
    catch { setNote(t('dr.createFail')); }
    finally { setBusy(false); }
  };
  return (
    <>
      <header className="dreidel-hero"><span aria-hidden="true">🪙</span><h1>{t('dr.heroH')}</h1><p>{t('dr.heroP')}</p></header>
      <section className="dreidel-panel">
        <h2>{t('dr.startH')}</h2>
        <button className="btn dreidel-primary" disabled={busy} onClick={create}>{busy ? t('dr.creating') : t('dr.create')}</button>
        <div className="dreidel-or">{t('dr.or')}</div>
        <form className="dreidel-join" onSubmit={(e) => { e.preventDefault(); if (validCode(join)) location.hash = '#/dreidel/' + join; }}>
          <label>{t('dr.codeLabel')}<input value={code} onChange={(e) => setCode(e.target.value)} maxLength={5} autoCapitalize="characters" autoComplete="off" placeholder="ABC23" /></label>
          <button className="btn" disabled={!validCode(join)}>{t('dr.enter')}</button>
        </form>
        {note && <p className="dreidel-error" role="status">{note}</p>}
      </section>
      <section className="dreidel-rules">
        <h2>{t('dr.rulesH')}</h2>
        <ul>
          {(['dr.nun', 'dr.gimel', 'dr.hei', 'dr.shin'] as const).map((k) => <li key={k} dangerouslySetInnerHTML={{ __html: t(k) }} />)}
        </ul>
        <p>{t('dr.rulesP')}</p>
        <p className="dreidel-muted">{t('dr.lettersNote')}</p>
      </section>
    </>
  );
}

function Status({ status, error }: { status: string; error?: string }) {
  const { t } = useI18n();
  if (status === 'closed')
    return <p className="dreidel-error">{t(error === 'escrow' ? 'dr.closedEscrow' : error === 'ticket' ? 'dr.ticketFail' : 'dr.closed')}</p>;
  if (status !== 'open') return <p className="dreidel-muted">{t(status === 'lost' ? 'dr.lost' : 'dr.connecting')}</p>;
  if (!error) return null;
  if (error === 'full') return <p className="dreidel-error">{t('dr.full', { n: DREIDEL_MAX_PLAYERS })}</p>;
  const keys = { started: 'dr.started', balance: 'dr.balance', mode: 'dr.mode', escrow: 'dr.escrow', ticket: 'dr.ticketRetry' } as const;
  return <p className="dreidel-error">{t(keys[error as keyof typeof keys] ?? 'dr.needName')}</p>;
}

function Invite({ code }: { code: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const link = location.origin + location.pathname + '#/dreidel/' + code;
  const message = t('dr.inviteMsg', { link });
  return (
    <div className="dreidel-invite">
      <QrCode value={link} size={168} title={t('dr.qr')} />
      <div>
        <b>{t('dr.codeLabel')}</b>
        <strong className="dreidel-code">{code}</strong>
        <a className="btn dreidel-whatsapp" href={'https://wa.me/?text=' + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">{t('dr.inviteWa')}</a>
        <button className="dreidel-copy" onClick={() => { void navigator.clipboard?.writeText(link).then(() => setCopied(true)); }}>
          {copied ? t('dr.copied') : t('dr.copy')}
        </button>
      </div>
    </div>
  );
}

function DreidelHost({ code }: { code: string }) {
  const { t } = useI18n();
  const key = dreidelHostKey(code);
  const { view, status, error, send } = useDreidelRoom(code, 'role=host&key=' + encodeURIComponent(key ?? ''));
  if (!key) return <p className="dreidel-error">{t('dr.noKey')}</p>;
  if (!view) return <Status status={status} error={error} />;
  return (
    <div className="dreidel-room">
      <Status status={status} error={error} />
      <h1>{t('dr.roomH')}</h1>
      {view.phase === 'lobby' ? (
        <>
          <Invite code={code} />
          <h2>{t('dr.players', { n: view.count })}</h2>
          <PlayerList view={view} />
          <button className="btn dreidel-primary" disabled={view.count < 2} onClick={() => send({ t: 'start' })}>{t('dr.begin')}</button>
          <p className="dreidel-muted">{t('dr.min2')}</p>
        </>
      ) : (
        <>
          <GameBoard view={view} />
          <div className="dreidel-host-actions">
            {view.phase === 'playing' && <button className="btn" onClick={() => send({ t: 'end' })}>{t('dr.end')}</button>}
            <a href="#/dreidel" className="btn">{t('dr.newGame')}</a>
          </div>
        </>
      )}
    </div>
  );
}

function PlayerList({ view }: { view: DreidelView }) {
  return <ul className="dreidel-player-list">{view.players.map((p, i) => <li key={p.name + '-' + i}><span>{p.name}</span></li>)}</ul>;
}

function GameBoard({ view, me, onSpin }: { view: DreidelView; me?: boolean; onSpin?: () => void }) {
  const { t } = useI18n();
  const [spinning, setSpinning] = useState(false);
  const lastSeen = useRef<number | null>(null);
  useEffect(() => {
    const id = view.last?.id ?? 0;
    if (lastSeen.current === null) { lastSeen.current = id; return; }
    if (id !== lastSeen.current) { lastSeen.current = id; setSpinning(true); }
  }, [view.last?.id]);
  const last = view.last;
  const rich = view.players.filter((p) => p.coins > 0);
  const winner = view.phase === 'final' && rich.length === 1 ? rich[0].name : null;
  return (
    <section className="dreidel-game">
      <div className="dreidel-score">
        <span>{t('dr.pot')} <b>{view.pot}</b></span>
        {view.phase === 'playing' && <span>{t('dr.turn')} <b>{view.turnName ?? '—'}</b></span>}
      </div>
      <Dreidel3D face={last?.face} spinning={spinning} onSpinEnd={() => setSpinning(false)} />
      {last && !spinning && (
        <p className="dreidel-last">
          <b>{last.name}</b>: {t('dr.rolled')} <strong className="he">{last.face}</strong> · {last.delta > 0 ? '+' + last.delta : last.delta}
        </p>
      )}
      <PlayerCoins view={view} />
      {me && view.me?.canSpin && <button className="btn dreidel-primary dreidel-spin" disabled={spinning} onClick={onSpin}>{t('dr.spin')}</button>}
      {me && !view.me?.canSpin && view.phase === 'playing' && <p className="dreidel-muted">{t('dr.waitTurn', { name: view.turnName ?? '—' })}</p>}
      {view.phase === 'final' && <h2 className="dreidel-finished">{t('dr.finished')}{winner && <> · {t('dr.winner', { name: winner })}</>}</h2>}
    </section>
  );
}

function PlayerCoins({ view }: { view: DreidelView }) {
  return (
    <ul className="dreidel-coins">
      {view.players.map((p, i) => <li key={p.name + '-' + i} className={p.coins > 0 ? undefined : 'out'}><span>{p.name}</span><b>{p.coins} 🪙</b></li>)}
    </ul>
  );
}

function DreidelPlayer({ code }: { code: string }) {
  const { t } = useI18n();
  const stored = useMemo(() => dreidelPlayer(code), [code]);
  const { token, me: account } = useAccount();
  const [guestMode, setGuestMode] = useState(() => {
    try { return typeof window !== 'undefined' && localStorage.getItem(`niflaot:dreidel-guest:${code}`) === '1'; } catch { return false; }
  });
  const [name, setName] = useState(stored.name || account?.user.nick || '');
  const [joined, setJoined] = useState(false);
  useEffect(() => { if (!name.trim() && account?.user.nick) setName(account.user.nick); }, [account?.user.nick]);
  const withAccount = !!token && !!account?.user.active && !guestMode;
  const query = useCallback(async () => {
    if (withAccount) {
      const response = await fetch((import.meta.env?.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '') + '/account/dreidel-ticket', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ room: code }),
      });
      if (!response.ok) throw new Error(response.status === 503 ? 'escrow' : 'ticket');
      const data = await response.json() as { ticket: string; name: string };
      return 'role=player&ticket=' + encodeURIComponent(data.ticket);
    }
    return 'role=player&pid=' + stored.pid;
  }, [code, stored.pid, token, withAccount]);
  const { view, status, error, send } = useDreidelRoom(code, query);
  useEffect(() => { if (token && view && (view.phase === 'playing' || view.phase === 'final')) void refreshWallet(token); }, [token, view?.phase]);
  useEffect(() => { if (token && status === 'closed') void refreshWallet(token); }, [token, status]);
  useEffect(() => {
    if (status === 'open' && (joined || view?.me) && name.trim()) send({ t: 'hello', name });
  }, [status]);
  if (!view && error !== 'escrow' && error !== 'ticket') return <Status status={status} error={error} />;
  if (!view || !view.me)
    return (
      <div className="dreidel-room">
        <Status status={status} error={error} />
        <h1>{t('dr.joinH')}</h1>
        <form
          className="dreidel-join-card"
          onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; saveDreidelName(code, name.trim()); setJoined(true); send({ t: 'hello', name: name.trim() }); }}
        >
          <label>{t('dr.yourName')}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} autoComplete="nickname" placeholder={t('dr.namePh')} /></label>
          {token && account?.user.active && (
            <label className="dreidel-guest-choice">
              <input
                type="checkbox"
                checked={guestMode}
                onChange={(e) => { const next = e.target.checked; setGuestMode(next); try { localStorage.setItem(`niflaot:dreidel-guest:${code}`, next ? '1' : '0'); } catch {} }}
              />{' '}
              {t('dr.guest')}
            </label>
          )}
          <button className="btn dreidel-primary" disabled={!name.trim()}>{t('dr.join')}</button>
        </form>
        <p className="dreidel-muted">{t(withAccount ? 'dr.reserve' : 'dr.guestCoins')}</p>
      </div>
    );
  return (
    <div className="dreidel-room">
      <Status status={status} error={error} />
      <h1>{t('dr.title')} · {view.me.name}</h1>
      <GameBoard view={view} me onSpin={() => send({ t: 'spin' })} />
      <p className="dreidel-muted">{t('dr.myCoins', { n: view.me.coins })}</p>
    </div>
  );
}
