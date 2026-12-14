/**
 * Ровный звуковой выход для коротких записей голоса («Паровозик», «Святой язык», «Тающий стих»).
 *
 * Владелец, 14.12.2026: на его телефоне (приложение) — щелчки, а тот же новый файл на компьютере и на другом телефоне — чистый.
 * Значит, щёлкает не запись, а телефон: Android на каждую короткую фразу заново открывает звуковой выход (и Bluetooth-канал),
 * а после неё закрывает — на части телефонов это слышно щелчком в начале и в конце звука. Поэтому на Android звук
 * плеера идёт через один AudioContext, который держит выход открытым всё время, пока страница звучит; там же — громкость
 * (`GainNode`), чтобы оборвать фразу плавно, а не на середине волны.
 * Контекст включается только после нажатия (иначе браузер его не пустит); пока он не работает, плеер играет как раньше.
 * На iPhone — как раньше (жалоб нет, а прерывание звонком оставляет контекст на паузе).
 */
let ctx: AudioContext | null = null;
const gains = new WeakMap<HTMLMediaElement, GainNode>();
/** номер «включения» плеера: отложенная пауза плавной остановки не трогает фразу, начатую после неё */
const plays = new WeakMap<HTMLMediaElement, number>();

const android = () => typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

/** вызвать перед `play()`: на Android подключает плеер к общему выходу (один раз на плеер) */
export function steady(a: HTMLMediaElement): void {
  plays.set(a, (plays.get(a) ?? 0) + 1);
  if (!android()) return;
  try {
    ctx ??= new AudioContext({ latencyHint: 'playback' });
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
    const g = gains.get(a);
    if (g) {
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setValueAtTime(1, ctx.currentTime);
      return;
    }
    // подключить можно только работающий контекст: подключённый плеер звучит лишь через него
    if (ctx.state !== 'running') return;
    const gain = ctx.createGain();
    ctx.createMediaElementSource(a).connect(gain).connect(ctx.destination);
    gains.set(a, gain);
  } catch {}
}

/** остановить плеер плавно (≈ 30 мс), без щелчка; там, где громкостью управлять нельзя, — сразу */
export function softStop(a: HTMLMediaElement | null): void {
  if (!a || a.paused) return;
  const g = gains.get(a);
  if (g && ctx) {
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0, t + 0.03);
    const keep = plays.get(a);
    setTimeout(() => {
      if (plays.get(a) === keep) a.pause();
    }, 40);
    return;
  }
  try {
    a.pause();
  } catch {}
}

// вернулись на страницу — выход снова открыт (телефон ставит контекст на паузу, пока страница в фоне)
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && ctx && ctx.state !== 'running') void ctx.resume().catch(() => {});
  });
