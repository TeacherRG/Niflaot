/** «12 псуким» — the content of one pasuk in one language (src/psukim/content/NN.json = { ru, en, de }). */
export interface PasukWord {
  /** the Hebrew of this piece — the pieces in order make up the whole text of `PSUKIM[n].he` (spaces between them) */
  he: string;
  /** how it reads */
  tr: string;
  /** the meaning of the piece */
  t: string;
  /** the root, letters with dashes («צ-ו-ה»), if useful */
  root?: string;
  /** a short note about the word (grammar, a hint, a link to another pasuk) */
  note?: string;
}
export interface Titled {
  title: string;
  /** HTML: <p>, <b>, <i>, <span class="he"> only */
  text: string;
}
export interface PasukSource {
  /** «Раши», «Рамбам», «Тания» */
  who: string;
  /** exact place: «Раши к Дварим 33:4», «Мишне Тора, Законы изучения Торы 1:1» */
  ref: string;
  /** the words of the commentator in the original, short (optional) */
  he?: string;
  /** what he says — retold in our words, nothing added */
  text: string;
}
export interface PasukText {
  /** short name: «Тора цива» */
  name: string;
  /** the title of the lesson: «Тора — наследство каждого» */
  title: string;
  /** the source in words: «Дварим 33:4» */
  ref: string;
  /** the value of the pasuk: «Любовь к Торе» */
  value: string;
  translit: string;
  translation: string;
  words: PasukWord[];
  kids: {
    /** the idea in 2–4 sentences, for 8–12 */
    idea: string;
    /** pictures from life: «как…» */
    images: string[];
    stories: Titled[];
    /** games, crafts, experiments («STEM»), a chant */
    activities: Titled[];
    questions: string[];
    /** the mission of the day — one deed */
    mission: string;
    /** a short rhyme / chant to remember (our own) */
    chant?: string;
  };
  adults: {
    /** where the text comes from and what is around it (HTML) */
    context: string;
    /** the key concept / words explained (HTML) */
    meaning: string;
    sources: PasukSource[];
    /** what the Rebbe taught about it, with the reference (HTML) */
    rebbe: string;
    /** «Ґораа ле-поаль» — for practice */
    practice: string;
    /** questions to think about / discuss */
    questions: string[];
  };
}
export type PasukContent = Record<'ru' | 'en' | 'de', PasukText>;
