/**
 * «Слушать слайды» (owner, 29.12.2026: «мы можем их озвучить, только слайд… подсвечивание того, что говорит диктор»): the
 * project's slides of a day read aloud, block by block, in the order of the page. A slide drawn by the project knows its
 * blocks — what each says and where it stands on the picture (`say` in slides.json, scripts/tanya-make-pages.ts): the
 * page frames the block that is heard. A slide without them (a picture sent by the owner) — its title and its text, the
 * whole slide is lit. scripts/prerender.ts writes the parts to dist/tts/ru/<slug>.json — the worker reads the text there.
 */
import { sentence, type Narration, type VoiceLang } from './speech';
import { hemshechNarration } from './hemshechNarration';

/** a block of a slide: what the voice says and its box on the picture — [left, top, width, height] in parts of the picture */
export interface SlideSay {
  t: string;
  b: [number, number, number, number];
}
interface SaidSlide {
  title: string;
  text: string;
  say?: SlideSay[];
}

export const tanyaSlidesSlug = (id: string) => `tanya-${id}`;
export const slideKey = (slide: number, block: number) => `sl|${slide}|${block}`;
/** the slide and the block of a key; null — not a slide's */
export function slideOfKey(key: string): [number, number] | null {
  const m = /^sl\|(\d+)\|(\d+)$/.exec(key);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

const HEBREW = /[\u0590-\u05FF][\u0590-\u05FF\s"'־-]*/g;
/** the voice reads one language: Hebrew terms of a slide are left out, with the brackets and dashes that held only them */
const oneLanguage = (s: string) =>
  s
    .replace(HEBREW, ' ')
    .replace(/\(\s*[,;:–—-]?\s*\)|«\s*»/g, '')
    .replace(/\s+([,.;:!?)»])/g, '$1')
    .replace(/([(«])\s+/g, '$1')
    .replace(/(^|[.!?…]\s)\s*[–—-]\s+/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

/** what is read, in order: [key, text] */
export function slideUnits(slides: SaidSlide[]): [string, string][] {
  const out: [string, string][] = [];
  slides.forEach((s, k) => {
    const units = s.say?.length ? s.say.map((u) => u.t) : [sentence(s.title), s.text];
    units.forEach((t, u) => {
      const said = oneLanguage(t);
      if (/\p{L}{2}/u.test(said)) out.push([slideKey(k, u), said]);
    });
  });
  return out;
}

export function slidesNarration(title: string, slides: SaidSlide[], lang: VoiceLang = 'ru'): Promise<Narration> {
  const units = slideUnits(slides);
  return hemshechNarration(title, units.map(([, t]) => t), lang, (i) => units[i][0]);
}
