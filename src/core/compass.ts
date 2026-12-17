import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Компас телефона для «Часов» (владелец, 16.12.2026: «возьми из Пеле Шаон компас на Йерушалаим и Луну»). Android (Chrome) —
 * событие deviceorientationabsolute, без запроса; iPhone — webkitCompassHeading, и Safari спрашивает разрешение — только
 * по нажатию «Включить компас». Нет датчика за 3 с — «none»: страница показывает направление по сторонам света.
 * Окно сразу слушает датчик (владелец, 17.12.2026: «двигаю телефоном — стрелка не меняется»: новый Chrome на Android тоже знает
 * `requestPermission`, и компас ждал кнопки); кнопка появляется, только если за 1,5 с данных нет, а разрешение спросить можно.
 * Данные датчика не сохраняются и никуда не уходят.
 */
export type CompassState = 'idle' | 'ask' | 'on' | 'none' | 'denied' | 'relative';

type IosOrientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };
type Ev = DeviceOrientationEvent & { webkitCompassHeading?: number };

export function useHeading(open: boolean) {
  const [heading, setHeading] = useState<number | null>(null);
  const [state, setState] = useState<CompassState>('idle');
  const smooth = useRef<{ x: number; y: number } | null>(null);
  const stop = useRef<(() => void) | null>(null);

  const listen = useCallback((ask = false) => {
    stop.current?.();
    smooth.current = null;
    let got = false;
    // браузер отдаёт только поворот без севера (часть встроенных браузеров и окон «На экран Домой») — компасом это не служит
    let rel = false;
    const take = (deg: number) => {
      got = true;
      const a = (deg * Math.PI) / 180;
      const s = smooth.current;
      // сглаживание по кругу — стрелка не дрожит и не прыгает через север
      smooth.current = s ? { x: s.x * 0.8 + Math.cos(a) * 0.2, y: s.y * 0.8 + Math.sin(a) * 0.2 } : { x: Math.cos(a), y: Math.sin(a) };
      const d = (Math.atan2(smooth.current.y, smooth.current.x) * 180) / Math.PI;
      setHeading((d + 360) % 360);
      setState('on');
    };
    const screenAngle = () => (screen.orientation?.angle ?? 0) || 0;
    const onAbs = (e: Event) => {
      const ev = e as Ev;
      if (ev.alpha == null) return;
      take((360 - ev.alpha + screenAngle()) % 360);
    };
    const onRel = (e: Event) => {
      const ev = e as Ev;
      if (typeof ev.webkitCompassHeading === 'number') take((ev.webkitCompassHeading + screenAngle()) % 360);
      else if (ev.absolute && ev.alpha != null) take((360 - ev.alpha + screenAngle()) % 360);
      else if (ev.alpha != null) rel = true;
    };
    window.addEventListener('deviceorientationabsolute', onAbs);
    window.addEventListener('deviceorientation', onRel);
    const timer = setTimeout(() => !got && setState(rel ? 'relative' : ask ? 'ask' : 'none'), ask ? 1500 : 3000);
    stop.current = () => {
      clearTimeout(timer);
      window.removeEventListener('deviceorientationabsolute', onAbs);
      window.removeEventListener('deviceorientation', onRel);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      stop.current?.();
      stop.current = null;
      setHeading(null);
      setState('idle');
      return;
    }
    const DOE = (typeof window !== 'undefined' ? window.DeviceOrientationEvent : undefined) as IosOrientation | undefined;
    if (!DOE) setState('none');
    else listen(typeof DOE.requestPermission === 'function');
    return () => {
      stop.current?.();
      stop.current = null;
    };
  }, [open, listen]);

  /** iPhone: по нажатию — разрешение Safari, потом компас */
  const enable = useCallback(async () => {
    const DOE = window.DeviceOrientationEvent as IosOrientation | undefined;
    try {
      const r = DOE?.requestPermission ? await DOE.requestPermission() : 'granted';
      if (r === 'granted') listen();
      else setState('denied');
    } catch {
      setState('denied');
    }
  }, [listen]);

  return { heading, state, enable };
}
