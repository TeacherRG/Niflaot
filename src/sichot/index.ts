/**
 * «Сиха Ребе — текст и слайды» (`#/sicha[/<id>]`, SichaPage): the text of a talk of the Rebbe as the owner sent it (on the right) and
 * the project's slides explaining it (on the left) — as «Мишне Тора — глава в день». Slides — in Russian only for now.
 * Data: public/sichot/<id>/text.json (scripts: see CLAUDE.md, «Сиха Ребе — текст и слайды»), the slides — public/sichot/<id>/slides.json
 * + images in R2 under `sicha-<id>/` (rambam-slides/sicha-<id>/NN.webp in git, scripts/rambam-make-slides.ts).
 */
export interface SichaMeta {
  id: string;
  /** the week it is learned: the portion (as in parshiot.ts) and the day it opens */
  parsha: string;
  date: string;
  title: { he: string; ru: string };
  /** where the talk is: «Ликутей сихот», volume, talk */
  src: { he: string; ru: string };
  /** the «Нифлаот Ребе» lesson made from this talk, if any — its slug (rebbe-shemot), as in the address, without the folder's number */
  lesson?: string;
}
export const SICHOT: SichaMeta[] = [
  {
    id: 'ls-25-19-kislev-1',
    parsha: 'vayeshev',
    date: '2026-11-29',
    title: { he: 'גאולת י״ט כסלו — הכנה לגאולה העתידה', ru: 'Чудо в глазах народов' },
    src: { he: 'לקוטי שיחות, כרך כה, י״ט כסלו (א)', ru: '«Ликутей сихот», т. 25, 19 кислева, беседа 1 (5743, 5744)' },
    lesson: 'rebbe-vayishlach',
  },
  {
    id: 'ls-30-vayigash-1',
    parsha: 'vayigash',
    date: '2026-12-13',
    title: { he: 'ערבות יהודה — כל ישראל ערבים זה בזה', ru: 'Поручитель за брата' },
    src: { he: 'לקוטי שיחות, כרך ל, ויגש (א)', ru: '«Ликутей сихот», т. 30, Ваигаш, беседа 1 (5732, 5745)' },
    lesson: 'rebbe-vayigash',
  },
  {
    id: 'ls-25-vayechi-2',
    parsha: 'vayechi',
    date: '2026-12-20',
    title: { he: 'בנימין זאב יטרף — עבודת התשובה', ru: 'Волк, который терзает' },
    src: { he: 'לקוטי שיחות, כרך כה, ויחי (ב)', ru: '«Ликутей сихот», т. 25, Ваехи, беседа 2 (10 тевета 5744)' },
    lesson: 'rebbe-vayechi',
  },
  {
    id: 'ls-26-shemot-3',
    parsha: 'shemot',
    date: '2026-12-27',
    title: { he: 'זה שמי לעלם — הרחמים בהעלם', ru: 'Как Его имя?' },
    src: { he: 'לקוטי שיחות, כרך כו, שמות (ג)', ru: '«Ликутей сихот», т. 26, Шмот, беседа 3 (Шабат Шмот 5743)' },
    lesson: 'rebbe-shemot',
  },
  {
    id: 'ls-26-vaera-2',
    parsha: 'vaera',
    date: '2027-01-03',
    title: { he: 'ויבלע מטה אהרן — יכולת וממשלה', ru: 'Посох, а не змей' },
    src: { he: 'לקוטי שיחות, כרך כו, וארא (ב)', ru: '«Ликутей сихот», т. 26, Ваэра, беседа 2 (Шабаты Ваэра 5742 и 5745)' },
    lesson: 'rebbe-vaera',
  },
];
export const sichaById = (id?: string) => SICHOT.find((s) => s.id === id);
/** the talk of this week: the last whose day has come (none yet — the first) */
export const currentSicha = (today: string) => [...SICHOT].reverse().find((s) => s.date <= today) ?? SICHOT[0];
