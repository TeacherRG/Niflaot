/**
 * Очередь готовых записей голоса: реплика за репликой, с тишиной между ними («Профессиональная притча» — аудиоквест,
 * src/core/mashalAudio.ts). Один элемент <audio> на страницу: телефон (Safari) разрешает играть без нажатия только тот
 * элемент, который уже играл по нажатию, — поэтому `unlock()` зовут прямо в обработчике нажатия, а дальше реплики
 * сменяются сами. Браузер всё же не дал играть без нажатия — очередь встаёт на паузу: ▶ продолжит с того же места.
 * Музыки и эффектов нет — только записи. Web Audio не используется: записи лежат на другом адресе (хранилище проекта).
 */
import { useEffect, useMemo, useState } from 'react';

export interface Clip {
  /** место на экране, которое звучит (по нему страница его выделяет) */
  key: string;
  src: string;
  /** тишина после записи, мс */
  gap: number;
  /** длительность записи, с (из списка записей) */
  d?: number;
}
export type VoiceStatus = 'idle' | 'loading' | 'playing' | 'gap' | 'paused' | 'ended' | 'error';
export interface VoiceState {
  status: VoiceStatus;
  /** какая очередь (её называет страница: шаг, место) */
  tag: string;
  /** что звучит: номер в очереди и место */
  index: number;
  key: string;
  total: number;
}

const IDLE: VoiceState = { status: 'idle', tag: '', index: 0, key: '', total: 0 };

/** 0,05 с тишины (WAV, 8 кГц, 8 бит) — «разбудить» элемент по нажатию */
function silentWav(): string {
  const n = 400;
  const b = new Uint8Array(44 + n).fill(128);
  const v = new DataView(b.buffer);
  const put = (o: number, s: string) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  put(0, 'RIFF');
  v.setUint32(4, 36 + n, true);
  put(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  put(36, 'data');
  v.setUint32(40, n, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}

export class VoiceQueue {
  private audio: HTMLAudioElement | null = null;
  private ahead: HTMLAudioElement | null = null;
  private clips: Clip[] = [];
  private state: VoiceState = IDLE;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<(s: VoiceState) => void>();
  private unlocked = false;
  private hush = '';
  /** растёт с каждой новой очередью: ответ прежней записи (ended, отказ play) уже не к месту */
  private run = 0;

  subscribe(f: (s: VoiceState) => void) {
    this.listeners.add(f);
    return () => {
      this.listeners.delete(f);
    };
  }
  get snapshot() {
    return this.state;
  }
  private set(patch: Partial<VoiceState>) {
    this.state = { ...this.state, ...patch };
    for (const f of this.listeners) f(this.state);
  }

  private el(): HTMLAudioElement {
    if (this.audio) return this.audio;
    const a = new Audio();
    a.preload = 'auto';
    a.addEventListener('ended', () => this.onEnded(a));
    a.addEventListener('error', () => {
      if (a.src === this.hush || this.state.status === 'idle' || this.state.status === 'ended') return;
      this.clear();
      this.set({ status: 'error' });
    });
    a.addEventListener('playing', () => {
      if (a.src !== this.hush && this.state.status === 'loading') this.set({ status: 'playing' });
    });
    this.audio = a;
    return a;
  }

  /** в обработчике нажатия: после этого реплики могут сменяться сами (телефон) */
  unlock() {
    if (this.unlocked || typeof Audio === 'undefined') return;
    this.unlocked = true;
    try {
      const a = this.el();
      // очередь уже играет — элемент и так «разбужен»
      if (this.state.status === 'playing' || this.state.status === 'loading') return;
      this.hush ||= silentWav();
      a.src = this.hush;
      void a.play().catch(() => {});
    } catch {}
  }

  private clear() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  /** новая очередь — прежняя замолкает */
  play(clips: Clip[], tag = '') {
    this.clear();
    this.run++;
    this.clips = clips;
    if (!clips.length) {
      this.audio?.pause();
      this.set({ ...IDLE, tag });
      return;
    }
    this.set({ status: 'loading', tag, index: 0, key: clips[0].key, total: clips.length });
    this.start(0);
  }

  private start(i: number) {
    const clip = this.clips[i];
    if (!clip) return this.finish();
    const a = this.el();
    const run = this.run;
    this.set({ status: 'loading', index: i, key: clip.key });
    a.src = clip.src;
    a.currentTime = 0;
    a.play().then(
      () => {
        if (run === this.run && this.state.status === 'loading') this.set({ status: 'playing' });
      },
      (e: unknown) => {
        if (run !== this.run) return;
        const name = (e as { name?: string } | null)?.name;
        // прервано новой очередью или паузой — не ошибка
        if (name === 'AbortError') return;
        // браузер не дал играть без нажатия: ▶ продолжит
        if (name === 'NotAllowedError') return this.set({ status: 'paused' });
        this.set({ status: 'error' });
      },
    );
    // следующая запись грузится заранее — без заминки между репликами
    const next = this.clips[i + 1];
    if (next) {
      try {
        this.ahead ??= new Audio();
        this.ahead.preload = 'auto';
        this.ahead.src = next.src;
      } catch {}
    }
  }

  private onEnded(a: HTMLAudioElement) {
    if (a.src === this.hush) return;
    if (this.state.status !== 'playing' && this.state.status !== 'loading') return;
    const i = this.state.index;
    if (i + 1 >= this.clips.length) return this.finish();
    const gap = this.clips[i].gap;
    if (gap <= 0) return this.start(i + 1);
    this.set({ status: 'gap' });
    const run = this.run;
    this.timer = setTimeout(() => {
      this.timer = null;
      if (run === this.run && this.state.status === 'gap') this.start(i + 1);
    }, gap);
  }

  private finish() {
    this.clear();
    this.set({ status: 'ended' });
  }

  pause() {
    const s = this.state.status;
    if (s === 'playing' || s === 'loading') {
      this.audio?.pause();
      this.set({ status: 'paused' });
    } else if (s === 'gap') {
      // пауза в тишине между репликами: ▶ начнёт со следующей
      this.clear();
      this.set({ status: 'paused', index: this.state.index + 1, key: this.clips[this.state.index + 1]?.key ?? this.state.key });
      if (this.audio) this.audio.currentTime = 0;
      this.fresh = true;
    }
  }
  /** после паузы в тишине: следующая запись ещё не начата */
  private fresh = false;

  resume() {
    if (this.state.status !== 'paused' && this.state.status !== 'error') return;
    const a = this.el();
    const clip = this.clips[this.state.index];
    if (!clip) return this.finish();
    if (this.fresh || this.state.status === 'error' || a.src !== new URL(clip.src, location.href).href) {
      this.fresh = false;
      return this.start(this.state.index);
    }
    const run = this.run;
    this.set({ status: 'playing' });
    a.play().catch((e: unknown) => {
      if (run !== this.run) return;
      this.set({ status: (e as { name?: string } | null)?.name === 'NotAllowedError' ? 'paused' : 'error' });
    });
  }

  /** та же очередь — с начала */
  again() {
    if (!this.clips.length) return;
    this.clear();
    this.run++;
    this.fresh = false;
    this.start(0);
  }

  stop() {
    this.clear();
    this.run++;
    this.fresh = false;
    this.clips = [];
    try {
      this.audio?.pause();
    } catch {}
    if (this.state.status !== 'idle') this.set(IDLE);
  }
}

/** очередь голоса страницы: замолкает, когда страницу закрывают */
export function useVoiceQueue(): [VoiceState, VoiceQueue] {
  const q = useMemo(() => new VoiceQueue(), []);
  const [state, setState] = useState<VoiceState>(q.snapshot);
  useEffect(() => {
    const off = q.subscribe(setState);
    return () => {
      off();
      q.stop();
    };
  }, [q]);
  return [state, q];
}
