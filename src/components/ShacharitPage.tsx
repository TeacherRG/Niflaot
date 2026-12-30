import { askSensors } from '../core/compass';
import '@fontsource/frank-ruhl-libre/400.css';
import '@fontsource/noto-serif-hebrew/hebrew-400.css';
import { useKeepAwake } from '../core/keepAwake';
import { useHideChromeOnScroll } from '../core/readingChrome';
import { useFitColumns } from '../core/fitColumns';
import { Fragment, lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadView, saveView, stripTaamim, type View } from '../core/reading';
import { translitSiddurToken, type TrLang as TranslitLang } from '../core/tehillimTranslit';
import { GLOSS, glossFor, glossWord, hasGloss, normalizeGlossWord } from '../core/siddurGloss';
import { markStudied } from '../core/habit';
import { type Prayer } from '../core/siddur';
import { chanukahDayOf, prayerNow, todaysConds, type SiddurCond } from '../core/siddurDay';
import { findWord, loadSiddurAudio, textPos, tracksOf, wordAt, type SiddurAudio } from '../core/siddurAudio';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { Colophon } from './Colophon';
import { TopBar } from './TopBar';
import { Sheet, useDismiss } from './ui';

const SiddurCompass = lazy(() => import('./SiddurCompass'));
import { ReadingSettings, useReadingLook } from './ReadingSettings';
import { GO_KEY, PRAYER_KEY, ReadingMenu, sectionId, type SectionName, type TrLang } from './ReadingMenu';
import { capFirst, latinGap } from '../core/glossPunct';

/** Только слова молитвы — собирает `scripts/build-siddur.py` из JSON сидура (без указаний и пояснений). */
const textUrl = (prayer: Prayer) => `/reading/siddur/${prayer}-he.json`;
const HEBREW_WORD = /[\u05D0-\u05EA\uFB1D-\uFB4F][\u05D0-\u05EA\u05BE\uFB1D-\uFB4F\u0591-\u05C7\u05F0-\u05F4'"]*/gu;

interface ShacharitText {
  version: string;
  sections: ({
    key: string;
    lines: string[];
    /** номер раздела в файле молитвы (записи чтеца и меню «Разделы» считают по нему); `off` — с какой его строки */
    src?: number;
    off?: number;
    /** вставлен страницей (отрывки Торы дня) — у записей чтеца его нет */
    extra?: boolean;
    /** отрывок Торы: книга и стихи по порядку — для пословного перевода (`torah/gloss/<язык>/<книга>.json`) */
    torah?: { k: string; refs: string[] };
  } & SectionName)[];
}

type TextStatus = 'loading' | 'ready' | 'missing' | 'error';

function isShacharitText(value: unknown): value is ShacharitText {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.version === 'string' &&
    Array.isArray(record.sections) &&
    record.sections.every(
      (s) =>
        !!s &&
        typeof s === 'object' &&
        typeof (s as Record<string, unknown>).title === 'string' &&
        Array.isArray((s as Record<string, unknown>).lines) &&
        ((s as Record<string, unknown>).lines as unknown[]).every((line) => typeof line === 'string'),
    )
  );
}

const HIGHLIGHT_RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5];
/** сколько ждать, пока запись встанет на нажатое слово (медленная сеть, Safari), прежде чем подсветка пойдёт за записью как есть */
const SEEK_WAIT = 8000;

/** Слово молитвы: номер по всему Шахариту (для подсветки), иврит, знаки после него, начинает ли фразу. */
interface Word {
  i: number;
  he: string;
  gap: string;
  /** открывающая скобка перед словом — «(הַשָּׁלוֹם)» */
  pre?: string;
  start: boolean;
  /** пометки перед словом (Амида: «зимой», «в пост»…) — ключи `siddur.note.<ключ>`; не слова, не подсвечиваются */
  notes?: string[];
  /** первое слово благословения Амиды — с большой первой буквой */
  big?: boolean;
  /** место в тексте выгрузки: раздел, строка, номер слова в строке (и скрытые вставки считаются) — `textPos`; по нему — записи (audio.json) */
  pos: number;
}
interface Line {
  lead: string;
  words: Word[];
  first: number;
  last: number;
  /** пометки после последнего слова строки */
  tail?: string[];
  /** строка начинает отдельную молитву или благословение — черта над ней */
  sep?: boolean;
  /** название молитвы над чертой — ключ `siddur.p.<ключ>` (Кадиш, Ашрей, Алейну…) */
  label?: string;
  /** часть, которую говорят только в миньяне (Кадиш, Кдуша, Бареху…) — ключ `siddur.p.<ключ>`; свёрнута, раскрывается нажатием */
  minyan?: string;
  /** заголовок раздела — над этой строкой, а не в начале раздела (⟦head⟧: «Песнь дня» — у строки «הַיּוֹם יוֹם …») */
  head?: boolean;
}

/**
 * Разметка текста (`build-siddur.py`): ⟦ключ⟧ — пометка (`siddur.note.<ключ>`); ⟦?усл⟧ … ⟦/⟧ — вставка, которую говорят, только когда
 * условие выполнено (⟦?!усл⟧ — когда нет); условия на сегодня — `todaysConds` (`src/core/siddurDay.ts`).
 */
/**
 * Начало отдельной молитвы — черта и большая первая буква, без подписи (владелец, 25.11.2026): ⟦b1⟧…⟦b19⟧, ⟦after⟧ — благословения
 * Амиды, ⟦p⟧ — молитвы и благословения других разделов; ⟦pr-<ключ>⟧ — то же с названием над чертой (`siddur.p.<ключ>`). Название — не слово.
 */
const BLESSING = /^(b\d+|bmusaf|after|p)$/;
const PRAYER_NAME = /^pr-([a-z0-9-]+)$/;
const TOKEN = new RegExp(`⟦\\?(!?)([a-z0-9]+)⟧|⟦/⟧|⟦([a-z0-9-]+)⟧|${HEBREW_WORD.source}`, 'gu');
/** что показывать: условия дня; `null` — всё, как в сидуре (с пометками) */
type Shown = ReadonlySet<string> | null;

/** Строки на слова; начало строки и фразы (после «:» и «.») — с большой буквы в транслите. Вставки не на сегодня — пропускаются. */
function splitLines(sections: ShacharitText['sections'], shown: Shown): Line[][] {
  let n = 0;
  return sections.map((section, si) =>
    section.lines
      .map((text, li): Line => {
        let ti = 0;
        const stack: boolean[] = [];
        const visible = () => stack.every(Boolean);
        const words: Word[] = [];
        let lead = '';
        let pending: string[] = [];
        let big = false;
        let sep = false;
        let label: string | undefined;
        let head = false;
        let start = true;
        let pos = 0;
        const text_ = (raw: string) => {
          if (!visible() || !raw) return;
          const last = words.at(-1);
          if (last) last.gap += raw;
          else lead += raw;
        };
        for (const m of text.matchAll(TOKEN)) {
          text_(text.slice(pos, m.index));
          pos = (m.index ?? 0) + m[0].length;
          if (m[2] !== undefined) stack.push(shown === null || shown.has(m[2]) !== (m[1] === '!'));
          else if (m[0] === '⟦/⟧') stack.pop();
          else if (m[3] !== undefined) {
            if (visible() && m[3] === 'head') head = true;
            else if (visible()) {
              const name = PRAYER_NAME.exec(m[3]);
              if (BLESSING.test(m[3]) || name) {
                big = true;
                if (!words.length) sep = true;
                if (name && !words.length) label = name[1];
              } else pending.push(m[3]);
            }
          } else if (!visible()) ti++;
          else {
            const prev = words.at(-1);
            if (prev) start = /[:.?!]/.test(prev.gap);
            // «׃» (соф пасук) — не часть слова, а конец стиха: «:» в иврите, точка в транслите и переводе
            const sof = m[0].endsWith('׃');
            words.push({ i: n++, pos: section.extra ? -1 : textPos(section.src ?? si, (section.off ?? 0) + li, ti++), he: sof ? m[0].slice(0, -1) : m[0], gap: sof ? ':' : '', start: start || big, ...(pending.length ? { notes: pending } : {}), ...(big ? { big } : {}) });
            pending = [];
            big = false;
          }
        }
        text_(text.slice(pos));
        const clean = (x: string) => x.replace(/\s+/g, ' ').replace(/\(\s+/g, '(').trim();
        for (const w of words) w.gap = clean(w.gap);
        // «(» в конце промежутка — начало следующего слова, а не хвост предыдущего
        words.forEach((w, k) => {
          const open = /\s*([([]+)$/.exec(w.gap);
          if (open && words[k + 1]) {
            w.gap = w.gap.slice(0, open.index);
            words[k + 1].pre = open[1];
          }
        });
        return {
          lead: clean(lead),
          words,
          first: words[0]?.i ?? n,
          last: words.at(-1)?.i ?? n,
          ...(pending.length ? { tail: pending } : {}),
          ...(sep ? { sep } : {}),
          ...(label ? { label } : {}),
          ...(head ? { head } : {}),
        };
      })
      .filter((line) => line.words.length > 0),
  );
}

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/**
 * Части, которые говорят только в миньяне (владелец, 30.11.2026: «Кдуша, Модим при повторении, Кадиш — скрытым элементом, при нажатии
 * раскрываться, чтобы не отвлекали того, кто молится сам»): Кадиш со своими продолжениями, Бареху с ответом, Кдуша, Модим де-рабанан;
 * целиком — раздел «Чтение Торы» и зимун Биркат ґа-мазон. Строка получает `minyan` — ключ названия (`siddur.p.<ключ>`).
 */
const MINYAN_SECTIONS: Record<string, string> = {
  'קריאת התורה': 'torah', 'אחרי הקריאה': 'torah', 'הוצאת ספר תורה': 'torah', 'ברכות התורה': 'torah', 'הגבהה': 'torah',
  'זימון': 'zimun', 'לבני זוג': 'couple',
};
/** свёрнуты всегда, «Я молюсь в миньяне» их не раскрывает: указания супругам в «Шма перед сном» (владелец, 02.12.2026) */
const ALWAYS_FOLDED = new Set(['couple']);
const MINYAN_NOTES: Record<string, string> = { kedusha: 'kedusha', 'modim-drabbanan': 'modim-drabbanan' };
const KADDISH_GOES_ON = ['יהא שלמא', 'תתקבל', 'עשה שלום', 'על ישראל'];
const BARCHU_GOES_ON = ['ברוך יי'];
const lineStart = (line: Line) => line.words.slice(0, 2).map((w) => normalizeGlossWord(w.he)).join(' ');

function markMinyan(sections: ShacharitText['sections'], lines: Line[][]): Line[][] {
  return lines.map((section, si) => {
    const whole = MINYAN_SECTIONS[sections[si].title];
    let open: { key: string; goesOn: string[] } | null = null;
    return section.map((line): Line => {
      if (whole) return { ...line, minyan: whole };
      const note = line.words[0]?.notes?.find((n) => MINYAN_NOTES[n]);
      if (note) {
        open = null;
        const notes = line.words[0].notes!.filter((n) => n !== note);
        const words = [{ ...line.words[0], notes: notes.length ? notes : undefined }, ...line.words.slice(1)];
        return { ...line, words, minyan: MINYAN_NOTES[note] };
      }
      if (line.label?.startsWith('kaddish') || line.label === 'barchu') {
        open = { key: line.label, goesOn: line.label === 'barchu' ? BARCHU_GOES_ON : KADDISH_GOES_ON };
        return { ...line, minyan: line.label };
      }
      if (open && !line.sep && open.goesOn.some((x) => lineStart(line).startsWith(x))) return { ...line, minyan: open.key };
      open = null;
      return line;
    });
  });
}

/** Строки раздела — подряд идущие строки одной части миньяна вместе. */
interface Group {
  id: string;
  minyan?: string;
  items: { line: Line; index: number }[];
}
function groupLines(si: number, section: Line[]): Group[] {
  const out: Group[] = [];
  section.forEach((line, index) => {
    const last = out.at(-1);
    // новая часть миньяна — с собственной строки с названием (Кадиш сразу после Кадиша — отдельно)
    if (last && line.minyan && last.minyan === line.minyan && !(line.label && line.label === line.minyan)) last.items.push({ line, index });
    else out.push({ id: `${si}:${index}`, minyan: line.minyan, items: [{ line, index }] });
  });
  // «Модим де-рабанан» — в начале благословения «Модим анахну лах», где его печатают сидуры и где его ищут (владелец, 01.12.2026),
  // а не после него
  out.forEach((g, k) => {
    const prev = out[k - 1];
    if (g.minyan === 'modim-drabbanan' && prev && !prev.minyan && lineStart(prev.items[0].line).startsWith('מודים')) [out[k - 1], out[k]] = [g, prev];
  });
  return out;
}
const MINYAN_KEY = 'niflaot:siddur-minyan';
/** «Все вставки» вместо «Только на сегодня» — помнится на устройстве */
const INSERTS_KEY = 'niflaot:siddur-inserts';

interface LineProps {
  line: Line;
  tr: View['tr'];
  lang: TranslitLang;
  pron: View['pron'];
  taamim: boolean;
  dir: View['trDir'];
  /** номер подсвеченного слова в этой строке, иначе -1 */
  active: number;
  /** вся строка уже прочитана */
  past: boolean;
  /** прочитанное бледнее — только пока идёт чтение (▶ или пауза); просто нажатие на слово ничего не гасит (владелец, 10.12.2026) */
  dim: boolean;
  onTap: (i: number) => void;
  translate?: boolean;
  glossary?: Glossary;
  /** язык пословного перевода (атрибут lang) */
  glossLang?: string;
  /** два столбца: слева транслит / перевод, справа иврит (владелец, 16.12.2026) */
  cols?: boolean;
  /** только перевод — обычным текстом, без иврита и транслита (владелец, 30.12.2026) */
  only?: boolean;
}

/**
 * Строка молитвы. Иврит — справа налево; с транслитом — слово крупно и под ним иврит (или наоборот, `trBig` — классом страницы),
 * направление строки — по выбору (`trDir`). Нажатие на слово — подсветка с него, прочитанные — бледнее.
 */
/** словарь раздела без перевода */
const EMPTY: Record<string, string> = {};
/** словарь молитвы или — у отрывка Торы — перевод каждого слова строки по порядку */
type Glossary = Record<string, string> | readonly string[];
const glossOf = (glossary: Glossary, words: Word[], k: number) =>
  Array.isArray(glossary) ? (glossary[k] ?? '…') : (glossWord(glossary as Record<string, string>, words.map((w) => w.he), k) ?? '…');
/** слова без своего перевода, которые относятся к следующему слову: «אֶת ה׳» — «den Ewigen», «שֶׁל עוֹלָם» — «der Welt» */
const GLOSS_FORWARD = new Set(['את', 'של']);
/**
 * Слова строки блоками: слово с пустым переводом — с предыдущим (שִׁשָּׁה עָשָׂר — «sechzehn»); первое в строке, «אֶת» и «שֶׁל» —
 * со следующим, последнее в строке — всегда с предыдущим.
 */
function glossGroups(glossary: Glossary, words: Word[]): number[][] {
  const out: number[][] = [];
  let pending: number[] = [];
  words.forEach((w, k) => {
    const empty = glossOf(glossary, words, k) === '' && !w.notes;
    const forward = GLOSS_FORWARD.has(normalizeGlossWord(w.he)) && k < words.length - 1;
    if (empty && out.length && !pending.length && !forward) out[out.length - 1].push(k);
    else if (empty) pending.push(k);
    else {
      out.push([...pending, k]);
      pending = [];
    }
  });
  if (pending.length) out.push(pending);
  return out;
}

/**
 * Пометки сидура: когда говорят вставку (зимой, в пост, в Рош ходеш…) и номер благословения Амиды. Только пояснение —
 * не слова молитвы: без `data-i`, не подсвечиваются и не читаются в транслите.
 */
function Notes({ keys }: { keys: string[] }) {
  const { t } = useI18n();
  return (
    <>
      {keys.map((k, i) => (
        <span key={i} className="sd-note" dir="auto">
          {t(`siddur.note.${k}` as MessageKey)}
        </span>
      ))}{' '}
    </>
  );
}

/** длина пословного перевода → размер: перевод всегда одной строкой, длинный — чуть мельче (строки ровные; владелец, 10.12.2026) */
const glSize = (g: string) => (g.length > 24 ? ' sd-gl-xl' : g.length > 17 ? ' sd-gl-l' : g.length > 12 ? ' sd-gl-m' : '');

const PrayerLine = memo(function PrayerLine({ line, tr, lang, pron, taamim, dir, active, past, dim, onTap, translate = false, glossary = {}, glossLang = 'de', cols = false, only = false }: LineProps) {
  const he = (x: string) => (taamim ? x : stripTaamim(x));
  const trs = useMemo(
    () => (tr === 'he' ? [] : line.words.map((w) => (w.start ? cap : (x: string) => x)(translitSiddurToken(stripTaamim(w.he), lang, pron)))),
    [line, tr, lang, pron],
  );
  // в переводе и транслите — знаки, как в русском, украинском, немецком: «:» иврита — точка (кроме «сказано:»), после неё и в начале
  // абзаца — большая буква (владелец, 17.12.2026)
  const gap = (k: number) => latinGap(line.words[k].gap, line.words[k].he);
  const gloss = (w: Word, k: number) => (w.big || w.start ? capFirst : (x: string) => x)(glossOf(glossary, line.words, k));
  const cls = (w: Word) => `rd-w${w.big ? ' sd-big' : ''}${w.i === active ? ' rd-on' : dim && (past || (active >= 0 && w.i < active)) ? ' rd-past' : ''}`;
  const heLine = (
    <div className="shacharit-line he" dir="rtl" lang="he">
      {line.lead && `${line.lead} `}
      {line.words.map((w, k) => {
        const tail = k === line.words.length - 1 && line.tail;
        return (
          <span key={w.i} className={tail ? 'sd-tail-hold' : undefined}>
            {w.notes && <Notes keys={w.notes} />}
            {w.pre}
            <span data-i={w.i} className={cls(w)} onClick={() => onTap(w.i)}>
              {he(w.he)}
            </span>
            <Gap g={w.gap} />{' '}
            {tail && <Notes keys={tail} />}
          </span>
        );
      })}
    </div>
  );
  // два столбца (владелец, 16.12.2026): слева — транслит и / или перевод строкой, справа — иврит; подсветка идёт по обоим
  // (слово слева — та же подсветка, но без `data-i`: место чтения и прокрутку ищут по ивриту)
  if (only && translate) {
    const groups = glossGroups(glossary, line.words);
    return (
      <p className="shacharit-line sd-only-gl" dir="ltr" lang={glossLang}>
        {groups.map((g, n) => {
          const head = g.find((k) => glossOf(glossary, line.words, k) !== '') ?? g[0];
          const first = line.words[g[0]];
          const last = line.words[g[g.length - 1]];
          const text = (line.words[head].big || first.big || first.start ? capFirst : (x: string) => x)(glossOf(glossary, line.words, head));
          const on = g.some((k) => line.words[k].i === active);
          const done = dim && (past || (active >= 0 && last.i < active));
          return (
            <Fragment key={first.i}>
              {g.map((k) => line.words[k].notes && <Notes key={k} keys={line.words[k].notes!} />)}
              <span data-i={first.i} className={`rd-w${first.big ? ' sd-big' : ''}${on ? ' rd-on' : done ? ' rd-past' : ''}`} onClick={() => onTap(first.i)}>
                {text && (first.pre ?? '') + text + gap(g[g.length - 1])}
              </span>{' '}
              {n === groups.length - 1 && line.tail && <Notes keys={line.tail} />}
            </Fragment>
          );
        })}
      </p>
    );
  }
  if (cols && (tr === 'duo' || (translate && tr === 'he'))) {
    const groups = translate ? glossGroups(glossary, line.words) : [];
    return (
      <div className="sd-cols">
        <div className="shacharit-line sd-col-l" dir="ltr" lang={lang}>
          {tr !== 'he' && (
            <p className="sd-col-tr">
              {line.words.map((w, k) => (
                <Fragment key={w.i}>
                  <span className={cls(w)} onClick={() => onTap(w.i)}>
                    {(w.pre ?? '') + trs[k] + gap(k)}
                  </span>{' '}
                </Fragment>
              ))}
            </p>
          )}
          {translate && (
            <p className="sd-col-gl" lang={glossLang}>
              {groups.map((g) => {
                const head = g.find((k) => glossOf(glossary, line.words, k) !== '') ?? g[0];
                const first = line.words[g[0]];
                const text = (line.words[head].big || first.big || first.start ? capFirst : (x: string) => x)(glossOf(glossary, line.words, head));
                if (!text) return null;
                const on = g.some((k) => line.words[k].i === active);
                const last = line.words[g[g.length - 1]];
                const done = dim && (past || (active >= 0 && last.i < active));
                return (
                  <Fragment key={first.i}>
                    <span className={`rd-w${on ? ' rd-on' : done ? ' rd-past' : ''}`} onClick={() => onTap(first.i)}>
                      {(first.pre ?? '') + text + gap(g[g.length - 1])}
                    </span>{' '}
                  </Fragment>
                );
              })}
            </p>
          )}
        </div>
        {heLine}
      </div>
    );
  }
  if (tr === 'he' && !translate) return heLine;
  // слово с пустым переводом — часть перевода соседнего (שִׁשָּׁה עָשָׂר — «sechzehn», ואחר כך — «und danach»): такие слова стоят
  // одним блоком, перевод — один над / под обоими (владелец, 01.12.2026: «одно немецкое слово над двумя ивритскими»)
  const groups = translate ? glossGroups(glossary, line.words) : line.words.map((_, k) => [k]);
  const word = (w: Word, k: number, solo: boolean) => (
    <span data-i={w.i} className={`shacharit-word ${cls(w)}`} onClick={() => onTap(w.i)}>
      {/* транслит — всегда, когда он выбран; пословный перевод — отдельной строкой под ним, а не вместо него
          (30.11.2026: с «Deutsch» в Минхе и Маариве пропадал весь транслит) */}
      {tr !== 'he' && (
        <span className="shacharit-word-tr" dir="ltr">
          {(w.pre ?? '') + trs[k] + gap(k)}
        </span>
      )}
      {solo && translate && tr === 'he' && (
        <span className={`shacharit-word-tr${glSize(gloss(w, k))}`} dir="ltr" lang={glossLang}>
          {(w.pre ?? '') + gloss(w, k) + gap(k)}
        </span>
      )}
      {(tr === 'duo' || (translate && tr === 'he')) && (
        <span className="shacharit-word-he he" dir="rtl" lang="he">
          {w.pre}
          {he(w.he)}
          <Gap g={w.gap} />
        </span>
      )}
      {solo && translate && tr !== 'he' && (
        <span className={`shacharit-word-gl${glSize(gloss(w, k))}`} dir="ltr" lang={glossLang}>
          {gloss(w, k)}
        </span>
      )}
    </span>
  );
  return (
    <div className={`shacharit-line shacharit-duo${tr === 'tr' ? ' shacharit-tr' : ''}`} dir={dir} lang={lang}>
      {groups.map((g, gi) => {
        const first = line.words[g[0]];
        // пометка конца строки («Ана бе-хоах»: אב״ג ית״ץ) — вместе с последним словом, чтобы не уехать на отдельный ряд
        const tail = gi === groups.length - 1 && line.tail;
        if (g.length === 1)
          return (
            <span key={first.i} className={tail ? 'sd-tail-hold' : undefined}>
              {first.notes && <Notes keys={first.notes} />}
              {word(first, g[0], true)}{' '}
              {tail && <Notes keys={tail} />}
            </span>
          );
        const head = g.find((k) => glossOf(glossary, line.words, k) !== '') ?? g[0];
        const last = g[g.length - 1];
        const text = (line.words[head].big || first.big || first.start ? capFirst : (x: string) => x)(glossOf(glossary, line.words, head));
        const gl = (
          <span className={`shacharit-word-${tr === 'he' ? 'tr' : 'gl'} shacharit-pair-gl${glSize(text)}`} dir="ltr" lang={glossLang}>
            {tr === 'he' ? (first.pre ?? '') + text + gap(last) : text}
          </span>
        );
        const on = g.some((k) => line.words[k].i === active);
        return (
          <span key={first.i} className={tail ? 'sd-tail-hold' : undefined}>
            {first.notes && <Notes keys={first.notes} />}
            <span className={`shacharit-pair${on ? ' rd-on' : ''}`}>
              {tr === 'he' && gl}
              <span className="shacharit-pair-words">{g.map((k) => <Fragment key={line.words[k].i}>{word(line.words[k], k, false)}</Fragment>)}</span>
              {tr !== 'he' && gl}
            </span>{' '}
            {tail && <Notes keys={tail} />}
          </span>
        );
      })}
    </div>
  );
});


export function ShacharitPage({ prayer = 'shacharit' }: { prayer?: Prayer }) {
  const { t, locale, ui } = useI18n();
  const [status, setStatus] = useState<TextStatus>('loading');
  const [data, setData] = useState<ShacharitText | null>(null);
  const [torah, setTorah] = useState<TorahNow | null>(null);
  const [glossaries, setGlossaries] = useState<Record<string, Record<string, string>>>({});
  // те же настройки, что у Теґилим (`niflaot:reading-view`); звука пока нет
  const [view, setView] = useState<View>(loadView);
  useReadingLook(view);
  const readerRef = useRef<HTMLElement>(null);
  // тонкая полоса под «☰ Разделы»: сколько молитвы уже прокручено (ревью сидура, 07.12.2026)
  const barRef = useRef<HTMLElement>(null);
  // the same line at the top of the screen in fullscreen (owner, 08.12.2026): there the page itself scrolls, not the window
  const fsBarRef = useRef<HTMLElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const art = readerRef.current?.querySelector('.shacharit-text');
      if (!art) return;
      const r = art.getBoundingClientRect();
      const span = r.height - window.innerHeight * 0.6;
      const k = span > 0 ? Math.min(1, Math.max(0, (window.innerHeight * 0.2 - r.top) / span)) : 0;
      for (const bar of [barRef.current, fsBarRef.current]) if (bar) bar.style.transform = `scaleX(${k})`;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // capture: the scroll of the fullscreen page (an element) too
    document.addEventListener('scroll', on, { passive: true, capture: true });
    window.addEventListener('resize', on);
    document.addEventListener('fullscreenchange', on);
    on();
    return () => {
      document.removeEventListener('scroll', on, { capture: true });
      document.removeEventListener('fullscreenchange', on);
      window.removeEventListener('resize', on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  const [fullscreenFallback, setFullscreenFallback] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  /**
   * «На весь экран» без системного режима (iPhone: Safari не даёт полный экран элементу страницы). Владелец, 02.12.2026: «на айфоне
   * нажимаю крестик — невозможно выйти; назад в браузере — ничего не происходит». ✕ звал устаревшую `toggleFullscreen` (она помнила
   * режим выключенным и включала его снова) — теперь режим читается из ref. Вход кладёт шаг в историю: «назад» выходит из режима,
   * а не со страницы; ✕ этот шаг снимает.
   */
  const fallbackRef = useRef(false);
  fallbackRef.current = fullscreenFallback;
  const enterFallback = useCallback(() => {
    setFullscreenFallback(true);
    setIsFullscreen(true);
    try {
      if (!(history.state as { sdFull?: boolean } | null)?.sdFull) history.pushState({ ...(history.state ?? {}), sdFull: true }, '');
    } catch {
      /* без истории — выход только ✕ */
    }
  }, []);
  const exitFallback = useCallback((fromBack = false) => {
    setFullscreenFallback(false);
    setIsFullscreen(false);
    try {
      if (!fromBack && (history.state as { sdFull?: boolean } | null)?.sdFull) history.back();
    } catch {
      /* без истории */
    }
  }, []);
  useEffect(() => {
    const back = () => {
      if (fallbackRef.current) exitFallback(true);
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, [exitFallback]);

  useEffect(() => {
    const sync = () => {
      const active = document.fullscreenElement === readerRef.current;
      quietUntil.current = Date.now() + 700;
      // телефон сам закрыл полноэкранный режим (ушли в другое приложение) — остаёмся «на весь экран» без системного режима
      const system = !active && !userExit.current && (hiddenInFull.current || document.visibilityState === 'hidden');
      userExit.current = false;
      hiddenInFull.current = false;
      setIsFullscreen(active || system);
      if (!document.fullscreenElement) setFullscreenFallback(system);
    };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  /**
   * Место чтения (владелец, 01.12.2026: «нажал полноэкранный режим — показывает с начала „Модэ ани“; вернулся из другого приложения —
   * опять с начала»): в полноэкранном режиме прокручивается сама страница молитвы, а не окно, — при входе и выходе прокрутка начиналась
   * заново. Слово у верхнего края запоминается при прокрутке (`niflaot:siddur-pos`, только эта вкладка, 3 часа) и возвращается
   * при входе в полноэкранный режим и выходе из него, при возвращении в приложение и после перезагрузки вкладки.
   */
  const anchorRef = useRef<number>(-1);
  const quietUntil = useRef(0);
  const userExit = useRef(false);
  const hiddenInFull = useRef(false);
  const fullNow = useRef(false);
  fullNow.current = isFullscreen;
  const scroller = (): HTMLElement | null => {
    const el = readerRef.current;
    return el && (document.fullscreenElement === el || el.classList.contains('sd-fullscreen-fallback')) ? el : null;
  };
  const topWord = useCallback((): number => {
    const box = scroller();
    const top = box ? box.getBoundingClientRect().top + 8 : (document.querySelector('.top')?.getBoundingClientRect().bottom ?? 0) + 60;
    const words = document.querySelectorAll<HTMLElement>('.shacharit-text [data-i]');
    let lo = 0;
    let hi = words.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const r = words[mid].getBoundingClientRect();
      if (r.height === 0) { lo = mid + 1; continue; }
      if (r.bottom >= top) { found = mid; hi = mid - 1; } else lo = mid + 1;
    }
    return found < 0 ? -1 : Number(words[found].dataset.i);
  }, []);
  const goTo = useCallback((i: number) => {
    if (i < 0) return;
    quietUntil.current = Date.now() + 700;
    const run = () => {
      const w = document.querySelector<HTMLElement>(`.shacharit-text [data-i="${i}"]`);
      if (!w) return;
      const box = scroller();
      if (box) box.scrollTop += w.getBoundingClientRect().top - box.getBoundingClientRect().top - 24;
      else w.scrollIntoView({ block: 'start' });
    };
    requestAnimationFrame(() => requestAnimationFrame(() => { run(); setTimeout(run, 250); }));
  }, []);
  const POS_KEY = `niflaot:siddur-pos:${prayer}`;
  useEffect(() => {
    let frame = 0;
    const save = () => {
      frame = 0;
      if (Date.now() < quietUntil.current) return;
      const i = topWord();
      if (i < 0) return;
      anchorRef.current = i;
      try { sessionStorage.setItem(POS_KEY, JSON.stringify({ i, t: Date.now(), fs: fullNow.current })); } catch { /* нет хранилища */ }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(save); };
    const main = readerRef.current;
    window.addEventListener('scroll', onScroll, { passive: true });
    main?.addEventListener('scroll', onScroll, { passive: true });
    const onVis = () => {
      if (document.visibilityState === 'hidden') { if (fullNow.current) hiddenInFull.current = true; }
      else goTo(anchorRef.current);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      main?.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [POS_KEY, topWord, goTo]);
  // вход в полноэкранный режим и выход — на то же место
  useEffect(() => { goTo(anchorRef.current); }, [isFullscreen, fullscreenFallback, goTo]);

  const toggleFullscreen = useCallback(async () => {
    const el = readerRef.current;
    if (!el) return;
    const here = topWord();
    if (here >= 0) anchorRef.current = here;
    quietUntil.current = Date.now() + 700;
    hiddenInFull.current = false;
    if (fallbackRef.current && document.fullscreenElement !== el) {
      exitFallback();
      return;
    }
    if (document.fullscreenElement === el) {
      userExit.current = true;
      await document.exitFullscreen?.();
      return;
    }
    if (document.fullscreenElement) await document.exitFullscreen?.();
    if (el.requestFullscreen) {
      try {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } catch {
        enterFallback();
      }
    } else enterFallback();
  }, [enterFallback, exitFallback]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && fallbackRef.current) exitFallback();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [exitFallback]);

  useEffect(() => {
    let active = true;
    const glosses = view.glossLang === 'none' ? undefined : GLOSS[view.glossLang][prayer];
    setGlossaries({});
    if (glosses)
      for (const g of glosses)
        fetch(g.url)
          .then((r) => (r.ok ? r.json() : {}))
          .then((x: unknown) => {
            if (active && x && typeof x === 'object') setGlossaries((all) => ({ ...all, [g.url]: x as Record<string, string> }));
          })
          .catch(() => {});
    fetch(textUrl(prayer))
      .then(async (response) => {
        if (response.status === 404) {
          if (active) setStatus('missing');
          return;
        }
        if (!response.ok) throw new Error(`Could not load Shacharit text (${response.status})`);
        const content: unknown = await response.json();
        if (!isShacharitText(content)) throw new Error('Invalid Shacharit text data');
        const shown = prayer === 'shacharit' || prayer === 'mincha' ? await withTorahReading(content, prayer) : { text: content, torah: null };
        if (active) {
          setTorah(shown.torah);
          setData(shown.text);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [prayer, view.glossLang]);

  // переход из меню «Разделы» другой молитвы: прокрутить к выбранному разделу, иначе — к началу
  useEffect(() => {
    if (status !== 'ready') return;
    let go: string | null = null;
    try {
      go = sessionStorage.getItem(GO_KEY);
      sessionStorage.removeItem(GO_KEY);
    } catch {
      /* нет хранилища */
    }
    // перезагрузка вкладки (телефон выгрузил её в фоне) — на прежнее место и в прежний вид
    type Saved = { i: number; t: number; fs?: boolean };
    let saved = null as Saved | null;
    if (go === null)
      try {
        const x = JSON.parse(sessionStorage.getItem(POS_KEY) ?? 'null') as Saved | null;
        if (x && typeof x.i === 'number' && Date.now() - x.t < 3 * 3600_000) saved = x;
      } catch {
        /* нет хранилища */
      }
    requestAnimationFrame(() => {
      // номер раздела — из файла молитвы; на странице разделы могли сдвинуться (отрывки Торы дня)
      const at = go === null ? -1 : sections.findIndex((s, i) => !s.extra && (s.src ?? i) >= Number(go));
      if (go !== null) document.getElementById(sectionId(at < 0 ? Number(go) : at))?.scrollIntoView({ block: 'start' });
      else if (saved) {
        anchorRef.current = saved.i;
        if (saved.fs) enterFallback();
        goTo(saved.i);
      } else window.scrollTo(0, 0);
    });
  }, [status]);

  useEffect(() => {
    document.title = `${t(PRAYER_KEY[prayer])} · ${t('reading.siddur')} · ${t('app.title')}`;
  }, [t, prayer]);

  const sections = useMemo(() => (data ? data.sections.map((section, index) => ({ ...section, id: sectionId(index) })) : []), [data]);
  // вставки Амиды — по календарю на сегодня; «Показать все вставки» — весь текст сидура с пометками
  const [allInserts, setAllInsertsState] = useState(() => {
    try {
      return localStorage.getItem(INSERTS_KEY) === 'all';
    } catch {
      return false;
    }
  });
  const setAllInserts = (all: boolean) => {
    setAllInsertsState(all);
    try {
      if (all) localStorage.setItem(INSERTS_KEY, 'all');
      else localStorage.removeItem(INSERTS_KEY);
    } catch {
      /* нет хранилища */
    }
  };
  const shown = useMemo<Shown>(() => (allInserts ? null : todaysConds(prayer)), [allInserts, prayer]);
  // Галель сегодня (Ханука, Рош ходеш, Хол ґа-моэд…): из Шахарита — переход к нему и обратно (владелец, 08.12.2026)
  const hallelToday = useMemo(() => {
    const c = todaysConds('shacharit');
    return c.has('hallel') ? 'full' : c.has('halfhallel') ? 'half' : null;
  }, []);
  // Рош ходеш: после «У-ва ле-Цион» — Мусаф (владелец, 10.12.2026)
  const musafToday = useMemo(() => todaysConds('shacharit').has('rc'), []);
  const lines = useMemo(() => (data ? markMinyan(data.sections, splitLines(data.sections, shown)) : []), [data, shown]);
  // пословный перевод отрывков Торы (ru / de / en): книга → {«глава:стих»: слова}; по разделу — слова строки подряд, нет стиха — без перевода
  const [torahBooks, setTorahBooks] = useState<Record<string, Record<string, string[]>>>({});
  const torahLang = view.glossLang === 'ru' || view.glossLang === 'de' || view.glossLang === 'en' ? view.glossLang : null;
  useEffect(() => {
    setTorahBooks({});
    if (!torahLang || !data) return;
    let active = true;
    for (const k of new Set(data.sections.flatMap((s) => (s.torah ? [s.torah.k] : []))))
      fetch(`/reading/torah/gloss/${torahLang}/${k}.json`)
        .then((r) => (r.ok ? r.json() : {}))
        .then((x: unknown) => {
          if (active && x && typeof x === 'object') setTorahBooks((all) => ({ ...all, [k]: x as Record<string, string[]> }));
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [torahLang, data]);
  const torahGl = useMemo(
    () =>
      sections.map((s) => {
        const book = s.torah && torahBooks[s.torah.k];
        if (!book || !s.torah) return undefined;
        const words = s.torah.refs.map((r) => book[r]);
        return words.every(Boolean) ? words.flat() : undefined;
      }),
    [sections, torahBooks],
  );
  const words = useMemo(() => lines.flat().flatMap((l) => l.words), [lines]);
  const groups = useMemo(() => lines.map((section, si) => groupLines(si, section)), [lines]);
  // части миньяна: свёрнуты; «Я молюсь в миньяне» — раскрыть все (помнится на устройстве)
  const [minyanAll, setMinyanAll] = useState(() => {
    try {
      return localStorage.getItem(MINYAN_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const setMinyan = (next: boolean) => {
    setMinyanAll(next);
    setOpened(new Set());
    try {
      if (next) localStorage.setItem(MINYAN_KEY, '1');
      else localStorage.removeItem(MINYAN_KEY);
    } catch {
      /* нет хранилища */
    }
  };
  const isOpen = (id: string, key?: string) => (key && ALWAYS_FOLDED.has(key) ? opened.has(id) : minyanAll !== opened.has(id));
  const heading = (section: { title: string; t?: Partial<Record<string, string>> }) => (
    <h2 className="shacharit-h">
      <span dir="rtl" lang="he">{section.title}</span>
      {ui !== 'he' && section.t?.[siteLang] && <small>{section.t[siteLang]}</small>}
    </h2>
  );
  const toggle = (id: string) =>
    setOpened((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  // свёрнутые слова подсветка пропускает
  const folded = useMemo(() => {
    const out = new Set<number>();
    for (const section of groups)
      for (const g of section)
        if (g.minyan && !isOpen(g.id, g.minyan)) for (const { line } of g.items) for (const w of line.words) out.add(w.i);
    return out;
  }, [groups, minyanAll, opened]);
  const nextShown = useCallback((i: number) => {
    let k = i;
    while (k < words.length && folded.has(k)) k++;
    return k;
  }, [folded, words.length]);
  const hasMinyan = groups.some((section) => section.some((g) => g.minyan && !ALWAYS_FOLDED.has(g.minyan)));
  const siteLang: TrLang = locale === 'ru' || locale === 'de' ? locale : 'en';
  // the Ukrainian interface — Ukrainian transliteration (01.12.2026)
  const translitLang: TranslitLang = ui === 'uk' ? 'uk' : siteLang;

  // подсветка, как в «Шнаим микра»: нажатие на слово — с него; ▶ — дальше сама, по длине слова и скорости
  const [active, setActive] = useState(-1);
  const [hl, setHl] = useState<'stopped' | 'playing' | 'paused'>('stopped');
  useKeepAwake(hl === 'playing');
  useHideChromeOnScroll();
  useFitColumns(readerRef, view.cols && !view.glOnly, [view.size, view.tr, view.glossLang, view.pron, view.taamim, prayer]);
  const [rate, setRate] = useState(1);
  const remainingMs = useRef<number | null>(null);
  const deadline = useRef(0);
  const total = words.length;
  // записи thetalkingsiddur.com (src/core/siddurAudio.ts): ▶ — голос, подсветка идёт за ним; «Только подсветка» — запись без звука;
  // «Только голос» — без подсветки. Части миньяна в записях нет — их слова пропускаются.
  const [audioData, setAudioData] = useState<SiddurAudio | null>(null);
  useEffect(() => {
    let alive = true;
    void loadSiddurAudio().then((x) => alive && setAudioData(x));
    return () => {
      alive = false;
    };
  }, []);
  const minyanWords = useMemo(() => new Set(lines.flat().filter((l) => l.minyan).flatMap((l) => l.words.map((w) => w.i))), [lines]);
  const tracks = useMemo(() => (audioData ? tracksOf(audioData, prayer, words, (i) => minyanWords.has(i)) : []), [audioData, prayer, words, minyanWords]);
  const withAudio = tracks.length > 0;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef(0);
  // перемотка, которая ещё не сработала: пока запись не встала на это место, подсветка её ждёт —
  // иначе в первые кадры (до loadedmetadata) currentTime = 0, подсветка прыгала к началу записи и страница прокручивалась туда же;
  // а Safari на iPhone перемотку до загрузки данных иногда пропускает — тогда она повторяется (не дольше SEEK_WAIT)
  const seekRef = useRef<{ time: number; until: number } | null>(null);
  const audioEl = () => (audioRef.current ??= new Audio());
  const startTrack = useCallback(
    (k: number, time: number) => {
      const audio = audioEl();
      const tr = tracks[k];
      trackRef.current = k;
      if (!audio.src.endsWith(tr.src.split('/').pop()!)) audio.src = tr.src;
      seekRef.current = time > 0.05 ? { time, until: Date.now() + SEEK_WAIT } : null;
      const seek = () => {
        const want = seekRef.current;
        if (want) audio.currentTime = want.time;
      };
      if (time <= 0.05) audio.currentTime = 0;
      else if (audio.readyState >= 1) seek();
      else audio.addEventListener('loadedmetadata', seek, { once: true });
      audio.playbackRate = rate;
      audio.muted = view.play === 'light';
      setActive(wordAt(tr, time));
      setHl('playing');
      // смена записи прерывает прошлый play() (AbortError) — это не ошибка
      audio.play().catch((e: unknown) => {
        if ((e as { name?: string })?.name !== 'AbortError') setHl('paused');
      });
    },
    [tracks, rate, view.play],
  );
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, [rate]);
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = view.play === 'light';
  }, [view.play]);
  useEffect(() => () => audioRef.current?.pause(), []);
  useEffect(() => {
    if (!withAudio || hl !== 'playing') return;
    const audio = audioEl();
    let frame = 0;
    const tick = () => {
      const tr = tracks[trackRef.current];
      const want = seekRef.current;
      if (want) {
        const there = !audio.seeking && audio.readyState >= 1 && Math.abs(audio.currentTime - want.time) < 0.75;
        if (there || Date.now() > want.until) seekRef.current = null;
        else {
          if (audio.readyState >= 1 && !audio.seeking) audio.currentTime = want.time;
          frame = requestAnimationFrame(tick);
          return;
        }
      }
      if (tr) {
        const w = wordAt(tr, audio.currentTime);
        setActive((cur) => (cur === w ? cur : w));
      }
      frame = requestAnimationFrame(tick);
    };
    const ended = () => {
      const next = trackRef.current + 1;
      if (next < tracks.length) startTrack(next, 0);
      else {
        setHl('stopped');
        markStudied();
      }
    };
    audio.addEventListener('ended', ended);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      audio.removeEventListener('ended', ended);
    };
  }, [withAudio, hl, tracks, startTrack]);
  useEffect(() => {
    if (hl !== 'playing' || active < 0 || withAudio) return;
    const letters = (words[active]?.he ?? '').replace(/[^א-ת]/g, '').length;
    const duration = remainingMs.current ?? (220 + Math.max(1, letters) * 90) / rate;
    remainingMs.current = null;
    deadline.current = Date.now() + duration;
    const timer = window.setTimeout(() => {
      const next = nextShown(active + 1);
      if (next >= total) {
        setHl('stopped');
        markStudied();
        return;
      }
      setActive(next);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [active, hl, rate, total, words, nextShown, withAudio]);
  useEffect(() => {
    if (active < 0) return;
    document.querySelector(`.shacharit-text [data-i="${active}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [active]);
  const onTap = useCallback(
    (i: number) => {
      remainingMs.current = null;
      setActive(i);
      if (i === total - 1) markStudied();
      if (withAudio && hl === 'playing') {
        const at = findWord(tracks, i);
        if (at) startTrack(at.track, at.time);
      }
    },
    [total, withAudio, hl, tracks, startTrack],
  );
  const play = () => {
    if (withAudio) {
      if (hl === 'playing') {
        audioEl().pause();
        setHl('paused');
        return;
      }
      const from = active >= 0 && active < total - 1 ? active : nextShown(0);
      const at = findWord(tracks, from) ?? { track: 0, time: 0 };
      startTrack(at.track, at.time);
      return;
    }
    if (hl === 'playing') {
      remainingMs.current = Math.max(0, deadline.current - Date.now());
      setHl('paused');
      return;
    }
    if (hl === 'stopped' && (active < 0 || active >= total - 1)) setActive(nextShown(0));
    remainingMs.current = hl === 'paused' ? remainingMs.current : null;
    setHl('playing');
  };
  const stop = () => {
    seekRef.current = null;
    audioRef.current?.pause();
    remainingMs.current = null;
    setHl('stopped');
    setActive(-1);
  };
  const hlLabel = withAudio
    ? t(hl === 'playing' ? 'reading.pause' : hl === 'paused' ? 'reading.resume' : 'siddur.listen')
    : t(hl === 'playing' ? 'shn.pauseHighlight' : hl === 'paused' ? 'shn.resumeHighlight' : 'shn.startHighlight');
  // «Только голос» — без подсветки
  const shownActive = withAudio && view.play === 'voice' && hl !== 'stopped' ? -1 : active;
  const setV = (next: View) => {
    setView(next);
    saveView(next);
  };
  /* folded by default — a small ▶ in the bottom-left corner that does not cover the text; the reader's choice is kept on this device */
  const [playerMin, setPlayerMinState] = useState(() => {
    try { return localStorage.getItem('niflaot:siddur-player-min') !== '0'; } catch { return true; }
  });
  const setPlayerMin = (next: (m: boolean) => boolean) =>
    setPlayerMinState((m) => {
      const v = next(m);
      try { localStorage.setItem('niflaot:siddur-player-min', v ? '1' : '0'); } catch { /* private mode */ }
      return v;
    });
  const scrollTo = (id: string) => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
  };

  return (
    <>
      <TopBar title={t('reading.title')} />
      <main ref={readerRef} className={`wrap rd shacharit-page${(view.tr === 'duo' || (view.tr === 'he' && (hasGloss(view.glossLang, prayer) || torahGl.some(Boolean)))) && view.trBig === 'he' ? ' shacharit-hebig' : ''}${fullscreenFallback ? ' sd-fullscreen-fallback' : ''}${` sd-v sd-v-${SD_STYLE}`}`}>
        {/* «☰ Разделы» и «⚙ Настройки чтения» — сразу под верхней панелью, заголовки ниже (владелец, 26.11.2026) */}
        <div className="rd-corner no-print">
          <ReadingMenu prayer={prayer} sections={sections} onGo={scrollTo} />
          <div className="sd-reader-actions">
            <ReadingSettings
              view={view}
              setV={setV}
              audio={withAudio}
              living={false}
              layout
              siddur={{
                allInserts: sections.some((x) => x.lines.some((l) => l.includes('⟦?'))) ? allInserts : null,
                setAllInserts,
                minyan: hasMinyan ? minyanAll : null,
                setMinyan,
              }}
            />
            {status === 'ready' && data && <SiddurInfo
                tip={withAudio ? 'siddur.tapAudio' : 'shn.tap'}
                today={allInserts ? <p className="sd-today">{t('siddur.allNote')}</p> : shown ? <TodayLine prayer={prayer} conds={shown} torah={torah} /> : null}
              />}
            <CompassButton moon={prayer === 'kiddush-levana'} />
            <button type="button" className="sd-fullscreen-btn" onClick={() => void toggleFullscreen()} aria-label={t('siddur.fs')} title={t('siddur.fs')} aria-pressed={isFullscreen}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
              <span className="sd-fs-lbl">{t('siddur.fs')}</span>
            </button>
          </div>
          <div className="sd-progress" aria-hidden="true"><i ref={barRef} /></div>
        </div>
        <header className="tk-head">
          <p className="tk-kicker">{t('reading.siddur')}</p>
          <h1>{t(PRAYER_KEY[prayer])}</h1>
          {status === 'loading' && <p className="rd-note" role="status">{t('reading.shacharitChecking')}</p>}
          {status === 'missing' && <p className="rd-note" role="status">{t('reading.shacharitMissing')}</p>}
          {status === 'error' && <p className="rd-note" role="alert">{t('reading.shacharitError')}</p>}
        </header>
        {status === 'ready' && data && (
          <>
            {(prayer === 'hallel' || prayer === 'musaf') && <SideBack side={prayer} />}
            <article className="shacharit-text">
              {sections.map((section, si) => (
                <section className="shacharit-section" id={section.id} key={section.id}>
                  {lines[si].length > 0 && !lines[si].some((l) => l.head) && heading(section)}
                  {groups[si].map((group) => {
                    const render = ({ line, index }: Group['items'][number], inBlock: boolean) => (
                      <Fragment key={index}>
                      {line.head && lines[si].findIndex((l) => l.head) === index && heading(section)}
                      <div className={`shacharit-prayer${line.sep && !(inBlock && index === group.items[0].index) ? ' sd-sep' : ''}`}>
                        {line.label && !(inBlock && line.label === group.minyan) && (
                          <div className="sd-bless" dir="auto">
                            {t(`siddur.p.${line.label}` as MessageKey)}
                          </div>
                        )}
                        {line.label && SONGS[line.label] && <SongPlayer src={SONGS[line.label]} />}
                        <PrayerLine
                          line={line}
                          tr={view.tr}
                          lang={translitLang}
                          pron={view.pron}
                          taamim={view.taamim}
                          dir={view.trDir}
                          active={shownActive >= line.first && shownActive <= line.last ? shownActive : -1}
                          past={shownActive > line.last}
                          dim={hl !== 'stopped'}
                          onTap={onTap}
                          translate={section.torah ? !!torahGl[si] : !!glossFor(view.glossLang, prayer, section.key)}
                          glossary={section.torah ? (torahGl[si] ?? EMPTY) : (glossaries[glossFor(view.glossLang, prayer, section.key)?.url ?? ''] ?? EMPTY)}
                          glossLang={view.glossLang}
                          cols={view.cols && !view.glOnly}
                          only={view.glOnly}
                        />
                      </div>
                      </Fragment>
                    );
                    if (!group.minyan) return group.items.map((item) => render(item, false));
                    const open = isOpen(group.id, group.minyan);
                    const bodyId = `sd-mn-${group.id.replace(':', '-')}`;
                    return (
                      <div key={group.id} className={`shacharit-prayer sd-sep sd-minyan${open ? ' open' : ''}`}>
                        {/* как подпись молитвы («АШРЕЙ»), рядом — стрелка: нажатие раскрывает на этом месте (владелец, 30.11.2026) */}
                        <button
                          type="button"
                          className="sd-minyan-head"
                          aria-expanded={open}
                          aria-controls={bodyId}
                          title={`${t(group.minyan === 'zimun' ? 'siddur.mn.zimun' : group.minyan === 'couple' ? 'siddur.mn.couple' : 'siddur.mn.only')} · ${t(open ? 'siddur.mn.hide' : 'siddur.mn.show')}`}
                          onClick={() => toggle(group.id)}
                        >
                          <span className="sd-bless sd-minyan-name" dir="auto">{t(`siddur.p.${group.minyan}` as MessageKey)}</span>
                          <small className="sd-minyan-hint no-print">
                            {t(group.minyan === 'zimun' ? 'siddur.mn.zimun' : group.minyan === 'couple' ? 'siddur.mn.couple' : 'siddur.mn.only')} — {t(open ? 'siddur.mn.hide' : 'siddur.mn.show').toLowerCase()}
                          </small>
                          <span className="sd-minyan-arrow no-print" aria-hidden="true" />
                        </button>
                        {open && <div id={bodyId}>{group.items.map((item) => render(item, true))}</div>}
                      </div>
                    );
                  })}
                  {prayer === 'shacharit' && hallelToday && section.title === 'תפילת העמידה' && <SideGo side="hallel" half={hallelToday === 'half'} />}
                  {prayer === 'shacharit' && musafToday && section.title === 'אשרי ובא לציון' && <RtGo rc />}
                  {prayer === 'shacharit' && !musafToday && section.title === 'עלינו לשבח' && <RtGo />}
                  {prayer === 'shacharit' && musafToday && hallelToday && section.title === 'קדיש יתום' && (
                    <TorahGo
                      onGo={() => {
                        const at = sections.findIndex((s, i) => !s.extra && (s.src ?? i) >= AFTER.hallel);
                        if (at >= 0) document.getElementById(sectionId(at))?.scrollIntoView({ block: 'start' });
                      }}
                    />
                  )}
                </section>
              ))}
            </article>
            {(prayer === 'hallel' || prayer === 'musaf') && <SideBack side={prayer} end />}
            {prayer === 'rabbeinu-tam' && musafToday && <RtEnd />}
            <div className="sd-progress sd-fs-progress" aria-hidden="true">
              <i ref={fsBarRef} />
            </div>
            <button
              type="button"
              className="sd-fullscreen-exit"
              onClick={() => void toggleFullscreen()}
              aria-label={t('siddur.fsExit')}
              title={t('siddur.fsExit')}
            >
              <span aria-hidden="true">✕</span>
            </button>
            {total > 0 && (
              <div className={`rd-audio-float no-print${playerMin ? ' sd-player-min' : ''}`} role="group" aria-label={t('shn.highlightControls')} onPointerUp={showTip}>
                <button type="button" className="btn" onClick={play} aria-label={hlLabel} data-tip={hl === 'playing' ? hlLabel : withAudio ? t('siddur.tip.play') : hlLabel}>
                  {hl === 'playing' ? '⏸' : '▶'}
                  <span className="rd-lbl"> {hlLabel}</span>
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={stop}
                  disabled={hl === 'stopped' && active < 0}
                  aria-label={t('reading.stop')}
                  data-tip={t('siddur.tip.stop')}
                >
                  <span className="rd-stop-sq" aria-hidden="true" /><span className="rd-lbl"> {t('reading.stop')}</span>
                </button>
                <button
                  type="button"
                  className="rd-rate sd-rate-button"
                  onClick={() => setRate((current) => HIGHLIGHT_RATES[(HIGHLIGHT_RATES.indexOf(current) + 1) % HIGHLIGHT_RATES.length])}
                  aria-label={t('reading.speed')}
                  data-tip={t('siddur.tip.rate')}
                >
                  {rate}×
                </button>
                <button type="button" className="sd-player-fold" onClick={() => setPlayerMin((m) => !m)} aria-label={t(playerMin ? 'siddur.player.show' : 'siddur.player.hide')} aria-expanded={!playerMin}>
                  <span aria-hidden="true">{playerMin ? '▴' : '▾'}</span>
                </button>
              </div>
            )}
            {torah && <p className="shacharit-credit">{t('torah.source')}</p>}
            {withAudio && (
              <p className="shacharit-credit">
                {t('siddur.audioCredit')}{' '}
                <a href="https://thetalkingsiddur.com/" target="_blank" rel="noopener noreferrer">The Talking Siddur</a>
              </p>
            )}
          </>
        )}
        <Colophon />
      </main>
    </>
  );
}

/** напетая запись к молитве (песня — слова повторяются, поэтому без подсветки): отдельный плеер над текстом.
 * «Ґа-нерот галалу» — «Нихоах» №4, ניגוני חסידי חב״ד, с разрешения (владелец, 06.12.2026). */
const SONGS: Record<string, string> = { haneirot: 'reading/siddur/haneirot-halalu.mp3' };

function SongPlayer({ src }: { src: string }) {
  const { t } = useI18n();
  return (
    <div className="sd-song no-print">
      <span className="sd-song-h">{t('siddur.song')}</span>
      <audio controls preload="none" src={src} />
      <small className="sd-song-credit">{t('siddur.songCredit')}</small>
    </div>
  );
}

/** конец стиха «:» (соф пасук) — заметнее, чтобы длинный текст не сливался (ревью сидура, 07.12.2026) */
function Gap({ g }: { g?: string }) {
  if (!g) return null;
  const k = g.indexOf(':');
  if (k < 0) return <>{g}</>;
  return (
    <>
      {g.slice(0, k)}
      <span className="sd-sof">:</span>
      {g.slice(k + 1)}
    </>
  );
}

const AMIDAH: readonly Prayer[] = ['shacharit', 'musaf', 'mincha', 'maariv', 'beginners'];

/**
 * «Сегодня в сидуре: 3-й день Хануки — добавлено «Аль ґа-нисим», Галель; без Тахануна» — что календарь добавил и убрал
 * (ревью сидура, 07.12.2026: вставки появлялись и пропадали молча). Пусто — строки нет.
 */
/** оформление сидура — «премиальный» (владелец выбрал из трёх образцов «והוא רחום», 08.12.2026): классы `sd-v sd-v-premium` */
const SD_STYLE = 'premium';

function TodayLine({ prayer, conds, torah, compact = false }: { prayer: Prayer; conds: ReadonlySet<string>; torah?: TorahNow | null; compact?: boolean }) {
  const { t, locale } = useI18n();
  const [closed, setClosed] = useState(false);
  const has = (c: SiddurCond) => conds.has(c);
  const days: string[] = [];
  if (has('chanukah')) {
    days.push(t('siddur.td.chanukah', { n: chanukahDayOf(prayer) || 1 }));
  }
  if (has('purim')) days.push(t('siddur.td.purim'));
  if (has('rc')) days.push(t('siddur.td.rc'));
  if (has('pesach') || has('sukkot')) days.push(t('siddur.td.cholhamoed'));
  if (has('fast') || has('taanit')) days.push(t('siddur.td.fast'));
  if (has('tishabav')) days.push(t('siddur.td.av9'));
  if (has('aseret')) days.push(t('siddur.td.aseret'));
  const amidah = AMIDAH.includes(prayer);
  const added: string[] = [];
  const n = (k: string) => t(`siddur.td.n.${k}` as MessageKey);
  if (has('hanisim') && (amidah || prayer === 'birkat-hamazon')) added.push(n('hanisim'));
  if (has('yaale') && (amidah || prayer === 'birkat-hamazon')) added.push(n('yaale'));
  if (has('aseret') && amidah) added.push(n('aseret'));
  if (has('fast') && prayer === 'mincha') added.push(n('aneinu'));
  if (has('av9') && prayer === 'mincha') added.push(n('nachem'));
  if (has('havdalah') && prayer === 'maariv') added.push(n('havdalah'));
  if (has('avinu') && prayer !== 'maariv') added.push(n('avinu'));
  if (has('hallel') && (prayer === 'shacharit' || prayer === 'hallel')) added.push(n(has('halfhallel') ? 'halfhallel' : 'hallel'));
  const parts: string[] = [];
  if (added.length) parts.push(t('siddur.td.added', { x: added.join(', ') }));
  if ((prayer === 'shacharit' || prayer === 'mincha') && !has('tachanun')) parts.push(t('siddur.td.noTachanun'));
  if (amidah && prayer !== 'beginners') parts.push(t('siddur.td.season', { x: [n(has('geshem') ? 'geshem' : 'tal'), ...(has('matar') ? [n('matar')] : [n('bracha')])].join(', ') }));
  if (torah) parts.push(t('siddur.td.torah', { x: torah.sum[locale === 'ru' || locale === 'de' ? locale : 'en'] }));
  if (!days.length && !parts.length) return null;
  if (compact) {
    if (closed) return null;
    return (
      <div className="sd-today-c no-print">
        <details>
          <summary>
            <b>{t('siddur.td.lead')}</b>
            {days.length > 0 && <> · {days.join(', ')}</>}
          </summary>
          {parts.length > 0 && <p>{parts.join('; ')}.</p>}
        </details>
        <button type="button" className="sd-today-x" onClick={() => setClosed(true)} aria-label={t('menu.close')}>×</button>
      </div>
    );
  }
  return (
    <p className="sd-today no-print">
      <b>{t('siddur.td.lead')}</b>
      {days.length > 0 && <> · {days.join(', ')}</>}
      {parts.length > 0 && <>: {parts.join('; ')}.</>}
    </p>
  );
}

/**
 * Подсказки страницы — в кнопке «ⓘ» рядом с «На весь экран», не на экране (владелец, 16.12.2026: «на экране постоянно
 * они не должны быть»): как слушать и нажимать на слова, а на телефоне вертикально — «Поверните телефон боком».
 */
function SiddurInfo({ tip, today }: { tip: MessageKey; today?: React.ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close);
  const portrait = typeof matchMedia === 'function' && matchMedia('(orientation: portrait) and (max-width: 640px)').matches;
  return (
    <div className="tk-print sd-info" ref={root}>
      <button type="button" className="sd-fullscreen-btn sd-info-btn" aria-label={t('tanakh.info')} title={t('tanakh.info')} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span aria-hidden="true">ⓘ</span>
      </button>
      {open && (
        <div className="lang-list tk-print-list tk-info-list sd-info-list" role="dialog" aria-label={t('tanakh.info')}>
          {today}
          <p>{t(tip)}</p>
          {portrait && <p>📱⟲ {t('siddur.rotate')}</p>}
        </div>
      )}
    </div>
  );
}

/** 🧭 — компас «Часов» в окне: Йерушалаим, в Кидуш Левана — Луна */
function CompassButton({ moon }: { moon: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="sd-fullscreen-btn sd-info-btn" aria-label={t('clock.dock.compass')} title={t('clock.dock.compass')} onClick={() => {
          void askSensors();
          setOpen(true);
        }}>
        <span aria-hidden="true">🧭</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('clock.dock.compass')} closeLabel={t('menu.close')}>
        <Suspense fallback={<p className="clk-note">…</p>}>{open && <SiddurCompass moon={moon} />}</Suspense>
      </Sheet>
    </>
  );
}

/** пальцем: подсказка кнопки плеера видна 2 с после нажатия (мышью — при наведении, CSS) */
function showTip(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType === 'mouse') return;
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
  if (!btn) return;
  for (const b of e.currentTarget.querySelectorAll('.tip-on')) b.classList.remove('tip-on');
  btn.classList.add('tip-on');
  window.setTimeout(() => btn.classList.remove('tip-on'), 2000);
}

type TorahNow = import('../core/torahReading').TorahReading & { sum: Record<'ru' | 'en' | 'de', string> };

/**
 * Чтение Торы — на своём месте в молитве (владелец, 07.12.2026: «раздел чтения Торы в меню сидура в соответствующем месте — после
 * Тахануна или Амиды»): в Шахарите раздел «קריאת התורה» делится после благословения «Перед чтением», между ним и «После чтения» —
 * отрывки дня, по разделу на алию; в день без чтения раздела нет. В Минху поста — вынос свитка, благословения, отрывки и поднятие
 * перед Амидой (`torah-he.json`). Какой отрывок — `src/core/torahReading.ts`; номера разделов файла (`src`, `off`) сохраняются —
 * по ним записи чтеца и меню других молитв.
 */
async function withTorahReading(text: ShacharitText, prayer: 'shacharit' | 'mincha'): Promise<{ text: ShacharitText; torah: TorahNow | null }> {
  const m = await import('../core/torahReading');
  const { prayerDay } = await import('../core/siddurDay');
  const base = text.sections.map((s, i) => ({ ...s, src: i }));
  const reading = m.readingsOn(prayerDay(prayer), m.inIsraelNow()).find((r) => r.mincha === (prayer === 'mincha'));
  const at = base.findIndex((s) => s.title === 'קריאת התורה');
  if (!reading) {
    // нет чтения — нет и раздела (в Минху его и так нет)
    return { text: { ...text, sections: at < 0 ? base : base.filter((_, i) => i !== at) }, torah: null };
  }
  const books = await Promise.all(reading.aliyot.map((a) => m.loadBook(a.k)));
  const aliyot: ShacharitText['sections'] = reading.aliyot.map((a, i) => {
    const name = m.BOOK_NAME[a.k];
    const second = i > 0 && a.p !== undefined && reading.aliyot[i - 1].p !== undefined && a.p !== reading.aliyot[i - 1].p;
    const ref = m.span(a.b, a.e);
    return {
      key: `Torah/${a.n}`,
      title: `${m.ALIYAH_HE[a.n] ?? a.n} · ${name.he} ${m.spanHe(a.b, a.e)}`,
      t: {
        ru: `${ALIYAH_T.ru[a.n] ?? a.n}${second ? ' (второй свиток)' : ''} · ${name.ru} ${ref}`,
        en: `${ALIYAH_T.en[a.n] ?? a.n}${second ? ' (second scroll)' : ''} · ${name.en} ${ref}`,
        de: `${ALIYAH_T.de[a.n] ?? a.n}${second ? ' (zweite Rolle)' : ''} · ${name.de} ${ref}`,
      },
      lines: [m.versesOf(books[i], a.b, a.e).join(' ')],
      torah: { k: a.k, refs: m.verseKeys(books[i], a.b, a.e) },
      extra: true,
      sub: true,
    };
  });
  const sum = { ru: m.summary(reading, 'ru'), en: m.summary(reading, 'en'), de: m.summary(reading, 'de') };
  const torah = { ...reading, sum };
  if (prayer === 'shacharit' && at >= 0) {
    const sec = base[at];
    // благословение перед чтением — строка с «אֲשֶׁר בָּחַר־בָּנוּ» (в файле — 10-я)
    const k = sec.lines.findIndex((l) => /אשר בחר.?בנו/.test(l.replace(/[\u0591-\u05C7]/g, '')));
    if (k < 0) return { text: { ...text, sections: [...base.slice(0, at + 1), ...aliyot, ...base.slice(at + 1)] }, torah };
    const before = { ...sec, lines: sec.lines.slice(0, k + 1).map((l, i) => (i === k ? l.replace(/^⟦p⟧ /, '⟦pr-torah-before⟧ ') : l)) };
    const after = {
      ...sec,
      key: `${sec.key}:after`,
      title: 'אחרי הקריאה',
      t: { ru: 'После чтения', en: 'After the reading', de: 'Nach der Lesung' },
      lines: sec.lines.slice(k + 1).map((l, i) => (i === 0 ? l.replace(/^⟦p⟧ /, '⟦pr-torah-after⟧ ') : l)),
      off: k + 1,
      sub: true,
    };
    return { text: { ...text, sections: [...base.slice(0, at), before, ...aliyot, after, ...base.slice(at + 1)] }, torah };
  }
  // Минха поста: перед Амидой
  const fixed = (await fetch('/reading/siddur/torah-he.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)) as ShacharitText | null;
  if (!fixed) return { text: { ...text, sections: base }, torah: null };
  const part = (title: string) => {
    const s = fixed.sections.find((x) => x.title === title);
    // «Эль эрех апаим» в Минху не говорят
    return s ? [{ ...s, lines: s.lines.filter((l) => !l.includes('⟦erechapayim⟧')), extra: true }] : [];
  };
  const amidah = base.findIndex((s) => s.title === 'תפילת העמידה');
  // в меню — один раздел «Чтение Торы», остальное — его части
  const ins = [...part('הוצאת ספר תורה'), ...part('ברכות התורה'), ...aliyot, ...part('הגבהה')].map((s, i) =>
    i === 0 ? { ...s, title: 'קריאת התורה', t: { ru: 'Чтение Торы', en: 'Torah reading', de: 'Toralesung' } } : { ...s, sub: true },
  );
  const where = amidah < 0 ? base.length : amidah;
  return { text: { ...text, sections: [...base.slice(0, where), ...ins, ...base.slice(where)] }, torah };
}

const ALIYAH_T: Record<'ru' | 'en' | 'de', Record<string, string>> = {
  ru: { 1: 'Коэн', 2: 'Леви', 3: 'Третий', 4: 'Четвёртый', 5: 'Пятый', 6: 'Шестой', 7: 'Седьмой', M: 'Мафтир' },
  en: { 1: 'Kohen', 2: 'Levi', 3: 'Third', 4: 'Fourth', 5: 'Fifth', 6: 'Sixth', 7: 'Seventh', M: 'Maftir' },
  de: { 1: 'Kohen', 2: 'Levi', 3: 'Dritter', 4: 'Vierter', 5: 'Fünfter', 6: 'Sechster', 7: 'Siebter', M: 'Maftir' },
};


/** `#/reading/siddur` без молитвы — молитва по времени (`prayerNow`); адрес меняется без новой записи в истории */
/** куда вернуться из Галеля: номер раздела Шахарита в файле молитвы — «Чтение Торы» (нет его сегодня — следующий) */
const BACK_KEY = 'niflaot:siddur-back';
/** раздел Шахарита, куда возвращаться: после Галеля — «Чтение Торы», после Мусафа — «Кавэ» */
const AFTER = { hallel: 9, musaf: 13 } as const;
/** в Рош ходеш после Галеля — Песнь дня, «Борхи нафши» и Кадиш скорбящих, потом чтение Торы (порядок Хабада; владелец, 10.12.2026) */
const SONG = 11;
const backTo = (side: Side) => (side === 'hallel' && todaysConds('shacharit').has('rc') ? SONG : AFTER[side]);
type Side = keyof typeof AFTER;
const SIDE_T = {
  hallel: { go: 'siddur.hl.go', back: 'siddur.hl.back', done: 'siddur.hl.done', next: 'siddur.hl.next', ret: 'siddur.hl.return' },
  musaf: { go: 'siddur.mf.go', back: 'siddur.hl.back', done: 'siddur.mf.done', next: 'siddur.mf.next', ret: 'siddur.hl.return' },
} as const;

/** карточка в Шахарите: в конце Амиды в день Галеля, после «У-ва ле-Цион» в Рош ходеш — Мусаф */
function SideGo({ side, half }: { side: Side; half?: boolean }) {
  const { t } = useI18n();
  const go = () => {
    try {
      sessionStorage.setItem(BACK_KEY, JSON.stringify({ s: backTo(side), t: Date.now() }));
    } catch {
      /* нет хранилища */
    }
  };
  return (
    <aside className="sd-hallel no-print">
      <p>
        {side === 'hallel' ? (
          <>
            <b>{t(half ? 'siddur.hl.half' : 'siddur.hl.today')}</b> {t('siddur.hl.when')}
          </>
        ) : (
          <>
            <b>{t('siddur.mf.today')}</b> {t('siddur.mf.when')}
          </>
        )}
      </p>
      <a className="btn" href={`#/reading/siddur/${side}`} onClick={go}>
        {t(SIDE_T[side].go)}
      </a>
    </aside>
  );
}

/** на странице Галеля или Мусафа: обратно в Шахарит, к месту после них */
function SideBack({ side, end }: { side: Side; end?: boolean }) {
  const { t } = useI18n();
  const back = () => {
    let s: number = backTo(side);
    try {
      const x = JSON.parse(sessionStorage.getItem(BACK_KEY) ?? 'null') as { s: number; t: number } | null;
      if (x && typeof x.s === 'number' && Date.now() - x.t < 6 * 3600_000) s = x.s;
      sessionStorage.setItem(GO_KEY, String(s));
    } catch {
      /* нет хранилища */
    }
  };
  if (!end)
    return (
      <p className="sd-hallel-top no-print">
        <a href="#/reading/siddur/shacharit" onClick={back}>
          {t(SIDE_T[side].back)}
        </a>
      </p>
    );
  return (
    <aside className="sd-hallel no-print">
      <p>
        <b>{t(SIDE_T[side].done)}</b> {t(backTo(side) === SONG ? 'siddur.hl.nextSong' : SIDE_T[side].next)}
      </p>
      <a className="btn" href="#/reading/siddur/shacharit" onClick={back}>
        {t(SIDE_T[side].ret)}
      </a>
    </aside>
  );
}

/** тфилин Рабейну Там (обычай Хабада; владелец, 10.12.2026): обычно — после Алейну; в Рош ходеш — после «У-ва ле-Цион», перед Мусафом */
function RtGo({ rc }: { rc?: boolean }) {
  const { t } = useI18n();
  const go = () => {
    if (!rc) return;
    try {
      sessionStorage.setItem(BACK_KEY, JSON.stringify({ s: AFTER.musaf, t: Date.now() })); // из Мусафа — обратно к «Кавэ»
    } catch {
      /* нет хранилища */
    }
  };
  return (
    <aside className="sd-hallel no-print">
      <p>
        <b>{t(rc ? 'siddur.rt.today' : 'siddur.rt.after')}</b> {t(rc ? 'siddur.rt.when' : 'siddur.rt.afterWhen')}
      </p>
      <a className="btn" href="#/reading/siddur/rabbeinu-tam" onClick={go}>
        {t('siddur.rt.go')}
      </a>
    </aside>
  );
}

/** конец страницы Рабейну Там в Рош ходеш: дальше — Мусаф */
function RtEnd() {
  const { t } = useI18n();
  return (
    <aside className="sd-hallel no-print">
      <p>
        <b>{t('siddur.rt.done')}</b> {t('siddur.rt.next')}
      </p>
      <a className="btn" href="#/reading/siddur/musaf">
        {t('siddur.rt.goMusaf')}
      </a>
    </aside>
  );
}

/** Шахарит в Рош ходеш: после Песни дня, «Борхи нафши» и Кадиша скорбящих — назад, к чтению Торы */
function TorahGo({ onGo }: { onGo: () => void }) {
  const { t } = useI18n();
  return (
    <aside className="sd-hallel no-print">
      <p>
        <b>{t('siddur.tr.done')}</b> {t('siddur.tr.next')}
      </p>
      <button type="button" className="btn" onClick={onGo}>
        {t('siddur.tr.go')}
      </button>
    </aside>
  );
}

export function SiddurNow() {
  const [prayer] = useState(() => prayerNow());
  useEffect(() => {
    history.replaceState(history.state, '', `#/reading/siddur/${prayer}`);
  }, [prayer]);
  return <ShacharitPage prayer={prayer} />;
}
