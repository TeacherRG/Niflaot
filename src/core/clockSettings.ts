/**
 * The settings of «Часы» that change the times themselves (as in the app «Пеле Шаон», `Prefs`, synced 01.12.2026; owner:
 * «перенеси всё, что есть в часах»): the community whose times are counted, the minutes of candle lighting before sunset, an
 * earlier quiet of the alarms on Friday and how the face shows the time. `niflaot:clock-settings` — only on this device.
 * No heavy imports: the face in the «Календарь» window and the alarm watch read it too.
 */
export type Minhag = 'chabad' | 'litvish' | 'sefardi';
export const MINHAGIM: Minhag[] = ['chabad', 'litvish', 'sefardi'];
/** candle lighting: the reader's own minutes before sunset (null — by the city: Jerusalem 40, Haifa 30, Tel Aviv 22, else 18) */
export const CANDLE_CHOICES = [18, 20, 22, 30, 40] as const;
/** begin the quiet of the alarms so many minutes before candle lighting on Friday (not a change of the candle time) */
export const EARLY_CHOICES = [0, 15, 30, 45, 60] as const;

export interface ClockSettings {
  minhag: Minhag;
  candle: number | null;
  early: number;
  /** the big time in the centre of the face: the ordinary clock or the halachic one (hours and minutes of the half of the day) */
  main: 'civil' | 'halachic';
  /** the main time — digits or hands */
  style: 'digital' | 'analog';
  /** the small dial below — the other time */
  sub: boolean;
  subStyle: 'digital' | 'analog';
}

export const CLOCK_SETTINGS_KEY = 'niflaot:clock-settings';
export const CLOCK_SETTINGS_EVENT = 'niflaot:clock-settings';
export const DEFAULT_CLOCK_SETTINGS: ClockSettings = { minhag: 'chabad', candle: null, early: 0, main: 'civil', style: 'digital', sub: true, subStyle: 'digital' };

export function cleanClockSettings(v: unknown): ClockSettings {
  const s = (v && typeof v === 'object' ? v : {}) as Partial<ClockSettings>;
  const d = DEFAULT_CLOCK_SETTINGS;
  return {
    minhag: MINHAGIM.includes(s.minhag as Minhag) ? (s.minhag as Minhag) : d.minhag,
    candle: (CANDLE_CHOICES as readonly number[]).includes(s.candle as number) ? (s.candle as number) : null,
    early: (EARLY_CHOICES as readonly number[]).includes(s.early as number) ? (s.early as number) : 0,
    main: s.main === 'halachic' ? 'halachic' : 'civil',
    style: s.style === 'analog' ? 'analog' : 'digital',
    sub: s.sub !== false,
    subStyle: s.subStyle === 'analog' ? 'analog' : 'digital',
  };
}

export function loadClockSettings(): ClockSettings {
  try {
    return cleanClockSettings(JSON.parse(localStorage.getItem(CLOCK_SETTINGS_KEY) ?? 'null'));
  } catch {
    return DEFAULT_CLOCK_SETTINGS;
  }
}

export function saveClockSettings(patch: Partial<ClockSettings>): ClockSettings {
  const next = cleanClockSettings({ ...loadClockSettings(), ...patch });
  try {
    localStorage.setItem(CLOCK_SETTINGS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CLOCK_SETTINGS_EVENT));
  } catch {}
  return next;
}
