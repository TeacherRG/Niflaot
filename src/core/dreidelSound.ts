/**
 * The sounds of «Дрейдл» — Web Audio, no files (owner, 01.12.2026: «звук: волчок крутится, стук, звон монет, фанфары»):
 * the dreidel's whir and rattle while it spins (slower and slower), the knock when it lands, coins clinking (into your hand —
 * brighter, into the pot — one lower clink), a short fanfare at the end. On by default; 🔊 / 🔇 on the page —
 * `niflaot:dreidel-sound`, this device only. The browser allows sound only after a tap on the page: `primeDreidelSound` on the
 * first tap; a spin by another player before any tap stays silent.
 */
const KEY = 'niflaot:dreidel-sound';

export const dreidelSoundOn = () => {
  try { return localStorage.getItem(KEY) !== '0'; } catch { return true; }
};
export const setDreidelSound = (on: boolean) => {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
};

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audio(): AudioContext | null {
  if (!dreidelSoundOn()) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** After a tap: create (or wake) the audio context, so later sounds can play. */
export function primeDreidelSound() {
  audio();
}

function noiseBuffer(a: AudioContext) {
  if (noise) return noise;
  noise = a.createBuffer(1, Math.round(a.sampleRate * 0.25), a.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}

/** A short knock of wood on the table: filtered noise with a fast decay. */
function knock(a: AudioContext, at: number, gain: number, freq = 900) {
  const src = a.createBufferSource();
  src.buffer = noiseBuffer(a);
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = 2.5;
  const g = a.createGain();
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
  src.connect(f).connect(g).connect(a.destination);
  src.start(at);
  src.stop(at + 0.09);
}

/** A metallic clink: a few inharmonic partials, as a coin. */
function clink(a: AudioContext, at: number, base: number, gain = 0.09) {
  for (const [k, v] of [[1, 1], [2.76, 0.5], [5.4, 0.25]] as const) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'sine';
    o.frequency.value = base * k;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain * v, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
    o.connect(g).connect(a.destination);
    o.start(at);
    o.stop(at + 0.4);
  }
}

/**
 * The spin: a whir falling in pitch and the rattle of the point, knocks coming slower and slower; `seconds` — how long the
 * dreidel spins (the scene: ≈ 2.35 s). Returns `stop` — the dreidel landed early (reduced motion) or the page went away.
 */
export function spinSound(seconds = 2.35): () => void {
  const a = audio();
  if (!a) return () => {};
  const now = a.currentTime;
  const o = a.createOscillator();
  const g = a.createGain();
  const f = a.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(95, now);
  o.frequency.exponentialRampToValueAtTime(38, now + seconds);
  f.type = 'lowpass';
  f.frequency.value = 420;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.05, now + 0.08);
  g.gain.setValueAtTime(0.05, now + seconds * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  o.connect(f).connect(g).connect(a.destination);
  o.start(now);
  o.stop(now + seconds + 0.05);
  // the rattle: every 45 ms at first, slowing to every 200 ms
  let t = 0.05;
  let step = 0.045;
  while (t < seconds - 0.05) {
    knock(a, now + t, 0.05 + 0.08 * (t / seconds), 1400 - 600 * (t / seconds));
    t += step;
    step *= 1.06;
  }
  return () => {
    try {
      g.gain.cancelScheduledValues(a.currentTime);
      g.gain.setValueAtTime(0.0001, a.currentTime);
      o.stop();
    } catch {}
  };
}

/** The dreidel falls on its side: two knocks. */
export function landSound() {
  const a = audio();
  if (!a) return;
  const now = a.currentTime;
  knock(a, now, 0.35, 520);
  knock(a, now + 0.11, 0.18, 640);
}

/** Coins: `n` > 0 — into the player's hand (up to 6 bright clinks), `n` < 0 — one coin into the pot, 0 — nothing. */
export function coinSound(n: number) {
  const a = audio();
  if (!a || !n) return;
  const now = a.currentTime + 0.15;
  if (n < 0) return clink(a, now, 1150, 0.07);
  for (let i = 0; i < Math.min(6, n); i++) clink(a, now + i * 0.08, 1500 + ((i * 137) % 400));
}

/** Everyone puts one coin in: a quick handful of clinks. */
export function anteSound() {
  const a = audio();
  if (!a) return;
  const now = a.currentTime + 0.5;
  for (let i = 0; i < 3; i++) clink(a, now + i * 0.06, 1050 + i * 90, 0.05);
}

/** The end of the game: a short fanfare. */
export function fanfare() {
  const a = audio();
  if (!a) return;
  const now = a.currentTime + 0.1;
  for (const [hz, at, len] of [[523, 0, 0.18], [659, 0.14, 0.18], [784, 0.28, 0.18], [1047, 0.42, 0.55]] as const) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'triangle';
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, now + at);
    g.gain.exponentialRampToValueAtTime(0.12, now + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + at + len);
    o.connect(g).connect(a.destination);
    o.start(now + at);
    o.stop(now + at + len + 0.03);
  }
}
