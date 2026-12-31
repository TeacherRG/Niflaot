/** «Кто быстрее» с друзьями на сайте: комната на сервере (assistant/src/raceRoom.ts); связь — общая с другими играми (`useRoom`). */
import type { RaceView, RoomGame } from './raceRoom';
import { duelOnline, useRoom } from './liveDuel';

const BASE: string = (import.meta.env.VITE_ASSISTANT_URL ?? '').replace(/\/$/, '');
export const raceOnline = duelOnline;

export async function createRace(game: RoomGame): Promise<string> {
  const res = await fetch(`${BASE}/race/new`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game }) });
  if (!res.ok) throw new Error(`race/new: ${res.status}`);
  return ((await res.json()) as { code: string }).code;
}
export const useRaceRoom = (code: string, pid: string, onRelay?: (m: unknown) => void) => useRoom<RaceView>('race', code, pid, onRelay);
