import confetti from 'canvas-confetti';

/**
 * The feedback of the word games («Святой язык — уроки», «Слова Торы», «Мои слова»), as in the best language apps:
 * a short sound (Web Audio, no files), a short vibration (Android; iPhone has no `navigator.vibrate`) and confetti.
 * All of it only after a tap; the sound and the vibration can be turned off (on this device only),
 * the confetti keeps quiet for «reduce motion».
 */

const SOUND_KEY = 'niflaot:lashon-sound';
const VIBE_KEY = 'niflaot:lashon-vibe';
const get = (k: string) => {
  try {
    return localStorage.getItem(k) !== '0';
  } catch {
    return true;
  }
};
const set = (k: string, on: boolean) => {
  try {
    localStorage.setItem(k, on ? '1' : '0');
  } catch {}
};
export const soundOn = () => get(SOUND_KEY);
export const setSound = (on: boolean) => set(SOUND_KEY, on);
export const vibeOn = () => get(VIBE_KEY);
export const setVibe = (on: boolean) => set(VIBE_KEY, on);
/** the device can vibrate at all (no button otherwise) */
export const canVibe = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

export type Fx = 'right' | 'wrong' | 'pair' | 'combo' | 'finish' | 'perfect' | 'goal' | 'tick' | 'urgent' | 'go' | 'lock' | 'pop';

/** the notes of each sound: [Hz, start s, length s] */
const NOTES: Record<Fx, [number, number, number][]> = {
  right: [
    [660, 0, 0.16],
    [880, 0.1, 0.2],
  ],
  wrong: [
    [330, 0, 0.16],
    [247, 0.12, 0.24],
  ],
  pair: [[784, 0, 0.14]],
  combo: [
    [660, 0, 0.12],
    [880, 0.08, 0.12],
    [1175, 0.16, 0.22],
  ],
  finish: [
    [523, 0, 0.18],
    [659, 0.12, 0.18],
    [784, 0.24, 0.18],
    [1047, 0.36, 0.4],
  ],
  perfect: [
    [523, 0, 0.16],
    [659, 0.1, 0.16],
    [784, 0.2, 0.16],
    [1047, 0.3, 0.16],
    [1319, 0.42, 0.5],
  ],
  goal: [
    [784, 0, 0.16],
    [988, 0.12, 0.16],
    [1175, 0.24, 0.16],
    [1568, 0.36, 0.5],
  ],
  // a clock and a start (owner, 15.12.2026: «звуковые эффекты, отсчёт времени» — «Правда или ложь»)
  tick: [[880, 0, 0.05]],
  urgent: [[1320, 0, 0.09]],
  go: [
    [523, 0, 0.12],
    [1047, 0.12, 0.32],
  ],
  lock: [
    [440, 0, 0.07],
    [587, 0.05, 0.1],
  ],
  pop: [[1175, 0, 0.08]],
};

const VIBES: Record<Fx, number | number[]> = {
  right: 18,
  wrong: [60, 50, 60],
  pair: 12,
  combo: [20, 40, 20],
  finish: [30, 60, 30, 60, 90],
  perfect: [30, 50, 30, 50, 30, 50, 120],
  goal: [40, 60, 40, 60, 140],
  tick: 0,
  urgent: 8,
  go: 25,
  lock: 12,
  pop: 0,
};

let audio: AudioContext | null = null;
function play(fx: Fx, pitch = 1) {
  try {
    audio ??= new AudioContext();
    const a = audio;
    const now = a.currentTime;
    const vol = fx === 'tick' || fx === 'pop' ? 0.06 : 0.14;
    for (const [f, at, len] of NOTES[fx]) {
      const o = a.createOscillator();
      const g = a.createGain();
      o.frequency.value = f * pitch;
      o.type = fx === 'wrong' ? 'triangle' : 'sine';
      g.gain.setValueAtTime(0.0001, now + at);
      g.gain.exponentialRampToValueAtTime(vol, now + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + at + len);
      o.connect(g).connect(a.destination);
      o.start(now + at);
      o.stop(now + at + len + 0.02);
    }
  } catch {}
}

/** Only the sound (and a light vibration, if any) — the clock, a start, a locked answer: nothing flashes. */
export function sfx(fx: Fx) {
  if (soundOn()) play(fx);
  const v = VIBES[fx];
  if (v && vibeOn() && canVibe()) {
    try {
      navigator.vibrate(v);
    } catch {}
  }
}

/**
 * The sound and the vibration of an event. `streak` — the right answers in a row: each one a semitone higher
 * (up to 8), as Duolingo does.
 */
export function feedback(fx: Fx, streak = 0, target?: Element | null) {
  flash(target === undefined ? tapped() : target, fx === 'wrong' ? 'wrong' : fx === 'right' || fx === 'pair' || fx === 'combo' ? 'right' : null);
  if (soundOn()) play(fx, fx === 'right' ? 2 ** (Math.min(8, Math.max(0, streak - 1)) / 12) : 1);
  if (vibeOn() && canVibe()) {
    try {
      navigator.vibrate(VIBES[fx]);
    } catch {}
  }
}

// without a worker: the site's CSP allows no blob: workers
let shoot: confetti.CreateTypes | null = null;
const fire = (o: confetti.Options) => {
  shoot ??= confetti.create(undefined, { resize: true, useWorker: false });
  shoot({ disableForReducedMotion: true, zIndex: 200, ...o });
};
const KIDS = ['#D8B565', '#A47C2F', '#2B4F95', '#2A7448', '#E0663A', '#7B5BB6'];
const BOOK = ['#D8B565', '#A47C2F', '#2B4F95', '#6F8FC9'];

/**
 * Confetti: `small` — a burst from the bottom (a combo of 5, 10…), `big` — the end of a lesson,
 * `grand` — no mistakes / the exam / the goal of the day: two sides and a second wave. The adults — fewer and quieter colors.
 */
export function celebrate(size: 'small' | 'big' | 'grand', adults = false) {
  const colors = adults ? BOOK : KIDS;
  const k = adults ? 0.6 : 1;
  if (size === 'small') return fire({ particleCount: Math.round(40 * k), spread: 70, startVelocity: 35, origin: { y: 0.85 }, colors, scalar: 0.8 });
  fire({ particleCount: Math.round(120 * k), spread: 100, startVelocity: 45, origin: { y: 0.6 }, colors });
  if (size === 'grand') {
    setTimeout(() => {
      fire({ particleCount: Math.round(70 * k), angle: 60, spread: 60, startVelocity: 55, origin: { x: 0, y: 0.7 }, colors });
      fire({ particleCount: Math.round(70 * k), angle: 120, spread: 60, startVelocity: 55, origin: { x: 1, y: 0.7 }, colors });
    }, 350);
  }
}

/* ───────── the motion of the games: one set for all (owner, 13.12.2026: «больше анимации») ───────── */

/** «reduce motion» — no element moves */
export const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** the button just pressed (the answer, the tile) — what a right / wrong answer moves when the game names nothing */
function tapped(): Element | null {
  const a = typeof document !== 'undefined' ? document.activeElement : null;
  return a instanceof HTMLButtonElement && a.closest('main') ? a : null;
}

export type Flash = 'right' | 'wrong' | 'pop' | 'bump';
const FRAMES: Record<Flash, [Keyframe[], number]> = {
  right: [
    [
      { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(42,116,72,0)' },
      { transform: 'scale(1.08)', boxShadow: '0 0 0 6px rgba(42,116,72,.28)', offset: 0.35 },
      { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(42,116,72,0)' },
    ],
    420,
  ],
  wrong: [
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-7px)' },
      { transform: 'translateX(6px)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(3px)' },
      { transform: 'translateX(0)' },
    ],
    380,
  ],
  pop: [
    [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }],
    460,
  ],
  bump: [[{ transform: 'scale(1)' }, { transform: 'scale(1.25)', offset: 0.4 }, { transform: 'scale(1)' }], 360],
};

/** a right answer swells with a green glow, a wrong one shakes, something new pops in; one or several elements */
export function flash(el: Element | Iterable<Element> | null | undefined, kind: Flash | null) {
  if (!el || !kind || still()) return;
  const [frames, ms] = FRAMES[kind];
  const list = el instanceof Element ? [el] : [...el];
  list.forEach((e, i) => {
    try {
      (e as HTMLElement).animate?.(frames, { duration: ms, delay: kind === 'pop' ? i * 60 : 0, easing: 'cubic-bezier(.3,.7,.4,1)' });
    } catch {}
  });
}

/** the coins fly from `from` into the counter in the top bar, which then bumps (no counter on screen — nothing) */
export function flyCoins(from: DOMRect, n: number, src: string) {
  if (still() || typeof document === 'undefined') return;
  const chip = document.querySelector<HTMLElement>('.coin-chip');
  if (!chip || !chip.offsetParent) return;
  const to = chip.getBoundingClientRect();
  const k = Math.min(6, Math.max(1, n));
  for (let i = 0; i < k; i++) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.className = 'fx-coin';
    const x0 = from.left + from.width / 2 - 12 + (i - (k - 1) / 2) * 14;
    const y0 = from.top + from.height / 2 - 12;
    const dx = to.left + to.width / 2 - 12 - x0;
    const dy = to.top + to.height / 2 - 12 - y0;
    img.style.left = `${x0}px`;
    img.style.top = `${y0}px`;
    document.body.appendChild(img);
    const a = img.animate(
      [
        { transform: 'translate(0,0) scale(.6)', opacity: 0 },
        { transform: `translate(${dx * 0.15}px,${dy * 0.15 - 50}px) scale(1.15)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: 0.9 },
      ],
      { duration: 850, delay: i * 90, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' },
    );
    a.onfinish = () => {
      img.remove();
      if (i === k - 1) flash(chip, 'bump');
    };
  }
}
