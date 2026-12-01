/**
 * The alarms of «Часы» — what the whole site needs to know: is any of them on (the ringing code, src/core/alarm.ts with
 * the Jewish calendar, is loaded only then). `niflaot:alarm` — the alarm clock, `niflaot:alarm-study` — the alarm of
 * Torah study, `niflaot:alarms` — the list of one's own alarms (`c1`…, each in `niflaot:alarm-c1`), `niflaot:kashrut` —
 * when the six hours after meat end (ms; 0 — no timer); all only on this device.
 */
export const ALARM_KEYS = { wake: 'niflaot:alarm', study: 'niflaot:alarm-study' } as const;
export const CUSTOM_LIST_KEY = 'niflaot:alarms';
export const KASHRUT_KEY = 'niflaot:kashrut';
export const ALARM_EVENT = 'niflaot:alarm';

/** the storage key of an alarm: the two of the page, or one's own (`c3` → `niflaot:alarm-c3`) */
export const alarmKey = (kind: string) => (kind === 'wake' || kind === 'study' ? ALARM_KEYS[kind] : `niflaot:alarm-${kind}`);

export function customIds(): `c${number}`[] {
  try {
    const v = JSON.parse(localStorage.getItem(CUSTOM_LIST_KEY) ?? '[]');
    return Array.isArray(v) ? (v.filter((x) => typeof x === 'string' && /^c\d{1,2}$/.test(x)) as `c${number}`[]) : [];
  } catch {
    return [];
  }
}

export function kashrutAt(): number {
  try {
    return Number(localStorage.getItem(KASHRUT_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function alarmIsOn(): boolean {
  if (kashrutAt() > 0) return true;
  return ['wake', 'study', ...customIds()].some((kind) => {
    try {
      return (JSON.parse(localStorage.getItem(alarmKey(kind)) ?? 'null') as { on?: boolean } | null)?.on === true;
    } catch {
      return false;
    }
  });
}
