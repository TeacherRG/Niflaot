import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { AllGamesLink } from './GamesList';
import { useGameFocus } from '../core/gameFocus';
import { heNum } from '../core/rambam';
import { setOtherPage } from '../core/assistant';
import { feedback, flash, still } from '../core/fx';
import { useKeepAwake } from '../core/keepAwake';
import { useHebrewOnlyOk } from '../core/hebrewOnly';
import { maamarLang, maamarTr, type MaamarDay } from '../maamarim';
import { PROFESSIONS, cleanProfession, shuffled, type MashalCard, type ProId, type ProParable } from '../core/mashalRules';
import { askParable, clearRun, gameDay, gameMaamar, loadMashalAudio, loadMashalCard, mashalKey, readRun, readVoiceMode, saveProfession, saveRun, saveVoiceMode, useAiReady, useMashalDone, useProfession, type Profession } from '../core/mashal';
import { answerCues, dayLength, dayVoiced, findAudio, optionId, questOpen, startCue, stepCues, wrongCue, type AudioManifest, type Cue, type VoiceStep } from '../core/mashalAudio';
import { useVoiceQueue, type Clip, type VoiceQueue, type VoiceState } from '../core/voiceQueue';
import './mashalPage.css';

type T = ReturnType<typeof useI18n>['t'];
type Step = 1 | 2 | 3 | 4 | 5;
const STEPS: Step[] = [1, 2, 3, 4, 5];
/** the arrow of a button that leads on: tied to the last word, never alone on a second line */
const GO = '\u00a0→';

/** what a day is, in words: «Вступление», «Маамар Ребе Раяца, 5710», «Маамар Ребе, глава א» */
const dayKind = (d: MaamarDay, t: T) => (d.kind === 'rebbe' ? t('maamar.kind.rebbe', { n: d.letter ?? '' }) : t(d.kind === 'ryz' ? 'maamar.kind.ryz' : 'maamar.kind.intro'));
const nameOf = (p: Profession, t: T) => ('id' in p ? t(`pm.pro.${p.id}`) : p.own);
/** one profession — one key: a ready one by its id, the reader's own by its words */
const proKey = (p: Profession) => ('id' in p ? p.id : `own:${p.own}`);

/**
 * The profession: six ready ones as tiles and — while the server says it composes parables — any other one, in a word or two.
 * A tap on a tile is the choice itself: the game goes on with that profession. `seen` — the ones this chapter was already
 * looked at with today (a tick: a reader of several professions sees which sides are left).
 */
function ProPicker({ current, seen = [], onPick }: { current: Profession | null; seen?: string[]; onPick: (p: Profession) => void }) {
  const { t } = useI18n();
  const ai = useAiReady();
  const [own, setOwn] = useState(current && 'own' in current ? current.own : '');
  const [bad, setBad] = useState(false);
  const send = (e: FormEvent) => {
    e.preventDefault();
    const x = cleanProfession(own);
    if (!x) return setBad(true);
    onPick({ own: x });
  };
  return (
    <div className="msh-pick">
      <div className="msh-tiles">
        {PROFESSIONS.map((id) => (
          <button key={id} type="button" className="msh-tile" aria-pressed={!!current && 'id' in current && current.id === id} onClick={() => onPick({ id })}>
            {t(`pm.pro.${id}`)}
            {seen.includes(id) && (
              <span className="msh-seen" title={t('pm.pro.seen')}>
                <span aria-hidden="true">✓</span>
                <span className="sr-only"> — {t('pm.pro.seen')}</span>
              </span>
            )}
          </button>
        ))}
      </div>
      {ai && (
        <details className="msh-other" open={!!current && 'own' in current}>
          <summary>
            {t('pm.pro.other')} <span aria-hidden="true">▾</span>
          </summary>
          <form className="msh-own" onSubmit={send} noValidate>
            <input
              type="text"
              value={own}
              onChange={(e) => (setOwn(e.target.value), setBad(false))}
              placeholder={t('pm.pro.otherPh')}
              maxLength={40}
              autoComplete="off"
              enterKeyHint="go"
              aria-label={t('pm.pro.other')}
              aria-invalid={bad}
            />
            <button type="submit" className="btn ghost">
              {t('pm.pro.otherGo')}
            </button>
          </form>
          {bad && (
            <p className="msh-err" role="alert">
              {t('pm.pro.otherBad')}
            </p>
          )}
          <p className="msh-note">{t('pm.pro.otherNote')}</p>
        </details>
      )}
    </div>
  );
}

const SOUNDING = new Set(['loading', 'playing', 'gap']);
/** the voice is on this place of the screen right now */
const sounding = (v: VoiceState, key: string) => v.key === key && SOUNDING.has(v.status);

/**
 * «Прослушать» — a small button by a piece of text: the voice reads this piece alone (the owner's score: several short
 * buttons rather than one long track). While it sounds, the same button is the pause.
 */
function Say({ what, clips, voice, vq, tag }: { what: string; clips: Clip[]; voice: VoiceState; vq: VoiceQueue; tag: string }) {
  const { t } = useI18n();
  if (!clips.length) return null;
  const mine = voice.tag === tag;
  const on = mine && SOUNDING.has(voice.status);
  return (
    <button
      type="button"
      className={`msh-say${on ? ' on' : ''}`}
      aria-label={`${t(on ? 'pm.voice.pause' : 'pm.voice.hear')}: ${what}`}
      title={t(on ? 'pm.voice.pause' : 'pm.voice.hear')}
      onClick={() => (on ? vq.pause() : mine && voice.status === 'paused' ? vq.resume() : vq.play(clips, tag))}
    >
      <span aria-hidden="true">{on ? '❚❚' : '▶'}</span>
    </button>
  );
}

/**
 * `#/mashal[/<маамар>[/<день>]]` — «Профессиональная притча»: игра к главе дня маамара (src/core/mashalRules.ts, mashal.ts).
 * Сначала — «Начало»: что это за игра, пять шагов одной строкой, профессия. Дальше один шаг на экране: притча самой главы
 * (слова главы, перевод, пересказ — подписаны порознь) → та же мысль историей из работы читателя → «соедините пары»
 * (все мысли главы на экране; к каждой, сверху вниз, — её образ из притчи самой главы: верный встаёт на своё место) →
 * вопрос со словами главы → мысль дня и шаг на сегодня. На каждом шаге — «назад», «Шаг N из 5» и профессия со «сменить»:
 * новая профессия не сбрасывает пройденное — открывается только её история (шаг 2), пары, вопрос и вывод второй раз не проходят.
 * Всё, что сказано о Торе, — из карточки дня (public/maamarim/<маамар>/mashal/<NN>.json). Истории шести профессий — тексты
 * владельца (24.12.2026): образов для пар в них нет, поэтому пары соединяют на притче самой главы — одинаково для всех
 * профессий. Без дня — день общего плана (до начала — первый).
 * Игра идёт на переводе, поэтому уровень иврита её не закрывает; ссылки на саму главу видит тот, кому глава открыта.
 * Где остановились — `niflaot:mashal-run` (на первом экране — «Продолжить»).
 * **Аудиоквест** (владелец, 24.12.2026: «только голосовой аудиоквест по выбору пользователя в начале»): на первом экране —
 * «Читать | Слушать». В режиме «Слушать» шаг, открытый нажатием, читает голос — готовые записи (src/core/mashalAudio.ts):
 * вступление дня, слова главы, перевод, притча, история профессии, вопрос с вариантами, объяснение, мысль дня и шаг на
 * сегодня; у каждого куска — своя «Прослушать». Музыки и звуков игры в этом режиме нет — только голос; после вариантов
 * ответа и в «парах» он молчит. Запись сделана по тексту на экране: текст изменили — место молчит, пока не запишут заново.
 */
export function MashalPage({ id, day: asked }: { id?: string; day?: number }) {
  const { t, locale, ui } = useI18n();
  const lang = maamarLang(locale);
  const m = gameMaamar(id);
  const days = m.mashal ?? [];
  const total = m.days.length;
  const day = gameDay(m, asked);
  const meta = m.days[day - 1];
  const next = days.find((d) => d > day);
  // the chapter's text is open to one who reads Hebrew — and to everyone once the maamar is translated into his language
  const heOk = useHebrewOnlyOk();
  const canRead = heOk || !!maamarTr(m, locale);
  const profession = useProfession();
  const [done, mark] = useMashalDone();
  const [card, setCard] = useState<MashalCard | null | undefined>(undefined);
  // the game left unfinished on this device: the first screen offers to go on with it
  const [saved, setSaved] = useState(() => readRun(m.id, day));
  const [started, setStarted] = useState(false);
  /** the game was begun on this visit: back on the first screen, «Продолжить» goes on from where the reader is */
  const [began, setBegan] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [far, setFar] = useState<Step>(1);
  const [picking, setPicking] = useState(false);
  /** pairs already joined: the thoughts of the chapter with the images of its own parable — the same for every profession */
  const [joined, setJoined] = useState(0);
  /** the cards tried in vain for the idea in hand */
  const [tried, setTried] = useState<number[]>([]);
  const [hit, setHit] = useState(false);
  /** the question: the answers already set aside, and whether the right one is found */
  const [q, setQ] = useState<{ no: number[]; ok: boolean }>({ no: [], ok: false });
  const [seen, setSeen] = useState<string[]>(() => saved?.seen ?? []);
  const [ai, setAi] = useState<{ key: string; state: 'wait' | 'not' | 'busy' | 'off' | 'fail' } | { key: string; state: 'ok'; parable: ProParable } | null>(null);
  /** the audio quest: the list of ready recordings, the reader's choice «Читать / Слушать» and the voice itself */
  const [audio, setAudio] = useState<AudioManifest | null>(null);
  const [listen, setListen] = useState(readVoiceMode);
  const [voice, vq] = useVoiceQueue();
  const box = useRef<HTMLElement>(null);
  const moved = useRef(false);
  /** where the card just chosen stood: it flies from there to its place by the idea */
  const flew = useRef<DOMRect | null>(null);
  const inGame = started && !picking;
  useGameFocus(inGame && step < 5);

  useEffect(() => {
    let live = true;
    setCard(undefined);
    (days.includes(day) ? loadMashalCard(m.id, day) : Promise.resolve(null)).then((x) => live && setCard(x));
    return () => {
      live = false;
    };
  }, [m.id, day]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let live = true;
    void loadMashalAudio(m.id).then((x) => live && setAudio(x));
    return () => {
      live = false;
    };
  }, [m.id]);

  // a profession of the reader's own: the server composes its parable from the day's card (while the first step is being read)
  const own = profession && 'own' in profession ? profession.own : null;
  const pairs = card?.pairs.length ?? 0;
  useEffect(() => {
    if (!own || !card || !pairs) return;
    let live = true;
    setAi({ key: own, state: 'wait' });
    askParable(m.id, day, own, card).then((r) => live && setAi(r.ok ? { key: own, state: 'ok', parable: r.parable } : { key: own, state: r.why }));
    return () => {
      live = false;
    };
  }, [own, card, pairs, m.id, day]);
  const aiState = own ? (ai?.key === own ? ai.state : 'wait') : null;
  const parable: ProParable | null = !card || !profession ? null : 'id' in profession ? (card.pro[profession.id] ?? null) : ai?.key === own && ai.state === 'ok' ? ai.parable : null;
  const mine = profession ? proKey(profession) : '';
  const matched = Math.min(pairs, joined);
  // the recordings are Russian, and so are the game's own lines they read: the audio quest is offered on the Russian site —
  // and only once the whole of it is recorded (the owner, 25.12.2026: «Сделай кнопку слушать, когда всё будет готово»):
  // until then the page says nothing of it
  const hasVoice = ui === 'ru' && questOpen(audio);
  const canVoice = hasVoice && !!card && dayVoiced(audio, card, day);
  const voiceOn = listen && canVoice;
  const readyPro = profession && 'id' in profession ? profession.id : null;
  useKeepAwake(voiceOn && SOUNDING.has(voice.status));

  useEffect(() => {
    document.title = `${t('pm.title')} · ${m.title[lang]}, ${t('maamar.dayShort', { n: day })} · ${t('app.title')}`;
  }, [m, day, lang, t]);
  useEffect(() => {
    if (!card) return;
    setOtherPage({
      kind: 'hemshech',
      context: () =>
        `Page: the game «Профессиональная притча» (a parable from the reader's profession) for day ${day} of the maamar «${m.title.en}» — ${meta.title.en}. ` +
        `Everything said about the Torah here comes from the day's card, written from the chapter's own text; the professional parable only finds images for it.\n` +
        `The idea of the day: ${card.idea}\nThe chapter's own parable: ${card.mashal.tr} — ${card.mashal.text}\n` +
        card.pairs.map((p) => `· ${p.m} ↔ ${p.n}`).join('\n') +
        (parable ? `\nThe same thought as a story from the reader's work (${profession ? nameOf(profession, t) : ''}; the project's text, not the maamar's): ${parable.text}` : '') +
        (q.ok ? `\nWhere the parable ends: ${card.break.right} ${card.break.why}` : '\nThe question «where does the parable end?» is not answered yet — do not give its answer.') +
        `\nThe project's conclusion: ${card.life}`,
    });
    return () => setOtherPage(null);
  }, [card, parable, q.ok]); // eslint-disable-line react-hooks/exhaustive-deps

  // the parable of a profession was opened: the profession is «looked at» today
  useEffect(() => {
    if (inGame && step >= 2 && parable && mine) setSeen((s) => (s.includes(mine) ? s : [...s, mine]));
  }, [inGame, step, parable, mine]);

  // where the reader is — remembered on the device, to go on after leaving
  useEffect(() => {
    if (started) saveRun({ k: mashalKey(m.id, day), step, far, ok: q.ok, no: q.no, j: joined, seen });
  }, [started, step, far, q, joined, seen, m.id, day]);

  // the right answer to the question: the words of the chapter it stands on come into view
  useEffect(() => {
    if (!q.ok || !moved.current) return;
    const el = box.current?.querySelector<HTMLElement>('.msh-why');
    if (!el) return;
    const b = el.getBoundingClientRect();
    if (b.top < 70 || b.bottom > innerHeight - 140) el.scrollIntoView({ block: b.height > innerHeight - 220 ? 'start' : 'center' });
  }, [q.ok]);

  // a new step: its heading comes to the top of the screen and takes the focus (not on opening the page)
  useEffect(() => {
    if (!moved.current) return;
    const el = box.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > 110) el.scrollIntoView({ block: 'start' });
    el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [step, picking, started]);

  // «Соедините пары»: the card chosen flies to its place by the idea; the last pair — and all of them answer together
  useLayoutEffect(() => {
    const from = flew.current;
    flew.current = null;
    const el = box.current;
    if (!el || !from || still()) return;
    const slot = el.querySelector<HTMLElement>(`[data-slot="${matched - 1}"]`);
    if (slot) {
      const to = slot.getBoundingClientRect();
      try {
        slot.animate(
          [
            { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, boxShadow: '0 8px 22px rgba(20,26,51,.22)' },
            { transform: 'none', boxShadow: '0 0 0 rgba(20,26,51,0)' },
          ],
          { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
      } catch {}
    }
    if (matched === pairs) flash(el.querySelectorAll('.msh-slot.got'), 'pop');
  }, [matched, pairs]);
  // …and the idea in hand with its cards stays on the screen (a phone: the list grows by a line or two with every pair)
  useEffect(() => {
    if (!moved.current || step !== 3 || !inGame) return;
    const el = box.current;
    const now = el?.querySelector<HTMLElement>('.msh-board li.now');
    const last = el?.querySelector<HTMLElement>('.msh-cards');
    if (!now || !last) return;
    const low = innerHeight - (document.documentElement.classList.contains('tabbed') ? 76 : 14);
    const over = last.getBoundingClientRect().bottom - low;
    // on coming to the step its heading and the instruction stay on the screen; after a pair — the idea in hand does
    const keep = (hit ? now : el?.querySelector<HTMLElement>('h2')) ?? now;
    const room = keep.getBoundingClientRect().top - 70;
    if (over > 0 && room > 0) scrollBy({ top: Math.min(over, room), behavior: still() ? 'auto' : 'smooth' });
  }, [matched, step, inGame]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (s: Step) => {
    moved.current = true;
    if (voiceOn) vq.unlock();
    setStep(s);
    setFar((x) => (s > x ? s : x));
    setHit(false);
    setTried([]);
    if (s === 5) mark(m.id, day);
  };
  /** the step «Продолжить» leads to: where the reader is on this visit, else where the game was left; 0 — a fresh game */
  const cont = began ? step : saved && (saved.far > 1 || saved.step > 1) ? saved.step : 0;
  const begin = (fresh = false) => {
    if (!profession) return;
    moved.current = true;
    if (voiceOn) vq.unlock();
    if (fresh || !cont) {
      clearRun();
      setSaved(null);
      setStep(1);
      setFar(1);
      setQ({ no: [], ok: false });
      setJoined(0);
      setSeen([]);
      setTried([]);
      setHit(false);
    } else if (!began && saved) {
      setStep(saved.step as Step);
      setFar(saved.far as Step);
      setQ({ no: saved.no, ok: saved.ok });
      setJoined(saved.j);
      setSeen(saved.seen);
    }
    setBegan(true);
    setStarted(true);
  };
  /** a profession is chosen: on the first screen it is only marked; in the game the reader comes back to its story (step 2) */
  const pick = (p: Profession) => {
    const same = !!profession && proKey(profession) === proKey(p);
    if (!same) {
      saveProfession(p);
      setTried([]);
      setHit(false);
    }
    if (!started) return;
    moved.current = true;
    if (voiceOn) vq.unlock();
    setPicking(false);
    if (!same && step > 2) setStep(2);
  };
  const change = () => {
    moved.current = true;
    setPicking(true);
  };
  const back = () => {
    moved.current = true;
    if (voiceOn) vq.unlock();
    if (step === 1) setStarted(false);
    else go((step - 1) as Step);
  };
  const join = (k: number, el: HTMLElement) => {
    if (k === matched) {
      flew.current = el.getBoundingClientRect();
      moved.current = true;
      // the audio quest is the voice alone: no sounds of the game; the last pair — and the voice says so
      if (!voiceOn) feedback(matched + 1 === pairs ? 'pair' : 'right', matched + 1, null);
      else if (matched + 1 === pairs) say(cuesOf(3, { joined: true }), 'step3');
      setTried([]);
      setHit(true);
      setJoined(matched + 1);
    } else {
      if (voiceOn) flash(el, 'wrong');
      else feedback('wrong', 0, el);
      setHit(false);
      setTried((x) => (x.includes(k) ? x : [...x, k]));
    }
  };

  const order = useMemo(() => shuffled(Array.from({ length: pairs }, (_, k) => k), `${m.id}:${day}:${card?.pairs.map((p) => p.m).join('|') ?? ''}`), [pairs, m.id, day, card]);
  /** after the story of a profession: the pairs, and when they are joined already (another profession is being looked at) — on to where the reader was */
  const after: Step = matched < pairs ? 3 : q.ok ? 5 : 4;
  const options = useMemo(
    () => (card ? shuffled([{ text: card.break.right, ok: true }, ...card.break.wrong.map((text) => ({ text, ok: false }))], `${m.id}:${day}:${card.break.right}`) : []),
    [card, m.id, day],
  );
  // ——— the audio quest: what the voice reads on a step, in the order of the screen ———
  /** the lines of the game by their keys — for the audio module, which knows them as plain strings */
  const tx = (key: string) => t(key as Parameters<T>[0]);
  const clipsOf = (cues: Cue[]): Clip[] =>
    cues.flatMap((c) => {
      const a = findAudio(audio, c.day, c.id, c.text);
      return a ? [{ key: c.id, src: a.src, gap: c.gap, d: a.d }] : [];
    });
  const cuesOf = (s: VoiceStep, over: { joined?: boolean } = {}): Cue[] =>
    card
      ? stepCues(s, card, day, {
          t: tx,
          verse: meta.kind === 'intro',
          pro: readyPro,
          joined: over.joined ?? matched === pairs,
          options: options.map((o) => o.text),
          ok: q.ok,
          missed: q.no.length > 0,
        })
      : [];
  const say = (cues: Cue[], tag: string) => vq.play(clipsOf(cues), tag);
  /** one piece of the step — its «Прослушать» */
  const piece = (s: VoiceStep, ...ids: string[]) => clipsOf(cuesOf(s).filter((c) => ids.includes(c.id)));
  // a step opened by the reader's tap is read aloud from its beginning; a page just opened keeps silent (▶ starts it)
  useEffect(() => {
    if (!voiceOn || !inGame) return vq.stop();
    if (moved.current) say(cuesOf(step), `step${step}`);
  }, [voiceOn, inGame, step, step === 2 ? mine : '']); // eslint-disable-line react-hooks/exhaustive-deps
  /** «Читать | Слушать» on the first screen; choosing «Слушать» lets the voice say what the game is */
  const choose = (on: boolean) => {
    saveVoiceMode(on);
    setListen(on);
    if (on && canVoice) {
      vq.unlock();
      say([startCue(tx)], 'start');
    } else vq.stop();
  };
  /** the player of the step: ▶ reads it from the beginning, ❚❚ pauses, ▶ again goes on */
  const playStep = () => {
    if (SOUNDING.has(voice.status)) return vq.pause();
    if (voice.status === 'paused' || voice.status === 'error') return vq.resume();
    vq.unlock();
    say(cuesOf(step), `step${step}`);
  };
  const againStep = () => {
    vq.unlock();
    say(cuesOf(step), `step${step}`);
  };
  /** the class of a piece of text the voice is reading right now */
  const on = (...keys: string[]) => (voiceOn && keys.some((k) => sounding(voice, k)) ? ' msh-on' : '');
  /** what sounds now, in the words of the screen */
  const nowName = (): string => {
    const k = voice.key;
    if (k === 'intro') return t('pm.voice.b.intro');
    if (k === 'he') return t(meta.kind === 'intro' ? 'pm.s1.verse' : 'pm.s1.he');
    if (k === 'bhe') return t('pm.break.src');
    if (k === 'tr' || k === 'btr') return t('pm.s1.tr');
    if (k === 'parable') return t('pm.s1.what');
    if (k.startsWith('pro:')) return t(`pm.eyes.${k.slice(4) as ProId}`);
    if (k.startsWith('opt:')) return t('pm.voice.b.opt', { n: options.findIndex((o) => optionId(o.text) === k) + 1, m: options.length });
    if (k === 'why' || k === 'right' || k === 'right2') return t('pm.voice.b.why');
    if (k === 'idea') return t('pm.life.idea');
    if (k === 'life') return t('pm.life.step');
    if (k === 'q:limit' || k === 'q:said') return t('pm.voice.b.q');
    return stepName(step);
  };
  const minutes = card && canVoice ? Math.max(1, Math.round(dayLength(audio, card, day, { t: tx, verse: meta.kind === 'intro', pro: readyPro }) / 60)) : 0;
  const chapter = (part?: number) => `#/maamar/${m.id}/${day}${part ? `/${part}` : ''}`;
  /** лист этого дня для печати (MashalPrint.tsx): профессия игры будет на нём выбрана */
  const paper = `#/mashal/print/${m.id}/${day}`;
  /** where the words stand — «Маамар Ребе, глава ב · часть ה»; for a reader the chapter is open to — a link to that part */
  const where = (n: number) => {
    const text = (
      <>
        {dayKind(meta, t)} · {t('maamar.part')}{' '}
        <bdi className="he" lang="he">
          {heNum(n)}
        </bdi>
      </>
    );
    return canRead ? (
      <a className="msh-where" href={chapter(n)} title={t('pm.openChapter')}>
        {text} <span aria-hidden="true">→</span>
      </a>
    ) : (
      <span className="msh-where">{text}</span>
    );
  };
  const isDone = (n: number) => (done[mashalKey(m.id, n)] ?? 0) > 0;
  const stepName = (s: Step) => (s === 4 && card?.break.kind === 'said' ? t('pm.break.h.said') : t(`pm.step.${s}`));
  const ready = PROFESSIONS.filter((id) => seen.includes(id)).length;

  return (
    <>
      <TopBar title={t('pm.title')} />
      <div className="wrap msh">
        <header className="msh-head">
          <nav className="msh-nav no-print">
            <AllGamesLink />
            {canRead && (
              <a className="msh-back" href={chapter()}>
                {t('pm.back', { title: m.title[lang], n: day })}
              </a>
            )}
          </nav>
          <p className="msh-kicker">{t('pm.kicker')}</p>
          <h1>{t('pm.title')}</h1>
          {!started && <p className="msh-slogan">{t('pm.slogan')}</p>}
          <p className="msh-sub">
            {t('pm.dayOf', { n: day, m: total })} · <b>{dayKind(meta, t)}.</b> {meta.title[lang]}
            {isDone(day) && !(inGame && step === 5) && <span className="msh-chip">✓ {t('pm.done')}</span>}
          </p>
          {locale !== 'ru' && <p className="msh-note">{t('pm.ruOnly')}</p>}
        </header>

        {card === undefined ? (
          <p className="msh-note" role="status">
            {t('pm.loading')}
          </p>
        ) : card === null ? (
          <section className="msh-card">
            <p className="msh-text">{t('pm.none')}</p>
            <div className="msh-act">
              {days.length > 0 && (
                <a className="btn" href={`#/mashal/${m.id}/${[...days].reverse().find((d) => d < day) ?? days[0]}`}>
                  {t('pm.noneGo', { n: [...days].reverse().find((d) => d < day) ?? days[0] })}
                </a>
              )}
              {canRead && (
                <a className="btn ghost" href={chapter()}>
                  {t('pm.read')}
                </a>
              )}
            </div>
          </section>
        ) : !started ? (
          <section className="msh-card msh-intro" ref={box} aria-labelledby="msh-h">
            <h2 id="msh-h" tabIndex={-1} className="sr-only">
              {t('pm.intro.h')}
            </h2>
            <p className="msh-text">{t('pm.intro.p')}</p>
            <ol className="msh-chain" aria-label={t('pm.steps')}>
              {STEPS.map((s) => (
                <li key={s}>
                  <i aria-hidden="true">{s}</i>
                  {t(`pm.chain.${s}`)}
                </li>
              ))}
            </ol>
            {/* «Читать | Слушать» — only where the voice can lead the whole day */}
            {canVoice ? (
              <div className="msh-mode">
                <h3 className="msh-h3" id="msh-mode">
                  {t('pm.voice.h')}
                </h3>
                <div className="seg gk-seg" role="group" aria-labelledby="msh-mode">
                  <button type="button" className={listen ? '' : 'on'} aria-pressed={!listen} onClick={() => choose(false)}>
                    {t('pm.voice.read')}
                  </button>
                  <button type="button" className={listen ? 'on' : ''} aria-pressed={listen} onClick={() => choose(true)}>
                    {t('pm.voice.listen')}
                  </button>
                </div>
                <p className="msh-note" role="status">
                  {listen ? t('pm.voice.p', { n: minutes }) : t('pm.voice.readP')}
                </p>
                {voiceOn && (
                  <p className="msh-about">
                    <Say what={t('pm.voice.about')} clips={clipsOf([startCue(tx)])} voice={voice} vq={vq} tag="start" />
                    <span>{t('pm.voice.about')}</span>
                  </p>
                )}
              </div>
            ) : (
              // the text of this day was changed after its recording: who chose «Слушать» is told why the day is silent
              hasVoice &&
              !!card &&
              listen && (
                <p className="msh-note" role="status">
                  {t('pm.voice.notYet')}
                </p>
              )
            )}
            <h3 className="msh-h3" id="msh-pro">
              {t('pm.pro.h')}
            </h3>
            <ProPicker current={profession} seen={seen} onPick={pick} />
            <p className="msh-note">{t('pm.pro.many')}</p>
            {/* «Начать сначала» — когда игра уже начата; лист для печати — всегда: с выбранной профессией он откроется сразу с ней */}
            <div className="msh-alt">
              {cont > 0 && profession && (
                <button type="button" className="msh-link" onClick={() => begin(true)}>
                  {t('pm.intro.restart')}
                </button>
              )}
              <a className="msh-more-link" href={paper}>
                {t('pm.print.go')}
              </a>
            </div>
            {/* the button comes when a profession is chosen: until then the tiles are the only thing to do */}
            {profession && (
              <div className="msh-act">
                <button type="button" className="btn" onClick={() => begin()}>
                  {cont ? t('pm.intro.resume', { n: cont, m: STEPS.length }) : t(voiceOn ? 'pm.voice.go' : 'pm.intro.go')}
                  {GO}
                </button>
              </div>
            )}
          </section>
        ) : picking ? (
          <section className="msh-card" ref={box} aria-labelledby="msh-h">
            <h2 id="msh-h" tabIndex={-1}>
              {t('pm.pro.h')}
            </h2>
            <p className="msh-lead">{t('pm.pro.pickLead')}</p>
            <ProPicker current={profession} seen={seen} onPick={pick} />
            <div className="msh-alt">
              <button type="button" className="msh-link" onClick={() => setPicking(false)}>
                ← {t('pm.pro.backToGame')}
              </button>
            </div>
          </section>
        ) : (
          <>
            <section className={`msh-card msh-s${step}`} ref={box} aria-labelledby="msh-h">
              <div className="msh-top">
                <button type="button" className="msh-prev" onClick={back} aria-label={t('pm.prev')} title={t('pm.prev')}>
                  <span aria-hidden="true">‹</span>
                </button>
                <ol className="msh-steps" aria-label={t('pm.steps')}>
                  {STEPS.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        className={`msh-dot${s === step ? ' on' : s <= far ? ' was' : ''}`}
                        disabled={s > far}
                        aria-current={s === step ? 'step' : undefined}
                        aria-label={`${s}. ${stepName(s)}`}
                        title={stepName(s)}
                        onClick={() => go(s)}
                      >
                        <i aria-hidden="true">{s < step || (s <= far && s !== step) ? '✓' : s}</i>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
              <p className="msh-bar">
                <span className="msh-stepn">{t('pm.stepOf', { n: step, m: STEPS.length })}</span>
                {profession && (
                  <button type="button" className="msh-prochip" onClick={change} aria-label={`${t('pm.pro.label')}: ${nameOf(profession, t)}. ${t('pm.pro.swap')}`}>
                    <span className="msh-lbl">{t('pm.pro.label')}:</span> <b>{nameOf(profession, t)}</b> <u>{t('pm.pro.swap')}</u>
                  </button>
                )}
              </p>
              {voiceOn && (
                <div className={`msh-voice${SOUNDING.has(voice.status) ? ' on' : ''}`} role="group" aria-label={t('pm.voice.bar')}>
                  <button type="button" className="msh-vplay" onClick={playStep} aria-label={t(SOUNDING.has(voice.status) ? 'pm.voice.pause' : 'pm.voice.play')}>
                    <span aria-hidden="true">{SOUNDING.has(voice.status) ? '❚❚' : '▶'}</span>
                  </button>
                  <p className="msh-vnow" role="status">
                    {voice.status === 'error' ? (
                      t('pm.voice.error')
                    ) : voice.status === 'loading' ? (
                      t('pm.voice.loading')
                    ) : voice.status === 'playing' || voice.status === 'gap' || voice.status === 'paused' ? (
                      <>
                        <small>{t(voice.status === 'paused' ? 'pm.voice.paused' : 'pm.voice.now')}</small> <b>{nowName()}</b>
                      </>
                    ) : voice.status === 'ended' ? (
                      t((step === 3 && matched < pairs) || (step === 4 && !q.ok) ? 'pm.voice.silent' : 'pm.voice.ended')
                    ) : (
                      t('pm.voice.idle')
                    )}
                  </p>
                  {voice.status !== 'idle' && voice.status !== 'ended' && (
                    <button type="button" className="msh-vagain" onClick={againStep} aria-label={t('pm.voice.again')} title={t('pm.voice.again')}>
                      <span aria-hidden="true">↻</span>
                    </button>
                  )}
                </div>
              )}
              {step === 1 ? (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {t('pm.step.1')}
                  </h2>
                  {voiceOn && card.intro && (
                    <p className={`msh-introline${on('intro')}`} lang="ru" dir="ltr">
                      {card.intro}
                    </p>
                  )}
                  <p className={`msh-lead${on('s1', 's1v')}`}>{t('pm.s1.lead')}</p>
                  <figure className="msh-quote">
                    <small className="msh-cap gold">
                      {t(meta.kind === 'intro' ? 'pm.s1.verse' : 'pm.s1.he')}
                      {voiceOn && <Say what={t(meta.kind === 'intro' ? 'pm.s1.verse' : 'pm.s1.he')} clips={piece(1, 'he')} voice={voice} vq={vq} tag="he" />}
                    </small>
                    <blockquote className={`he${on('he')}`} lang="he" dir="rtl">
                      {card.mashal.he}
                    </blockquote>
                    <figcaption>
                      <small className="msh-cap gold">
                        {t('pm.s1.tr')}
                        {voiceOn && <Say what={t('pm.s1.tr')} clips={piece(1, 'tr')} voice={voice} vq={vq} tag="tr" />}
                      </small>
                      <span className={`msh-tr${on('tr')}`} lang="ru" dir="ltr">
                        {card.mashal.tr}
                      </span>
                      {where(card.mashal.part)}
                    </figcaption>
                  </figure>
                  <div className="msh-part">
                    <small className="msh-cap">
                      {t('pm.s1.what')}
                      {voiceOn && <Say what={t('pm.s1.what')} clips={piece(1, 'parable')} voice={voice} vq={vq} tag="parable" />}
                    </small>
                    <p className={`msh-text${on('parable')}`} lang="ru" dir="ltr">
                      {card.mashal.text}
                    </p>
                  </div>
                  <div className="msh-act">
                    <button type="button" className="btn" onClick={() => go(2)}>
                      {t('pm.go.yours')}{GO}
                    </button>
                  </div>
                </>
              ) : step === 2 ? (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {profession && 'id' in profession ? t(`pm.eyes.${profession.id}`) : t('pm.step.2')}
                  </h2>
                  {parable ? (
                    <>
                      <p className={`msh-lead${on('s2')}`}>{t('pm.s2.lead')}</p>
                      <div className="msh-part">
                        <div className={`msh-yours${readyPro ? on(`pro:${readyPro}`) : ''}`} lang="ru" dir="ltr">
                          {parable.text.split(/\n{2,}/).map((x, i) => (
                            <p key={i} className="msh-text">
                              {x}
                            </p>
                          ))}
                        </div>
                        <p className="msh-note">{own ? t('pm.ai') : t('pm.ours')}</p>
                        {voiceOn && !piece(2, `pro:${readyPro}`).length && <p className="msh-note">{t('pm.voice.noStory')}</p>}
                      </div>
                      {after === 3 && <p className="msh-task">{t('pm.s2.task', { m: pairs })}</p>}
                      <div className="msh-act">
                        <button type="button" className="btn" onClick={() => go(after)}>
                          {t(after === 3 ? 'pm.go.match' : after === 4 ? 'pm.go.break' : 'pm.go.lifeAgain')}{GO}
                        </button>
                      </div>
                    </>
                  ) : aiState === 'wait' ? (
                    <p className="msh-wait" role="status">
                      <span className="msh-spin" aria-hidden="true" /> {t('pm.ai.wait')}
                    </p>
                  ) : (
                    <>
                      <p className="msh-err" role="alert">
                        {t(aiState === 'not' ? 'pm.ai.not' : aiState === 'busy' ? 'pm.ai.busy' : aiState === 'off' ? 'pm.ai.off' : 'pm.ai.fail')}
                      </p>
                      <ProPicker current={aiState === 'not' ? profession : null} seen={seen} onPick={pick} />
                    </>
                  )}
                </>
              ) : step === 3 ? (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {t('pm.step.3')}
                  </h2>
                  <p className={`msh-lead${on('pairs', 'pairs-done')}`}>{t(matched < pairs ? 'pm.match.lead' : 'pm.match.done')}</p>
                  {matched < pairs && (
                    <details className="msh-recall">
                      <summary>
                        {t('pm.match.recall')} <span aria-hidden="true">▾</span>
                      </summary>
                      <p className="msh-text" lang="ru" dir="ltr">
                        {card.mashal.text}
                      </p>
                    </details>
                  )}
                  <div className={`msh-match${matched === pairs ? ' all' : ''}`}>
                    <div className="msh-col">
                      <h3 className="msh-cap gold">{t('pm.match.ideas')}</h3>
                      <ol className="msh-board">
                        {card.pairs.map((p, k) => {
                          const st = k < matched ? 'done' : k === matched ? 'now' : 'next';
                          return (
                            <li key={k} className={st} aria-current={st === 'now' ? 'step' : undefined}>
                              <span className="msh-bn" aria-hidden="true">
                                {st === 'done' ? '✓' : k + 1}
                              </span>
                              <div className="msh-bb" lang="ru" dir="ltr">
                                {st !== 'done' && <small className={st === 'now' ? 'msh-bs' : 'sr-only'}>{t(st === 'now' ? 'pm.match.now' : 'pm.match.next')}</small>}
                                <p className="msh-bt">{p.n}</p>
                                {st === 'done' ? (
                                  <p className="msh-slot got" data-slot={k}>
                                    <small>{t('pm.match.thMashal')}</small> {p.m}
                                  </p>
                                ) : st === 'now' ? (
                                  <p className="msh-slot wait">{t('pm.match.slot')}</p>
                                ) : null}
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                    {matched < pairs && (
                      <div className="msh-col msh-cards">
                        <h3 className="msh-cap blue">{t('pm.match.images')}</h3>
                        <div className="msh-opts">
                          {order
                            .filter((k) => k >= matched)
                            .map((k) => (
                              <button key={k} type="button" className={`msh-opt${tried.includes(k) ? ' tried' : ''}`} lang="ru" dir="ltr" onClick={(e) => join(k, e.currentTarget)}>
                                {card.pairs[k].m}
                              </button>
                            ))}
                        </div>
                        <p className={`msh-hint${hit ? ' ok' : ''}`} role="status">
                          {tried.length ? t('pm.match.no') : hit ? t('pm.match.yes', { n: matched, m: pairs }) : '\u00a0'}
                        </p>
                      </div>
                    )}
                  </div>
                  {matched === pairs && (
                    <>
                      <div className="msh-alt">
                        <button
                          type="button"
                          className="msh-link"
                          onClick={() => {
                            setHit(false);
                            setJoined(0);
                          }}
                        >
                          {t('pm.match.again')}
                        </button>
                      </div>
                      <div className="msh-act">
                        <button type="button" className="btn" onClick={() => go(q.ok ? 5 : 4)}>
                          {t(q.ok ? 'pm.go.lifeAgain' : 'pm.go.break')}{GO}
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : step === 4 ? (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {stepName(4)}
                  </h2>
                  <p className={`msh-lead${on('q:limit', 'q:said')}`}>{t(card.break.kind === 'limit' ? 'pm.break.lead.limit' : 'pm.break.lead.said')}</p>
                  <div className="msh-opts">
                    {options.map((o, k) => {
                      const no = q.no.includes(k);
                      return (
                        <button
                          key={k}
                          type="button"
                          className={`msh-opt${q.ok ? (o.ok ? ' yes' : ' off') : no ? ' tried' : ''}${on(optionId(o.text))}`}
                          lang="ru"
                          dir="ltr"
                          aria-disabled={q.ok || no}
                          onClick={(e) => {
                            if (q.ok || no) return;
                            moved.current = true;
                            if (voiceOn) {
                              // the voice alone answers: «Верно» with the explanation and the words of the chapter, or a calm «подумайте ещё»
                              flash(e.currentTarget, o.ok ? 'right' : 'wrong');
                              say(o.ok ? answerCues(card, day, { t: tx, missed: q.no.length > 0 }) : [wrongCue(tx)], o.ok ? 'answer' : 'wrong');
                            } else feedback(o.ok ? 'right' : 'wrong', 1, e.currentTarget);
                            setQ((x) => (o.ok ? { ...x, ok: true } : { ...x, no: [...x.no, k] }));
                          }}
                        >
                          {q.ok && o.ok && <span aria-hidden="true">✓ </span>}
                          {o.text}
                        </button>
                      );
                    })}
                  </div>
                  {!q.ok ? (
                    <p className={`msh-hint${on('wrong')}`} role="status">
                      {q.no.length ? t('pm.break.no') : '\u00a0'}
                    </p>
                  ) : (
                    <>
                      <div className="msh-why" role="status">
                        <p className={on('right', 'right2', 'why').trim() || undefined} lang="ru" dir="ltr">
                          <b>{t(q.no.length ? 'pm.break.right2' : 'pm.break.right')}</b> {card.break.why}
                        </p>
                        <small className="msh-cap gold">
                          {t('pm.break.src')}
                          {voiceOn && <Say what={t('pm.break.src')} clips={piece(4, 'bhe', 'btr')} voice={voice} vq={vq} tag="bhe" />}
                        </small>
                        <blockquote className={`he${on('bhe')}`} lang="he" dir="rtl">
                          {card.break.he}
                        </blockquote>
                        {card.break.tr && (
                          <span className={`msh-tr${on('btr')}`} lang="ru" dir="ltr">
                            {card.break.tr}
                          </span>
                        )}
                        {where(card.break.part)}
                      </div>
                      <div className="msh-act">
                        <button type="button" className="btn" onClick={() => go(5)}>
                          {t('pm.go.life')}{GO}
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <>
                  <h2 id="msh-h" tabIndex={-1}>
                    {t('pm.step.5')}
                  </h2>
                  <div className="msh-part">
                    <small className="msh-cap gold">
                      {t('pm.life.idea')}
                      {voiceOn && <Say what={t('pm.life.idea')} clips={piece(5, 'idea')} voice={voice} vq={vq} tag="idea" />}
                    </small>
                    <p className={`msh-idea${on('idea')}`} lang="ru" dir="ltr">
                      {card.idea}
                    </p>
                  </div>
                  <div className="msh-part">
                    <small className="msh-cap">
                      {t('pm.life.step')}
                      {voiceOn && <Say what={t('pm.life.step')} clips={piece(5, 'life')} voice={voice} vq={vq} tag="life" />}
                    </small>
                    <p className={`msh-text${on('life')}`} lang="ru" dir="ltr">
                      {card.life}
                    </p>
                    <p className="msh-note">{t('pm.life.note')}</p>
                  </div>
                  <p className="msh-ok" role="status">
                    ✓ {t('pm.done')}
                  </p>
                  <div className="msh-more">
                    <h3 className="msh-h3">{t('pm.more.h')}</h3>
                    <p className="msh-lead">
                      {t('pm.more.p')} <span className="msh-count">{t('pm.more.count', { n: ready, m: PROFESSIONS.length })}</span>
                    </p>
                    <ProPicker current={profession} seen={seen} onPick={pick} />
                  </div>
                  <div className="msh-alt">
                    {next && canRead && (
                      <a className="msh-more-link" href={chapter()}>
                        {t('pm.read')}
                      </a>
                    )}
                    <a className="msh-more-link" href={paper}>
                      {t('pm.print.go')}
                    </a>
                  </div>
                  {(next || canRead) && (
                    <div className="msh-act">
                      {next ? (
                        <a className="btn" href={`#/mashal/${m.id}/${next}`}>
                          {t('pm.nextDay', { n: next })}{GO}
                        </a>
                      ) : (
                        <a className="btn" href={chapter()}>
                          {t('pm.read')}
                        </a>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>
            <p className="msh-credit">
              {t(meta.kind === 'rebbe' ? 'pm.credit.rebbe' : meta.kind === 'ryz' ? 'pm.credit.ryz' : 'pm.credit.intro')}
              {voiceOn && <> {t('pm.voice.credit')}</>}
            </p>
          </>
        )}

        {days.length > 1 && (
          <details className="msh-days">
            <summary>
              {t('pm.days')} <span aria-hidden="true">▾</span>
            </summary>
            <ol>
              {days.map((n) => (
                <li key={n}>
                  <a href={`#/mashal/${m.id}/${n}`} aria-current={n === day ? 'page' : undefined}>
                    <span className="msh-dn">{isDone(n) ? '✓' : n}</span>
                    <span className="msh-dt">
                      <b>{m.days[n - 1].title[lang]}</b>
                      <small>{dayKind(m.days[n - 1], t)}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
      <Colophon review={!!card && inGame && step === 5} />
    </>
  );
}
