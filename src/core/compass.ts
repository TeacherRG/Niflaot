/**
 * The compass of «Часы» (Kiddush Levana and the way to Jerusalem, as the app «Пеле Шаон»): where the top of the phone points,
 * from its orientation sensor — only after the reader taps «Включить компас» (an iPhone asks for the permission then; other
 * browsers give it without asking), only while the window is open; nothing is stored or sent. The heading is magnetic
 * (a browser knows no declination) — within a few degrees in Europe and Israel.
 */
export type Heading = { deg: number; low: boolean };

type OrientationWithCompass = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

/** Is there an orientation sensor API at all (a computer — usually none). */
export const hasCompass = () => typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;

/** Start listening (call on a tap); returns «stop». `onHeading(null)` — the sensor gives no heading. */
export async function startCompass(onHeading: (h: Heading | null) => void): Promise<() => void> {
  const Ctor = (window as unknown as { DeviceOrientationEvent?: OrientationCtor }).DeviceOrientationEvent;
  if (!Ctor) {
    onHeading(null);
    return () => {};
  }
  if (typeof Ctor.requestPermission === 'function') {
    try {
      if ((await Ctor.requestPermission()) !== 'granted') {
        onHeading(null);
        return () => {};
      }
    } catch {
      onHeading(null);
      return () => {};
    }
  }
  let sx = 0;
  let sy = 0;
  let first = true;
  let got = false;
  const take = (e: Event) => {
    const o = e as OrientationWithCompass;
    let deg: number | null = null;
    let low = false;
    if (typeof o.webkitCompassHeading === 'number') {
      deg = o.webkitCompassHeading;
      low = (o.webkitCompassAccuracy ?? 0) > 25 || (o.webkitCompassAccuracy ?? 0) < 0;
    } else if (o.absolute && typeof o.alpha === 'number') deg = (360 - o.alpha) % 360;
    if (deg === null) return;
    got = true;
    // smoothed on the circle: the arrow does not tremble or jump over the north
    const a = (deg * Math.PI) / 180;
    if (first) (sx = Math.cos(a)), (sy = Math.sin(a)), (first = false);
    else (sx = sx * 0.85 + Math.cos(a) * 0.15), (sy = sy * 0.85 + Math.sin(a) * 0.15);
    onHeading({ deg: ((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360, low });
  };
  const absolute = 'ondeviceorientationabsolute' in window;
  const name = absolute ? 'deviceorientationabsolute' : 'deviceorientation';
  window.addEventListener(name, take);
  // no event with a heading in two seconds — no compass in this device
  const none = window.setTimeout(() => !got && onHeading(null), 2000);
  return () => {
    clearTimeout(none);
    window.removeEventListener(name, take);
  };
}
