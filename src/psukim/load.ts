/** the content of a pasuk — loaded only when its page opens (src/psukim/content/NN.json) */
import type { PasukContent } from './types';

const files = import.meta.glob<{ default: PasukContent }>('./content/*.json');
export const loadPasuk = (n: number) => files[`./content/${String(n).padStart(2, '0')}.json`]?.().then((m) => m.default);
