/**
 * «Слова только из Торы» (владелец, 08.12.2026: «добавь Учу и Знаю для этих слов»): 533 слова Хумаша, которых нет в словаре
 * Пророков и Писаний (public/reading/torah/words/dict-<язык>.json = {номер Стронга: [словарная форма, перевод]}).
 * Прогресс — в общей колоде `niflaot:words` (синхронизируется) с ключом `t:<номер>`: как «Слова ґалахи» (`h:`), не входит в
 * сертификаты «N слов Танаха», план дня и напоминание. Коробки и интервалы — те же, что у «Моих слов».
 */
import { useEffect, useState } from 'react';
import { INTERVALS, KNOWN_BOX, readWordStore, setWordEntry, today, type WordStore } from './words';

const PREFIX = 't:';
const EVENT = 'niflaot:words';

export type TorahDict = Record<string, [string, string]>;
const dicts: Record<string, Promise<TorahDict | null>> = {};
export const loadTorahDict = (lang: 'ru' | 'en' | 'de') =>
  (dicts[lang] ??= fetch(`/reading/torah/words/dict-${lang}.json`)
    .then((r) => (r.ok ? (r.json() as Promise<TorahDict>) : null))
    .catch(() => null));

export function readTorahStore(): WordStore {
  return Object.fromEntries(
    Object.entries(readWordStore())
      .filter(([id]) => id.startsWith(PREFIX))
      .map(([id, v]) => [id.slice(PREFIX.length), v]),
  );
}
const put = (id: string, box: number, due: number) => setWordEntry(PREFIX + id, box, due);
export const tBox = (s: WordStore, id: string) => s[id]?.[1] ?? 0;
export const tMarkKnown = (id: string) => put(id, KNOWN_BOX, today() + INTERVALS[KNOWN_BOX]);
export const tMarkLearn = (id: string) => put(id, 1, today());
export const tUnmark = (id: string) => put(id, 0, 0);
export function tReview(id: string, remembered: boolean) {
  const box = tBox(readTorahStore(), id);
  if (remembered) {
    const next = Math.min(box + 1, INTERVALS.length - 1);
    put(id, next, today() + INTERVALS[next]);
  } else put(id, 1, today() + 1);
}
/** пора повторить сегодня (сначала — ждущие дольше) */
export const tDue = (s: WordStore) =>
  Object.entries(s)
    .filter(([, w]) => w[1] > 0 && w[2] <= today())
    .sort((a, b) => a[1][2] - b[1][2])
    .map(([id]) => id);

export function useTorahStore(): WordStore {
  const [s, set] = useState(readTorahStore);
  useEffect(() => {
    const on = () => set(readTorahStore());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return s;
}
