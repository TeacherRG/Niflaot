import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Компас телефона для «Часов» (владелец, 16.12.2026: «возьми из Пеле Шаон компас на Йерушалаим и Луну»). Android (Chrome) —
 * событие deviceorientationabsolute, без запроса; iPhone — webkitCompassHeading, и Safari спрашивает разрешение — только
 * по нажатию «Включить компас». Нет датчика за 3 с — «none»: страница показывает направление по сторонам света.
 * Окно сразу слушает датчик (владелец, 17.12.2026: «двигаю телефоном — стрелка не меняется»: новый Chrome на Android тоже знает
 * `requestPermission`, и компас ждал кнопки); кнопка появляется, только если за 1,5 с данных нет, а разрешение спросить можно.
 * Chrome (владелец, 19.12.2026: «компас в хроме не работает»): кроме deviceorientationabsolute слушаем и AbsoluteOrientationSensor
 * (Generic Sensor API — там, где событие не приходит или приходит без alpha); датчики запрещены в настройках сайта — «denied»
 * с подсказкой, где разрешить; «Включить компас» — всегда, когда данных нет: запускает всё заново по нажатию.
 * Данные датчика не сохраняются и никуда не уходят.
 */
export type CompassState = 'idle' | 'ask' | 'on' | 'none' | 'denied' | 'relative';

type IosOrientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };
type Ev = DeviceOrientationEvent & { webkitCompassHeading?: number };
type OrientationSensor = EventTarget & { quaternion?: number[] | null; start(): void; stop(): void };
type SensorCtor = new (o: { frequency: number; referenceFrame?: 'device' | 'screen' }) => OrientationSensor;

/** куда смотрит верх экрана (или камера, если телефон стоит), по кватерниону «экран → восток-север-верх»; null — не понять */
export function headingOfQuaternion([x, y, z, w]: number[]): number | null {
  // поворот вектора v кватернионом q: v' = q v q⁻¹
  const rot = (vx: number, vy: number, vz: number) => {
    const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
    return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
  };
  let [e, n] = rot(0, 1, 0);
  if (Math.hypot(e, n) < 0.35) [e, n] = rot(0, 0, -1);
  if (Math.hypot(e, n) < 0.2) return null;
  return ((Math.atan2(e, n) * 180) / Math.PI + 360) % 360;
}

/** Chrome: датчики движения запрещены в настройках сайта */
async function sensorsBlocked(): Promise<boolean> {
  try {
    const q = navigator.permissions?.query;
    if (!q) return false;
    for (const name of ['magnetometer', 'accelerometer', 'gyroscope']) {
      try {
        const r = await navigator.permissions.query({ name } as unknown as PermissionDescriptor);
        if (r.state === 'denied') return true;
      } catch {
        /* браузер не знает такого имени — не мешает */
      }
    }
  } catch {
    /* нет Permissions API */
  }
  return false;
}

/** iPhone / iPad: там запрос разрешения — окно Safari, его не задаём при любом нажатии, только по кнопке компаса */
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let granted = false;
/** открытые компасы — после разрешения слушают датчики заново */
const onGrant = new Set<() => void>();

/**
 * Попросить у браузера датчики движения — только из нажатия (иначе браузер откажет). Новый Chrome на Android
 * без этого не даёт ни севера, ни датчика (владелец, 19.12.2026: строка «sensor NotAllowedError · perm ask»).
 */
export async function askSensors(): Promise<boolean> {
  const DOE = (typeof window !== 'undefined' ? window.DeviceOrientationEvent : undefined) as IosOrientation | undefined;
  if (!DOE?.requestPermission) return true;
  if (granted) return true;
  try {
    granted = (await DOE.requestPermission()) === 'granted';
  } catch {
    granted = false;
  }
  if (granted) onGrant.forEach((f) => f());
  return granted;
}

/**
 * Chrome на Android: разрешение на датчики — с первого нажатия на сайте (владелец, 19.12.2026: «как только открылась вкладка —
 * запрос к Chrome»; без нажатия браузер запрос не принимает). Один раз за заход; на iPhone — нет (там окно Safari).
 */
export function primeSensors() {
  if (typeof window === 'undefined' || isIos()) return;
  const DOE = window.DeviceOrientationEvent as IosOrientation | undefined;
  if (typeof DOE?.requestPermission !== 'function') return;
  const once = () => {
    window.removeEventListener('pointerup', once, true);
    window.removeEventListener('keyup', once, true);
    void askSensors();
  };
  window.addEventListener('pointerup', once, true);
  window.addEventListener('keyup', once, true);
}

export function useHeading(open: boolean) {
  const [heading, setHeading] = useState<number | null>(null);
  const [state, setState] = useState<CompassState>('idle');
  const smooth = useRef<{ x: number; y: number } | null>(null);
  const stop = useRef<(() => void) | null>(null);
  // что пришло от телефона — служебная строка под розой (только админу), пока компас молчит (владелец, 19.12.2026: в Chrome компас стоит)
  const [diag, setDiag] = useState('');

  const listen = useCallback((ask = false) => {
    stop.current?.();
    smooth.current = null;
    let got = false;
    const n = { abs: 0, absNull: 0, rel: 0, relNull: 0, sensor: 'none' };
    const report = () =>
      setDiag(`abs ${n.abs}/${n.absNull} · rel ${n.rel}/${n.relNull} · sensor ${n.sensor} · perm ${typeof (window.DeviceOrientationEvent as IosOrientation | undefined)?.requestPermission === 'function' ? 'ask' : '-'}`);
    const diagTimer = setInterval(report, 1000);
    // кто первым дал север — тот и ведёт стрелку (два источника не спорят)
    let src: 'ev' | 'sensor' | null = null;
    // браузер отдаёт только поворот без севера (часть встроенных браузеров и окон «На экран Домой») — компасом это не служит
    let rel = false;
    const take = (deg: number, from: 'ev' | 'sensor' = 'ev') => {
      if (src && src !== from) return;
      src = from;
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
      n.abs++;
      if (ev.alpha == null) return void n.absNull++;
      take((360 - ev.alpha + screenAngle()) % 360);
    };
    const onRel = (e: Event) => {
      const ev = e as Ev;
      n.rel++;
      if (ev.alpha == null) n.relNull++;
      if (typeof ev.webkitCompassHeading === 'number') take((ev.webkitCompassHeading + screenAngle()) % 360);
      else if (ev.absolute && ev.alpha != null) take((360 - ev.alpha + screenAngle()) % 360);
      else if (ev.alpha != null) rel = true;
    };
    window.addEventListener('deviceorientationabsolute', onAbs);
    window.addEventListener('deviceorientation', onRel);
    let sensor: OrientationSensor | null = null;
    const Ctor = (window as unknown as { AbsoluteOrientationSensor?: SensorCtor }).AbsoluteOrientationSensor;
    if (Ctor) {
      try {
        sensor = new Ctor({ frequency: 30, referenceFrame: 'screen' });
        const s = sensor;
        n.sensor = 'start';
        s.addEventListener('activate', () => (n.sensor = 'on'));
        s.addEventListener('reading', () => {
          const h = s.quaternion ? headingOfQuaternion(s.quaternion) : null;
          if (h != null) take(h, 'sensor');
        });
        s.addEventListener('error', (e) => (n.sensor = (e as Event & { error?: { name?: string } }).error?.name ?? 'error'));
        s.start();
      } catch (e) {
        n.sensor = (e as Error)?.name ?? 'error';
        sensor = null;
      }
    }
    const timer = setTimeout(async () => {
      if (got) return;
      if (!ask && (await sensorsBlocked())) return !got && setState('denied');
      if (!got) setState(rel ? 'relative' : ask ? 'ask' : 'none');
    }, ask ? 1500 : 3000);
    stop.current = () => {
      clearTimeout(timer);
      clearInterval(diagTimer);
      try {
        sensor?.stop();
      } catch {
        /* уже остановлен */
      }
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
    else listen(typeof DOE.requestPermission === 'function' && !granted);
    const again = () => listen();
    onGrant.add(again);
    return () => {
      onGrant.delete(again);
      stop.current?.();
      stop.current = null;
    };
  }, [open, listen]);

  /** iPhone: по нажатию — разрешение Safari, потом компас */
  const enable = useCallback(async () => {
    if (await askSensors()) listen();
    else setState('denied');
  }, [listen]);

  return { heading, state, enable, diag };
}
