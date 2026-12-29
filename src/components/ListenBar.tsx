import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { uiLang } from '../i18n/uiLang';
import { fetchPart, forgetPart, partBlob, ListenError, loadNarration, silence } from '../core/listen';
import { ASSISTANT_URL } from '../core/assistant';
import type { Narration } from '../core/speech';
import type { MessageKey } from '../i18n/locales/ru';
import { lightWord, partTimes, wordAt, type PartTimes } from '../core/listenFollow';

const SPEEDS = [1, 1.25, 1.5, 0.85];

type Status = 'off' | 'loading' | 'playing' | 'paused' | 'error' | 'done';

/**
 * «Слушать урок» on a read page: the lesson read aloud by a male voice (Gemini TTS, src/core/listen.ts), part after
 * part; the next part is asked for together with the one to play (nothing is recorded ahead — the owner, 27.10.2026: the
 * first press records them, two at a time, so the next one is ready when this one ends). The first listener of a part waits while it is recorded (the note
 * says so); everyone after gets it at once. Hidden when the lesson has no recording (no assistant / dev build).
 * `load` — the parts made on the page (a passage of the Prophets / Writings: src/core/tanakhNarration.ts); a lesson's
 * are loaded from the site.
 */
export function ListenBar({
  slug,
  lang,
  title,
  load,
  passage,
  btn,
  follow,
  extra,
  auto,
  onClose,
  doneKey,
  onRead,
  onIdle,
  from,
}: {
  slug: string;
  lang: string;
  title: string;
  load?: () => Promise<Narration | null>;
  /** a passage of the day, not a lesson: the button's words */
  passage?: boolean;
  /** the button's words, when neither a lesson nor a passage (a text of «Святое чтение») */
  btn?: MessageKey;
  /** light the word that is heard (the parts say which elements they read — `seg`; src/core/listenFollow.ts) */
  follow?: boolean;
  /** buttons in the same line as «Слушать» (the passage of the day: language, info) — shown even without a recording */
  extra?: ReactNode;
  /** start at once, without «Слушать» (the page's own player opened by «🔊» — src/components/PageListen.tsx) */
  auto?: boolean;
  /** ✕ closes the whole player, not only the playing */
  onClose?: () => void;
  /** the words at the end (default — the lesson's) */
  doneKey?: MessageKey;
  /** the element read now (`data-read`) changed — called before its word is lit (a story turns its page: StoriesPage.tsx) */
  onRead?: (key: string) => void;
  /** the reading stopped or ended: nothing is read now */
  onIdle?: () => void;
  /** «Слушать» begins with this element (`data-read`) — the page of the story that is open; without it — with the first part */
  from?: string;
}) {
  const reading = useRef(onRead);
  reading.current = onRead;
  const idle = useRef(onIdle);
  idle.current = onIdle;
  const { t, ui } = useI18n();
  const [nar, setNar] = useState<Narration | null>(null);
  const [status, setStatus] = useState<Status>('off');
  const [at, setAt] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [slow, setSlow] = useState(false);
  const [fail, setFail] = useState<ListenError | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const urls = useRef(new Map<number, Promise<string>>());
  const run = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const loader = useRef(load);
  loader.current = load;
  // the words' starts of each part (found in its recording) and the part playing now — for the light
  const times = useRef(new Map<number, PartTimes | null>());
  const playing = useRef(0);

  useEffect(() => {
    let live = true;
    setNar(null);
    (ASSISTANT_URL ? (loader.current?.() ?? loadNarration(lang, slug)) : Promise.resolve(null))
      .catch(() => null)
      .then((n) => live && setNar(n?.parts.length ? n : null));
    return () => {
      live = false;
    };
  }, [lang, slug]);

  // leaving the page: stop and free the recordings
  useEffect(
    () => () => {
      abort.current?.abort();
      abort.current = null;
      run.current++;
      audio.current?.pause();
      setStatus('off');
      setAt(0);
      urls.current.forEach((p) => p.then(forgetPart, () => {}));
      urls.current.clear();
      times.current.clear();
      lightWord(null);
    },
    [lang, slug],
  );

  // the heard word, frame by frame, while playing; paused — it stays; stopped — gone
  useEffect(() => {
    if (!follow || !nar) return;
    if (status !== 'playing') {
      if (status !== 'paused' && status !== 'loading') {
        lightWord(null);
        idle.current?.();
      }
      return;
    }
    // woken at the next word's start, not every frame: a phone with Android has less to do while the sound plays — a busy page
    // makes its sound crackle (owner, 29.12.2026: «в чате щелчков нет, в приложении есть»)
    let timer = 0;
    let last = '';
    let key: string | undefined;
    const tick = () => {
      const i = playing.current;
      const tm = times.current.get(i);
      const a = audio.current;
      const now = a?.currentTime ?? 0;
      const w = tm && a ? wordAt(nar.parts[i], tm, now) : null;
      const id = w ? `${w.k}#${w.j}` : '';
      if (id !== last) {
        last = id;
        if (w && w.k !== key) reading.current?.((key = w.k));
        lightWord(w);
      }
      const next = tm?.starts.find((s) => s > now + 0.01);
      const rate = a?.playbackRate || 1;
      const wait = next === undefined ? 400 : ((next - now) / rate) * 1000;
      timer = window.setTimeout(tick, Math.max(40, Math.min(400, wait)));
    };
    tick();
    return () => clearTimeout(timer);
  }, [follow, nar, status]);

  // while the sound plays, the page's endless animations (beacons, the streak flame) stand still: on Android they keep the phone busy
  // and the sound crackles (src/styles.css, «html.listening»)
  useEffect(() => {
    if (status !== 'playing' && status !== 'loading') return;
    const html = document.documentElement;
    html.classList.add('listening');
    return () => html.classList.remove('listening');
  }, [status]);

  // the player opened by a tap: plays as soon as the parts are known
  const autoRef = useRef(auto);
  useEffect(() => {
    if (!nar || !autoRef.current) return;
    autoRef.current = false;
    startRef.current?.();
  }, [nar]);
  const startRef = useRef<(() => void) | null>(null);

  if (!nar) return extra ? <div className="listen no-speak">{extra}</div> : null;
  const parts = nar.parts;
  const btnKey: MessageKey = btn ?? (passage ? 'listen.btnPassage' : 'listen.btn');

  const get = (i: number) => {
    let p = urls.current.get(i);
    if (!p) {
      abort.current ??= new AbortController();
      p = fetchPart(nar.lang ?? lang, slug, parts[i].h, abort.current.signal);
      // a failed part is fetched again on the next try
      p.catch(() => urls.current.delete(i));
      urls.current.set(i, p);
    }
    return p;
  };

  /** `auto` — the part before has just ended (the element is not paused by the listener) */
  const play = async (i: number, auto = false, key?: string) => {
    const a = (audio.current ??= new Audio());
    const me = ++run.current;
    setAt(i);
    setStatus('loading');
    setSlow(false);
    const timer = setTimeout(() => run.current === me && setSlow(true), 2500);
    // the next two parts — at once, in parallel: a part is recorded in 10–30 s, at 1.5× it plays about as long (owner,
    // 07.12.2026: «сначала работает, потом не работает, потом работает» — one part ahead was not always ready)
    for (const k of [i + 1, i + 2]) if (k < parts.length) get(k).catch(() => {});
    const ready = get(i);
    // still being recorded, and sound was playing (or has just ended): keep the element playing silence meanwhile — a phone with the screen
    // off freezes a page that plays nothing, and then refuses to start the next part without a tap
    let gap = '';
    const quick = await Promise.race([ready.then(() => true, () => true), new Promise<false>((r) => setTimeout(() => r(false), 50))]);
    if (run.current !== me) return;
    if ((auto || !a.paused) && !quick) {
      gap = silence(2);
      a.loop = true;
      a.src = gap;
      a.play().catch(() => {});
    }
    try {
      const url = await ready;
      if (run.current !== me) return;
      playing.current = i;
      a.loop = false;
      if (follow && !times.current.has(i)) {
        times.current.set(i, null);
        partTimes(parts[i], partBlob(url)).then((tm) => times.current.set(i, tm));
      }
      // from the middle of a part: the word its element begins with, found in the recording
      let seek = 0;
      if (key) {
        const tm = await partTimes(parts[i], partBlob(url));
        if (run.current !== me) return;
        const seg = parts[i].seg ?? [];
        const k = seg.findIndex((s) => s.k === key);
        if (k > 0) seek = Math.max(0, (tm?.starts[seg.slice(0, k).reduce((n, s) => n + s.n, 0)] ?? 0) - 0.15);
      }
      a.src = url;
      if (seek) {
        a.currentTime = seek;
        a.addEventListener('loadedmetadata', () => run.current === me && a.currentTime < seek && (a.currentTime = seek), { once: true });
      }
      a.playbackRate = SPEEDS[speed];
      a.onended = () => {
        if (run.current !== me) return;
        if (i + 1 < parts.length) play(i + 1, true);
        else setStatus('done');
      };
      try {
        await a.play();
      } catch (e) {
        // the browser wants a tap (the page was in the background): ▶ goes on from here — not an error
        if (run.current === me && e instanceof DOMException && e.name === 'NotAllowedError') {
          setStatus('paused');
          return;
        }
        throw e;
      }
      if (run.current !== me) return;
      setStatus('playing');
      // the ones before are not needed any more
      for (const [k, p] of urls.current)
        if (k < i - 1) {
          urls.current.delete(k);
          p.then(forgetPart, () => {});
        }
      media(i);
    } catch (e) {
      if (run.current !== me) return;
      if (gap) {
        a.loop = false;
        a.pause();
      }
      setFail(e instanceof ListenError ? e : new ListenError('error'));
      setStatus('error');
    } finally {
      clearTimeout(timer);
      if (gap) URL.revokeObjectURL(gap);
    }
  };

  const media = (i: number) => {
    const ms = navigator.mediaSession;
    if (!ms) return;
    try {
      ms.metadata = new MediaMetadata({ title: parts[i].label, artist: title, album: t('app.title') });
      ms.setActionHandler('play', () => resume());
      ms.setActionHandler('pause', () => pause());
      ms.setActionHandler('previoustrack', () => play(Math.max(0, i - 1)));
      ms.setActionHandler('nexttrack', () => i + 1 < parts.length && play(i + 1));
    } catch {}
  };

  const start = () => {
    // in the tap itself: Safari lets the element play what arrives after the wait
    const a = (audio.current ??= new Audio());
    const s = silence();
    a.src = s;
    a.play().catch(() => {}).finally(() => URL.revokeObjectURL(s));
    const k = from && status === 'off' ? parts.findIndex((p) => p.seg?.some((s) => s.k === from)) : -1;
    if (k >= 0) play(k, false, from);
    else play(status === 'done' ? 0 : at);
  };
  startRef.current = start;
  const pause = () => {
    audio.current?.pause();
    setStatus('paused');
  };
  const resume = () => {
    audio.current?.play().then(() => setStatus('playing'), () => setStatus('error'));
  };
  const close = () => {
    run.current++;
    if (audio.current) audio.current.loop = false;
    audio.current?.pause();
    setStatus('off');
    lightWord(null);
    onClose?.();
  };
  const nextSpeed = () => {
    const k = (speed + 1) % SPEEDS.length;
    setSpeed(k);
    if (audio.current) audio.current.playbackRate = SPEEDS[k];
  };

  if (status === 'off')
    return (
      <div className="listen no-speak">
        <button type="button" className="btn listen-go" onClick={start}>
          🎧 {t(btnKey)}
        </button>
        {extra}
      </div>
    );

  return (
    <div className="listen on no-speak" role="region" aria-label={t(btnKey)}>
      <div className="listen-row">
        <button type="button" className="listen-ic" onClick={() => play(Math.max(0, at - 1))} disabled={at === 0} aria-label={t('listen.prev')}>
          ⏮
        </button>
        {status === 'playing' ? (
          <button type="button" className="listen-ic main" onClick={pause} aria-label={t('listen.pause')}>
            ⏸
          </button>
        ) : (
          <button
            type="button"
            className="listen-ic main"
            onClick={status === 'paused' ? resume : start}
            disabled={status === 'loading'}
            aria-label={t('listen.play')}
          >
            {status === 'loading' ? <span className="listen-spin" aria-hidden="true" /> : '▶'}
          </button>
        )}
        <button type="button" className="listen-ic" onClick={() => play(at + 1)} disabled={at + 1 >= parts.length} aria-label={t('listen.next')}>
          ⏭
        </button>
        <div className="listen-what">
          <b>{parts[at].label}</b>
          <span>{t('listen.part', { n: at + 1, total: parts.length })}</span>
        </div>
        <button type="button" className="listen-speed num" onClick={nextSpeed} aria-label={t('listen.speed')}>
          {SPEEDS[speed]}×
        </button>
        <button type="button" className="listen-ic" onClick={close} aria-label={t('listen.close')}>
          ✕
        </button>
      </div>
      <div className="listen-bar" aria-hidden="true">
        <i style={{ width: `${((at + (status === 'done' ? 1 : 0)) / parts.length) * 100}%` }} />
      </div>
      {status === 'loading' && slow && <p className="listen-msg">{t('listen.preparing')}</p>}
      {status === 'error' && (
        <p className="listen-msg bad">
          {fail?.kind === 'quota' && fail.at
            ? t('listen.quotaAt', { time: fail.at.toLocaleTimeString(uiLang(ui), { hour: '2-digit', minute: '2-digit' }) })
            : t(`listen.${fail?.kind ?? 'error'}`)}{' '}
          <button type="button" className="linklike" onClick={() => play(at)}>
            {t('listen.retry')}
          </button>
        </p>
      )}
      {status === 'done' && <p className="listen-msg">{t(doneKey ?? 'listen.done')}</p>}
    </div>
  );
}
