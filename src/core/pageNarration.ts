/**
 * «🔊 Прослушать страницу» (owner, 21.12.2026: «кнопка прослушать на любой странице, с голосом Gemini»): the text of the
 * page that is open, as it is on the screen, in parts for the worker (assistant/src/tts.ts, `POST /tts/<lang>/page`).
 * Read: headings, paragraphs, list items, cells — what is visible (a closed «▾» is not read), without the panels, the
 * buttons and what is marked `no-speak` / `aria-hidden`. The Names are said as in the lessons (`spoken`); Hebrew words
 * are left out of a Russian / English / German reading (the voice of one language would spell them).
 * The reader's own notes (`.tk-vnote`) are never sent; the pages of the account and the bookmarks have no button at all.
 */
import { ASSISTANT_URL } from './assistant';
import { group, partHash, sentence, spoken, type Narration, type SpokenLang } from './speech';

const BLOCKS = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,dt,dd,figcaption,td,th,summary,caption';
const SKIP =
  '.top,.tabbar,nav,header,footer,.site-foot,.review-plaque,.no-speak,[aria-hidden="true"],button,select,input,textarea,script,style,svg,[role="menu"],[role="dialog"],.listen,.page-listen,.ai-fab,.donate-fab,.sr-only,.tk-vnote,.tk-vtools';
const HEBREW = /[\u0590-\u05FF\uFB1D-\uFB4F]+(?:[״׳"'\-־][\u0590-\u05FF\uFB1D-\uFB4F]+)*[״׳]?/g;

const NAME = /^(?:ה׳|א-ל|צב-אות|אד-ני|אדנ-י|אדו-ני|שד-י|ש-די|אלו-ה|אלו-ק)$/;

/** the language the page is read in: the interface's (Ukrainian — by the Russian voice) */
export const pageLang = (ui: string): SpokenLang => (ui === 'he' ? 'he' : ui === 'en' || ui === 'de' ? ui : 'ru');

const clean = (s: string, lang: SpokenLang) => {
  let t = s.replace(/\s+/g, ' ').trim();
  if (lang !== 'he') {
    // a Name stays (said as in the lessons); any other Hebrew goes — a date «ה׳תשפ״ז» is not «Ашем»
    t = spoken(t.replace(HEBREW, (m) => (NAME.test(m) ? m : '')), lang)
      .replace(HEBREW, '')
      // what is left of a bracket or a dash that held only Hebrew
      .replace(/\(\s*[,;:–—-]?\s*\)|«\s*»|„\s*“|"\s*"/g, '')
      .replace(/\s+([,.;:!?)])/g, '$1')
      .replace(/([(«„])\s+/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s,.;:–—-]+/, '')
      .trim();
  }
  return /\p{L}{2}/u.test(t) ? t : '';
};

/** the paragraphs of the page now on the screen */
export function pageParagraphs(lang: SpokenLang, root: ParentNode = document.getElementById('root') ?? document.body): string[] {
  const out: string[] = [];
  for (const el of root.querySelectorAll<HTMLElement>(BLOCKS)) {
    if (el.closest(SKIP)) continue;
    // a block inside another block is read with it (a <p> in an <li>)
    if (el.parentElement?.closest(BLOCKS) && root.contains(el.parentElement.closest(BLOCKS))) continue;
    if (!el.getClientRects().length) continue;
    const copy = el.cloneNode(true) as HTMLElement;
    copy.querySelectorAll(SKIP + ',sup').forEach((n) => n.remove());
    let t = clean(copy.textContent ?? '', lang);
    if (!t) continue;
    if (/^H\d$/.test(el.tagName)) t = sentence(t);
    if (out[out.length - 1] !== t) out.push(t);
  }
  return out;
}

/** the page in parts, sent to the worker; null — nothing to read, or no worker */
export async function pageNarration(ui: string): Promise<Narration | null> {
  const lang = pageLang(ui);
  const title = document.title.split(' · ')[0];
  const paras = pageParagraphs(lang);
  // a page of tiles and buttons (games, the menu) has almost no text to read: «мало текста»
  if (!ASSISTANT_URL || paras.join(' ').length < 60) return null;
  const texts = group(paras).slice(0, 60);
  const r = await fetch(`${ASSISTANT_URL.replace(/\/$/, '')}/tts/${lang}/page`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ parts: texts }),
  });
  if (!r.ok) throw new Error(`page ${r.status}`);
  const { h } = (await r.json()) as { h: string[] };
  // the address is the same here and at the worker (one hash): a mismatch would play another part
  const mine = await Promise.all(texts.map((t) => partHash(lang, t)));
  if (mine.some((x, i) => x !== h[i])) throw new Error('page hash');
  return { v: 1, lang, parts: texts.map((text, i) => ({ h: h[i], text, label: title })) };
}
