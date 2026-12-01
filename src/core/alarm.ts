/**
 * The alarm of «Часы» (`#/clock`): storage, the watch and the ring. The rules — src/core/clock.ts.
 *
 * A web page cannot wake a closed app: the alarm rings while the site is open (any page) — a sound (Web Audio, after
 * any tap in this visit: browsers keep a page silent until then), a vibration, a window with «Стоп» and «Ещё 5 минут»,
 * and a system notification if the reader has already allowed the reminders (no new request here). On Shabbat the site
 * itself is closed (ShabbatRest), on Yom Tov and Yom Kippur the watch keeps quiet (restAt).
 */
import { ALARM_EVENT, alarmKey, CUSTOM_LIST_KEY, customIds, KASHRUT_KEY, kashrutAt } from './alarmStore';
import { candleMinutes, cleanAlarm, DEFAULT_ALARM, DEFAULT_CUSTOM, DEFAULT_STUDY, inIsrael, isCustom, MAX_CUSTOM, nextRing, restAt, type Alarm, type AlarmKind, type Spot, type WakeMode } from './clock';
import { loadClockSettings } from './clockSettings';
import { currentPlace } from './places';

const sinceKey = (k: AlarmKind) => `${alarmKey(k)}-since`;
const doneKey = (k: AlarmKind) => `${alarmKey(k)}-done`;
const defaultOf = (k: AlarmKind): Alarm => (k === 'study' ? DEFAULT_STUDY : isCustom(k) ? DEFAULT_CUSTOM : DEFAULT_ALARM);
/** every alarm: the two of the page and one's own */
export const allKinds = (): AlarmKind[] => ['wake', 'study', ...customIds()];
/** the app was opened a little late — the alarm still rings */
export const LATE_MS = 10 * 60_000;
export const SNOOZE_MIN = 5;
/** nobody stopped it — it stops itself */
const RING_MS = 3 * 60_000;
const TICK_MS = 10_000;

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

export function loadAlarm(kind: AlarmKind = 'wake'): Alarm {
  let a: Alarm;
  try {
    const v = JSON.parse(read(alarmKey(kind)) ?? 'null');
    // one's own alarm is created on: a missing «on» is its default
    a = cleanAlarm(v && isCustom(kind) && v.on === undefined ? { ...v, on: true } : v, defaultOf(kind));
  } catch {
    a = cleanAlarm(null, defaultOf(kind));
  }
  // the alarm of study is always by the clock
  return kind === 'study' ? { ...a, mode: 'clock' } : a;
}

/** Save the alarm; rings that were due before this moment are not rung (a time set to five minutes ago is tomorrow's). */
export function saveAlarm(a: Alarm, kind: AlarmKind = 'wake') {
  write(alarmKey(kind), JSON.stringify(cleanAlarm(a, defaultOf(kind))));
  write(sinceKey(kind), String(Date.now()));
  changed();
}
const changed = () => {
  try {
    window.dispatchEvent(new Event(ALARM_EVENT));
  } catch {}
};

/** A new alarm of one's own (on, 7:00, every day); null — already ten. */
export function addCustom(): `c${number}` | null {
  const list = customIds();
  if (list.length >= MAX_CUSTOM) return null;
  let n = 1;
  while (list.includes(`c${n}`)) n++;
  const id = `c${n}` as const;
  write(CUSTOM_LIST_KEY, JSON.stringify([...list, id]));
  // an id can be used again: every field anew, nothing from the deleted one
  saveAlarm(DEFAULT_CUSTOM, id);
  return id;
}
export function removeCustom(id: `c${number}`) {
  write(CUSTOM_LIST_KEY, JSON.stringify(customIds().filter((x) => x !== id)));
  try {
    for (const k of [alarmKey(id), sinceKey(id), doneKey(id)]) localStorage.removeItem(k);
  } catch {}
  changed();
}

// ——— meat → dairy: one ring six full hours after meat (as «Пеле Шаон»; not a ruling — ask the rabbi) ———
export const KASHRUT_HOURS = 6;
const DEFERRED_KEY = 'niflaot:kashrut-deferred';
export function startKashrut() {
  write(KASHRUT_KEY, String(Date.now() + KASHRUT_HOURS * 3_600_000));
  write(DEFERRED_KEY, '');
  changed();
}
export function stopKashrut() {
  write(KASHRUT_KEY, '0');
  changed();
}
/** the six hours ended during Shabbat or a festival: the ring was kept quiet — the page says so afterwards */
export const kashrutDeferred = () => read(DEFERRED_KEY) === '1';
export const clearKashrutDeferred = () => write(DEFERRED_KEY, '');

/** The reader's city as the clock needs it; null — no city (the calendar offers to choose one). */
export function currentSpot(): Spot | null {
  const { place, zone } = currentPlace();
  if (!place) return null;
  const set = loadClockSettings();
  return { lat: place.lat, lon: place.lon, zone, il: place.il ?? inIsrael(zone), candle: set.candle ?? candleMinutes(place.id), minhag: set.minhag, early: set.early };
}

// ——— the sound ———

let audio: AudioContext | null = null;
let beeper = 0;

/** Call on a tap: after it the browser lets the page sound. True — the sound is ready. */
export function armSound(): boolean {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    return audio.state === 'running';
  } catch {
    return false;
  }
}
export const soundReady = () => audio?.state === 'running';

/** one phrase of the alarm: four rising notes, about a second */
function phrase() {
  const a = audio;
  if (!a || a.state !== 'running') return;
  const now = a.currentTime;
  [659, 784, 988, 1319].forEach((f, i) => {
    const o = a.createOscillator();
    const g = a.createGain();
    const at = now + i * 0.17;
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.32, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + (i === 3 ? 0.5 : 0.16));
    o.connect(g).connect(a.destination);
    o.start(at);
    o.stop(at + 0.55);
  });
}
function startSound(mode: WakeMode) {
  stopSound();
  // «only the light»: no sound and no buzz — the window brightens like a dawn (AlarmRinger)
  if (mode === 'light') return;
  armSound();
  const beat = () => {
    phrase();
    try {
      navigator.vibrate?.([220, 120, 220, 120, 400]);
    } catch {}
  };
  beat();
  beeper = window.setInterval(beat, 1500);
}
function stopSound() {
  clearInterval(beeper);
  beeper = 0;
  try {
    navigator.vibrate?.(0);
  } catch {}
}

// ——— the ring ———

export interface Ring {
  kind: AlarmKind | 'kashrut';
  /** how it wakes */
  mode?: WakeMode;
  /** when it was due */
  at: Date;
  /** «Проверить звонок» on the clock page */
  test?: boolean;
}

let ringing: Ring | null = null;
const snoozeAt: Record<string, number> = {};
let quiet = 0;
const listeners = new Set<(r: Ring | null) => void>();
const tell = () => listeners.forEach((f) => f(ringing));
export const currentRing = () => ringing;
export function onRing(f: (r: Ring | null) => void) {
  listeners.add(f);
  return () => void listeners.delete(f);
}

const TAG = 'niflaot-alarm';
function notify(kind: Ring['kind']) {
  const { title, body } = words[kind === 'wake' || kind === 'study' || kind === 'kashrut' ? kind : 'wake'];
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted' || !navigator.serviceWorker) return;
    void navigator.serviceWorker.ready
      .then((reg) => reg.showNotification(title, { body, tag: TAG, icon: '/icons/icon-192.png', requireInteraction: true, data: { url: kind === 'study' ? '/#/neviim' : '/#/clock' } }))
      .catch(() => {});
  } catch {}
}
function unnotify() {
  try {
    void navigator.serviceWorker?.ready.then((reg) => reg.getNotifications({ tag: TAG })).then((list) => list.forEach((n) => n.close())).catch(() => {});
  } catch {}
}

/** the words of the system notification — the page sets them in its language */
const words: Record<'wake' | 'study' | 'kashrut', { title: string; body: string }> = { wake: { title: 'Niflaot', body: '' }, study: { title: 'Niflaot', body: '' }, kashrut: { title: 'Niflaot', body: '' } };
export const setRingWords = (kind: 'wake' | 'study' | 'kashrut', title: string, body: string) => void (words[kind] = { title, body });

export function ring(r: Ring) {
  ringing = r;
  startSound(r.mode ?? 'both');
  if (!r.test && document.visibilityState !== 'visible') notify(r.kind);
  clearTimeout(quiet);
  quiet = window.setTimeout(stopRing, RING_MS);
  tell();
}
export function stopRing() {
  clearTimeout(quiet);
  stopSound();
  unnotify();
  ringing = null;
  tell();
}
export function snooze() {
  const r = ringing;
  stopRing();
  if (r && !r.test) {
    if (r.kind === 'kashrut') write(KASHRUT_KEY, String(Date.now() + SNOOZE_MIN * 60_000));
    else snoozeAt[r.kind] = Date.now() + SNOOZE_MIN * 60_000;
  }
}

function tick() {
  const s = currentSpot();
  // the six hours after meat: one ring, never on Shabbat or a festival (then — a note on the page afterwards)
  const k = kashrutAt();
  if (k && Date.now() >= k && !ringing) {
    write(KASHRUT_KEY, '0');
    if (Date.now() - k <= 6 * 3_600_000) {
      if (s && restAt(new Date(), s, false)) write(DEFERRED_KEY, '1');
      else ring({ kind: 'kashrut', at: new Date(k) });
    }
    changed();
  }
  for (const kind of allKinds()) {
    // one ring at a time: the other alarm waits for the next look (its ring is not lost — LATE_MS)
    if (ringing) return;
    const a = loadAlarm(kind);
    if (!a.on || !s) {
      snoozeAt[kind] = 0;
      continue;
    }
    const now = new Date();
    if (snoozeAt[kind] && now.getTime() >= snoozeAt[kind]) {
      snoozeAt[kind] = 0;
      if (!restAt(now, s, a.chm)) ring({ kind, at: now, mode: a.wake });
      continue;
    }
    const since = Number(read(sinceKey(kind))) || 0;
    const r = nextRing(a, new Date(Math.max(now.getTime() - LATE_MS, since)), s, 1);
    if (!r || r.at > now) continue;
    const id = String(r.at.getTime());
    if (read(doneKey(kind)) === id) continue;
    write(doneKey(kind), id);
    if (!restAt(now, s, a.chm)) ring({ kind, at: r.at, mode: a.wake });
  }
}

/** Watch the clock while the site is open; returns «stop watching». */
export function watchAlarm(): () => void {
  tick();
  const id = window.setInterval(tick, TICK_MS);
  // a phone wakes the page up: look at once, not at the next tick
  const seen = () => document.visibilityState === 'visible' && tick();
  document.addEventListener('visibilitychange', seen);
  // any tap of this visit lets the page sound when the time comes
  const arm = () => armSound();
  document.addEventListener('pointerdown', arm, { passive: true });
  document.addEventListener('keydown', arm);
  return () => {
    clearInterval(id);
    document.removeEventListener('visibilitychange', seen);
    document.removeEventListener('pointerdown', arm);
    document.removeEventListener('keydown', arm);
  };
}
