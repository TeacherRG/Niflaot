/**
 * «Наше сообщество» — where in the world people learn with us and how many hours together (the window on the adults' home,
 * the button in the feed: `CommunitySheet.tsx`). The numbers are aggregated by the Worker from the visit statistics
 * (assistant/src/community.ts): countries and hours only — no names, no cities, no single visit — and cached there for an hour.
 * The last answer is kept on the device, so the window opens at once and still shows something offline.
 */
import { ASSISTANT_URL } from './assistant';
import { normCommunity, type Community } from './communityData';

export * from './communityData';

const KEY = 'niflaot:community';
const TIMEOUT_MS = 8000;

/** what the device last saw */
export function savedCommunity(): Community | null {
  try {
    return normCommunity(JSON.parse(localStorage.getItem(KEY) || 'null'));
  } catch {
    return null;
  }
}

/** The fresh answer, or null (no server, offline, not set up yet): the caller keeps what it has. */
export async function loadCommunity(): Promise<Community | null> {
  if (!ASSISTANT_URL) return null;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${ASSISTANT_URL.replace(/\/$/, '')}/community`, { headers: { Accept: 'application/json' }, signal: ctl.signal });
    if (!res.ok) return null;
    const data = normCommunity(await res.json());
    if (data) {
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch {}
    }
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

