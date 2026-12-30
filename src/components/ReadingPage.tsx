import '@fontsource/noto-serif-hebrew/400.css';
import { useKeepAwake } from '../core/keepAwake';
import { punctuateGloss } from '../core/glossPunct';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useI18n, uiLang } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { NotFound, PageLoading } from './PageStates';
import { Sheet } from './ui';
import { hebrewNumber } from '../core/hebrewDate';
import { markStudied, todayIso, useHabit } from '../core/habit';
import { earn } from '../core/coins';
import { useHebrewLevel } from '../core/hebrewLevel';
import { resumeVoice, setVoicePitch } from '../core/voicePitch';
import { isAdmin } from '../admin/github';
import { hasLiving, loadLiving, rememberLiving, type Living } from '../core/living';
import { LivingBeacon, LivingPop } from './LivingPop';
import { ReadingSettings, useReadingLook } from './ReadingSettings';
import { ReadingMenu } from './ReadingMenu';
import { translitToken } from '../core/tehillimTranslit';
import { shareFiles, type ShareBlock, type ShareDoc } from '../core/readingShare';
import { routeLink } from '../core/site';
import { readingText } from '../core/readingTexts';
import { ListenBar } from './ListenBar';
import { useHideChromeOnScroll } from '../core/readingChrome';
import { useFitColumns } from '../core/fitColumns';
import { textHebrew, textKey, textSlug, textTranslation } from '../core/readingNarration';
import {
  CHAPTERS,
  chapterAudioTracks,
  currentHebrewDay,
  dailyPortion,
  loadHaazinu,
  loadChapter,
  loadGloss,
  loadIndex,
  loadView,
  markedTimes,
  loadAutoTimes,
  personalPsalms,
  saveTimes,
  savePersonalPsalms,
  saveView,
  shortHebrewMonth,
  splitLong,
  startTimes,
  stripTaamim,
  glossSize,
  todayISO,
  tokens,
  weekdayOf,
  weekdayPortion,
  type ReadingIndex,
  type ReadingId,
  type PersonalPsalm,
  type PsalmPortion,
  type Token,
  type View,
  type GlossLang,
} from '../core/reading';

/** скорость записи — список в плеере */
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5];
interface Tok extends Token {
  /** the verse it belongs to */
  v: number;
}
interface TextSection {
  chapter: number;
  verses: string[];
  firstVerse: number;
  /** письмо Рамбана: пословный перевод — по абзацу, по куску с буквами (как у Теґилим) */
  gloss?: Partial<Record<GlossLang, string[][]>>;
  /** «Мои главы»: для кого читается глава */
  label?: string;
  /** «Семь заповедей потомков Ноаха»: [абзац, первое слово, последнее слово, номер] */
  marks?: [number, number, number, number][];
  /** длинный текст по частям: с какого абзаца (с 1), главная ли часть (второстепенная на странице свёрнута), заголовок */
  outline?: { from: number; main: number; t: Record<string, string> }[];
}
/** первая буква слова с её огласовками — отдельно, чтобы сделать её крупнее */
const firstLetter = (s: string): [string, string] => {
  const m = /^([^\u0591-\u05C7][\u0591-\u05C7]*)([\s\S]*)$/.exec(s);
  return m ? [m[1], m[2]] : [s, ''];
};
/** часть подборки: глава (или её часть) и, в «Моих главах», имя */
type Part = PsalmPortion & { label?: string };

/** воскресенье — для названий дней недели */
const SUNDAY = '2026-11-01';
const WEEK_DAYS = 7;

/**
 * «Святое чтение»: порция Теґилим на день еврейского месяца (`#/reading[/day/<день>]`) или отдельная глава
 * (`#/reading/<глава>`). Аудио порции: подсветка идёт за голосом, нажатие на слово — подсветка с него, скорость 0.5–3.5×;
 * режим — «Голос и подсветка», «Только голос» или «Только подсветка» (без звука). «Разметка аудио» — только у админа. Данные — src/core/reading.ts.
 */
export function ReadingPage({ chapter, day }: { chapter?: string; day?: string }) {
  const { t, locale, ui } = useI18n();
  const level = useHebrewLevel();
  /** 1 — воскресенье … 7 — Шабат */
  const dayName = (n: number) =>
    n === WEEK_DAYS
      ? t('shn.shabbat')
      : new Intl.DateTimeFormat(uiLang(locale), { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.parse(`${SUNDAY}T12:00:00Z`) + (n - 1) * 864e5));
  // «Письмо Рамбана», 13 принципов, Шаар ґа-битахон, Десять заповедей — одной страницей с пословным переводом
  const letter = readingText(chapter);
  const rambanLetter = !!letter;
  const letterTitle = letter ? t(letter.title) : '';
  const haazinu = chapter === 'haazinu';
  const week = chapter === 'week';
  const mine = chapter === 'mine';
  const daily = chapter === undefined;
  const single = !haazinu && !rambanLetter && !week && !mine && !daily;
  const currentDay = currentHebrewDay();
  const dailyDay = day === undefined ? currentDay : Number(day);
  const weekDay = week ? (day === undefined ? weekdayOf(todayISO()) : Number(day)) : 0;
  const c = haazinu ? 32 : daily ? dailyPortion(dailyDay)[0]?.chapter ?? 1 : single ? Number(chapter) : 0;
  const shortMonth = shortHebrewMonth(todayISO());
  const maxDailyDay = shortMonth ? 29 : 30;
  const [myPsalms, setMyPsalms] = useState<PersonalPsalm[]>(personalPsalms);
  const portions: Part[] = useMemo(
    () =>
      daily
        ? dailyPortion(dailyDay, dailyDay === 29 && shortMonth)
        : week
          ? weekdayPortion(weekDay)
          : mine
            ? myPsalms.flatMap(({ chapter: n, name }) => splitLong([{ chapter: n }]).map((p) => ({ ...p, label: name.trim() })))
            : haazinu || rambanLetter
              ? []
              : splitLong([{ chapter: c }]),
    [daily, dailyDay, shortMonth, week, weekDay, mine, myPsalms, haazinu, c],
  );
  const readingId: ReadingId = letter ? letter.file : haazinu ? 'haazinu' : daily ? `day-${dailyDay}` : week ? `week-${weekDay}` : mine ? 'mine' : c;
  const tracks = useMemo(
    () => (haazinu ? [{ chapter: 32, src: 'reading/Audio/tora_53.mp3', markId: 'haazinu' }] : chapterAudioTracks(portions, readingId)),
    [haazinu, portions, readingId],
  );
  const valid =
    rambanLetter ||
    haazinu ||
    mine ||
    (week
      ? Number.isInteger(weekDay) && weekDay >= 1 && weekDay <= WEEK_DAYS
      : daily
        ? Number.isInteger(dailyDay) && dailyDay >= 1 && dailyDay <= maxDailyDay
        : Number.isInteger(c) && c >= 1 && c <= CHAPTERS);
  const [idx, setIdx] = useState<ReadingIndex | null>(null);
  const [sections, setSections] = useState<TextSection[] | null>(null);
  // длинный текст по частям (owner, 30.12.2026): второстепенные части свёрнуты; раскрытые читателем — здесь
  const [openParts, setOpenParts] = useState<Set<number>>(new Set());
  const [allParts, setAllParts] = useState(false);
  const outline = sections?.[0]?.outline;
  const partOf = (para: number) => (outline ? outline.reduce((at, p, k) => (p.from - 1 <= para ? k : at), 0) : -1);
  const openPart = (k: number) => setOpenParts((was) => (k < 0 || was.has(k) ? was : new Set(was).add(k)));
  useEffect(() => {
    if (!outline) return;
    const all = () => setAllParts(true);
    window.addEventListener('beforeprint', all);
    return () => window.removeEventListener('beforeprint', all);
  }, [outline]);
  const groupParts = (section: TextSection, one: (vi: number) => ReactNode): ReactNode => {
    const o = section.outline;
    if (!o) return section.verses.map((_, vi) => one(vi));
    return o.map((p, k) => {
      const to = (o[k + 1]?.from ?? section.verses.length + 1) - 1;
      const body = Array.from({ length: to - p.from + 1 }, (_, j) => one(p.from - 1 + j));
      const title = p.t[ui] ?? p.t[locale] ?? p.t.ru;
      const head = <span className="rd-part-t" lang={ui} dir="auto">{title}</span>;
      if (p.main)
        return (
          <div key={`p${k}`} className="rd-part">
            <h2 className="rd-part-h">{head}</h2>
            {body}
          </div>
        );
      const open = allParts || openParts.has(k);
      return (
        <details
          key={`p${k}`}
          className="rd-part rd-part-fold"
          open={open}
          onToggle={(e) => {
            const now = (e.currentTarget as HTMLDetailsElement).open;
            if (now === open) return;
            if (!now && allParts) {
              setAllParts(false);
              setOpenParts(new Set(o.map((_, i) => i).filter((i) => i !== k)));
            } else setOpenParts((was) => { const next = new Set(was); if (now) next.add(k); else next.delete(k); return next; });
          }}
        >
          <summary className="rd-part-h">
            {head}
            <span className="rd-part-more no-speak" lang={ui} dir="auto">{t(open ? 'reading.partHide' : 'reading.partShow')}</span>
          </summary>
          {body}
        </details>
      );
    });
  };
  const [displayHebrewTitle, setDisplayHebrewTitle] = useState('אִגֶּרֶת הָרַמְבָּ״ן');
  const [source, setSource] = useState<{ title: string; url: string } | null>(null);
  // «Слушать» a text with no reader's recording (owner, 10.12.2026): its Hebrew, and the translation where the text has a full one
  const [letterData, setLetterData] = useState<{ verses: string[]; translations?: Record<string, string[]> } | null>(null);
  const [listenLang, setListenLangState] = useState<'tr' | 'he'>(() => {
    try {
      return localStorage.getItem('niflaot:listen-lang') === 'tr' ? 'tr' : 'he';
    } catch {
      return 'he';
    }
  });
  const setListenLang = (l: 'tr' | 'he') => {
    setListenLangState(l);
    try {
      localStorage.setItem('niflaot:listen-lang', l);
    } catch {}
  };
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<View>(loadView);
  useReadingLook(view);
  const [menuOpen, setMenuOpen] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  // подсказка «нажмите слово, которое слышите» — при выборе «Голос и подсветка» и один раз при первом запуске
  const [tip, setTip] = useState(false);
  useEffect(() => {
    if (!tip) return;
    const id = setTimeout(() => setTip(false), 9000);
    return () => clearTimeout(id);
  }, [tip]);
  const [menuSection, setMenuSection] = useState<'home' | 'all' | 'edit'>('home');
  const [saveError, setSaveError] = useState(false);
  const [active, setActive] = useState(-1);
  const [trackIndex, setTrackIndex] = useState(0);
  const [audioFailed, setAudioFailed] = useState(false);
  const [audioRate, setAudioRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);
  const syncOffset = useRef(0);
  const pendingPlay = useRef(false);
  const pendingWord = useRef<number | null>(null);
  const [audioState, setAudioState] = useState<'stopped' | 'playing' | 'paused'>('stopped');
  useKeepAwake(audioState === 'playing');

  /** «Только голос» — без подсветки; «Только подсветка» — запись идёт без звука, подсветка задаёт темп (владелец, 02.11.2026) */
  const light = view.play !== 'voice';
  const verses = sections?.flatMap((section) => section.verses) ?? null;
  const toks = useMemo<Tok[]>(() => (verses ?? []).flatMap((v, i) => tokens(v).map((x) => ({ ...x, v: i }))), [verses]);
  // транслит каждого куска — на языке сайта; первое слово стиха — с большой буквы
  const trLang = ui === 'uk' ? 'uk' : locale === 'en' || locale === 'de' ? locale : 'ru';
  const trs = useMemo(() => {
    if (view.tr === 'he') return [];
    let verse = -1;
    return toks.map((x) => {
      const r = translitToken(x.s, trLang, view.pron);
      if (!r || x.v === verse) return r;
      verse = x.v;
      return r.charAt(0).toUpperCase() + r.slice(1);
    });
  }, [toks, trLang, view.tr, view.pron]);
  const trOn = view.tr !== 'he';
  // свой пословный перевод на 4 языках — у письма Рамбана, «Основ веры» и «Аазину» (владелец, 16.12.2026: «добавь перевод Аазину»);
  // у Теґилим — немецкий, загружается по главам
  const ownGloss = rambanLetter || haazinu;
  const [glossData, setGlossData] = useState<Map<number, string[][]>>(new Map());
  // письмо Рамбана — пословно на четырёх языках (владелец, 06.12.2026: «подстрочным, как сидур и Теилим»), Теґилим — по-немецки
  const [hintSeen, setHintSeen] = useState(() => { try { return localStorage.getItem('niflaot:living-hint') === '1'; } catch { return false; } });
  useHideChromeOnScroll();
  const glossWanted = ownGloss ? view.glossLang !== 'none' : view.glossLang === 'de';
  const glossChapters = useMemo(() => [...new Set((sections ?? []).map((s) => s.chapter))].join(','), [sections]);
  useEffect(() => {
    if (!glossWanted || !glossChapters || ownGloss) return;
    let live = true;
    const cs = glossChapters.split(',').map(Number);
    Promise.all(cs.map((c) => loadGloss(c).then((v) => [c, v] as const, () => null))).then((all) => {
      if (live) setGlossData(new Map(all.filter((x): x is readonly [number, string[][]] => !!x)));
    });
    return () => {
      live = false;
    };
  }, [glossWanted, glossChapters, ownGloss]);
  /** перевод каждого куска страницы (undefined — нет перевода): по стиху — куски с буквами по порядку */
  const gls = useMemo(() => {
    if (!glossWanted || !sections) return null;
    const out: (string | undefined)[] = [];
    const where: [number, number][] = sections.flatMap((s) => s.verses.map((_, vi) => [s.chapter, s.firstVerse + vi] as [number, number]));
    let verse = -1;
    let j = 0;
    let any = false;
    for (const x of toks) {
      if (x.v !== verse) {
        verse = x.v;
        j = 0;
      }
      if (!x.w) {
        out.push(undefined);
        continue;
      }
      const [c, n] = where[x.v] ?? [0, 0];
      const g = (ownGloss ? (view.glossLang === 'none' ? undefined : sections[0]?.gloss?.[view.glossLang]) : glossData.get(c))?.[n - (ownGloss ? sections[0].firstVerse : 1)]?.[j++];
      if (g !== undefined) any = true;
      out.push(g);
    }
    // знаки и заглавные, как в русском, украинском, немецком: «׃» — точка, после точки и в начале стиха — большая буква (17.12.2026)
    return any ? punctuateGloss(out, toks) : null;
  }, [glossWanted, sections, toks, glossData, ownGloss, view.glossLang]);
  const glOn = !!gls;
  // два столбца (владелец, 16.12.2026): слева транслит / перевод, справа иврит — когда на экране есть и иврит, и что-то к нему
  // только перевод — обычным текстом, без иврита и транслита (владелец, 30.12.2026)
  const onlyGl = glOn && view.glOnly;
  const colsOn = !onlyGl && view.cols && view.tr !== 'tr' && (view.tr === 'duo' || glOn);
  /** two columns: a long word joined by maqaf may break after it, else it is wider than its column (owner, 17.12.2026) */
  const maqafBreaks = (w: ReactNode) =>
    typeof w === 'string' && w.includes('־')
      ? w.split('־').map((part, k, all) => (
          <Fragment key={k}>
            {part}
            {k < all.length - 1 && <>־<wbr /></>}
          </Fragment>
        ))
      : w;
  const heWord = (i: number, w: string) => {
    if (!cmd.get(i)?.first) return w;
    const [a, b] = firstLetter(w);
    return (
      <>
        <span className="rd-cmd-big">{a}</span>
        {b}
      </>
    );
  };
  /** заповеди в тексте (владелец, 14.12.2026: «выдели 7 заповедей цифрами, заглавными буквами»): кусок → номер и первое ли слово */
  const cmd = useMemo(() => {
    const out = new Map<number, { n: number; first: boolean }>();
    let off = 0;
    for (const section of sections ?? []) {
      for (const [vi, from, to, n] of section.marks ?? []) {
        let j = -1;
        toks.forEach((x, i) => {
          if (x.v !== off + vi || !x.w) return;
          j++;
          if (j >= from && j <= to) out.set(i, { n, first: j === from });
        });
      }
      off += section.verses.length;
    }
    return out;
  }, [sections, toks]);
  // «Отправить» — то, что на экране, с настройками читателя: картинками или документом (владелец, 02.12.2026)
  const [sendOpen, setSendOpen] = useState(false);
  const [sending, setSending] = useState<'' | 'png' | 'pdf'>('');
  const [sent, setSent] = useState<'' | 'shared' | 'saved' | 'failed'>('');
  // прямая ссылка на этот текст (владелец, 09.12.2026: «нужна ссылка прямо на этот текст, а не на приложение»);
  // «Мои главы» — список только в браузере читателя, поэтому — главы по одной не передать: ссылка на Теґилим
  const shareRoute = letter
    ? `reading/${chapter}`
    : haazinu
      ? 'reading/haazinu'
      : single
        ? `reading/${c}`
        : week
          ? `reading/week/${weekDay}`
          : daily
            ? `reading/day/${dailyDay}`
            : 'reading';
  const shareLink = routeLink(shareRoute, 'share');
  const shareDoc = (): ShareDoc => {
    const showHe = !trOn || view.tr !== 'tr';
    const blocks: ShareBlock[] = [];
    let verse = 0;
    (sections ?? []).forEach((section, si) => {
      const fresh = si === 0 || sections![si - 1].chapter !== section.chapter || section.firstVerse === 1;
      if (fresh || !blocks.length)
        blocks.push({
          heading: rambanLetter ? letterTitle : haazinu ? t('reading.haazinuTitle') : `${t('reading.book')} ${section.chapter}`,
          headingHe: rambanLetter ? displayHebrewTitle : haazinu ? 'הַאֲזִינוּ' : `פֶּרֶק ${hebrewNumber(section.chapter)}`,
          forName: mine ? (section.label ? t('reading.readFor', { name: section.label }) : t('reading.nameNotSet')) : undefined,
          verses: [],
        });
      section.verses.forEach((_, vi) => {
        const g = verse++;
        const n = section.firstVerse + vi;
        blocks[blocks.length - 1].verses.push({
          n: trOn || glOn ? String(n) : hebrewNumber(n).replace(/[׳״]/g, ''),
          words: toks.flatMap((x, i) =>
            x.v !== g || !x.w
              ? []
              : [
                  {
                    he: showHe ? (view.taamim ? x.s : stripTaamim(x.s)) : undefined,
                    tr: trOn ? trs[i] : undefined,
                    gl: glOn ? gls?.[i] ?? '…' : undefined,
                  },
                ],
          ),
        });
      });
    });
    return {
      title: rambanLetter ? letterTitle : haazinu ? t('reading.haazinuTitle') : t('reading.book'),
      titleHe: rambanLetter ? displayHebrewTitle : haazinu ? 'שִׁירַת הָאֲזִינוּ' : 'תְּהִלִּים',
      subtitle: rambanLetter ? '' : haazinu
        ? ''
        : daily
          ? t('reading.docDay', { psalms: dailyPortionLabel(dailyDay) })
          : week
            ? `${t('reading.forWeekday', { day: dayName(weekDay) })} · ${weekPortionLabel(weekDay)}`
            : mine
              ? t('reading.myChapters')
              : t('reading.docChapter', { n: c }),
      blocks,
      dir: trOn || glOn ? view.trDir : 'rtl',
      heBig: (glOn || view.tr === 'duo') && view.trBig === 'he',
      footer: '© niflaot.app',
      link: shareLink,
    };
  };
  const send = async (kind: 'png' | 'pdf') => {
    setSending(kind);
    setSent('');
    try {
      const doc = shareDoc();
      const name = letter ? letter.file : haazinu ? 'haazinu' : single ? `tehillim-${c}` : daily ? `tehillim-day-${dailyDay}` : week ? `tehillim-week-${weekDay}` : 'tehillim-mine';
      const r = await shareFiles(doc, kind, name, `${doc.title}${doc.subtitle ? ` · ${doc.subtitle}` : ''} — ${shareLink}`, (n, of) => t('reading.sendPage', { n, m: of }));
      setSent(r);
    } catch {
      setSent('failed');
    } finally {
      setSending('');
    }
  };
  const trackTokenIndices = useMemo(() => {
    let firstVerse = 0;
    return (sections ?? []).map((section) => {
      const start = firstVerse;
      firstVerse += section.verses.length;
      return toks.flatMap((token, i) => (token.v >= start && token.v < firstVerse ? [i] : []));
    });
  }, [sections, toks]);
  const audio = sections ? tracks[trackIndex] ?? null : null;
  // разметка по паузам чтеца; своя разметка учителя важнее
  const [autoTimes, setAutoTimes] = useState<Record<string, number[] | null>>({});
  useEffect(() => {
    let live = true;
    for (const tr of tracks)
      void loadAutoTimes(tr.src).then((times) => live && setAutoTimes((m) => (tr.src in m ? m : { ...m, [tr.src]: times })));
    return () => {
      live = false;
    };
  }, [tracks]);
  const timesOf = (tr: { markId: string; src: string }) => markedTimes(tr.markId) ?? autoTimes[tr.src] ?? null;
  // следующая запись подборки грузится заранее — без паузы между главами
  useEffect(() => {
    const next = tracks[trackIndex + 1];
    if (!next || audioState !== 'playing') return;
    const a = new Audio();
    a.preload = 'auto';
    a.src = src_(next.src);
  }, [tracks, trackIndex, audioState]);
  const playAudio = useCallback((restart = true) => {
    if (!tracks.length) return;
    setAudioFailed(false);
    if (restart && trackIndex !== 0) {
      pendingPlay.current = true;
      pendingWord.current = null;
      setTrackIndex(0);
      return;
    }
    const player = audioRef.current;
    if (!player) return;
    if (restart) {
      player.currentTime = 0;
      syncOffset.current = 0;
    }
    resumeVoice();
    if (view.play === 'both') {
      try {
        if (!localStorage.getItem('niflaot:reading-tip')) {
          localStorage.setItem('niflaot:reading-tip', '1');
          setTip(true);
        }
      } catch {
        /* private mode */
      }
    }
    void player.play().catch(() => {
      setAudioState('paused');
      setAudioFailed(true);
    });
  }, [tracks.length, trackIndex, view.play]);
  const pauseAudio = useCallback(() => {
    pendingPlay.current = false;
    audioRef.current?.pause();
    setAudioState('paused');
  }, []);
  const stopAudio = useCallback(() => {
    pendingPlay.current = false;
    pendingWord.current = null;
    syncOffset.current = 0;
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    setTrackIndex(0);
    setAudioState('stopped');
    setActive(-1);
  }, []);
  useEffect(() => {
    if (!pendingPlay.current || !audioRef.current) return;
    pendingPlay.current = false;
    void audioRef.current.play().catch(() => {
      setAudioState('paused');
      setAudioFailed(true);
    });
  }, [trackIndex]);
  // подсветка — за временем записи; timeupdate приходит лишь ~4 раза в секунду (на 3,5× короткие слова
  // проскакивали), поэтому, пока играет, — ещё и каждый кадр
  const syncHighlight = (player: HTMLAudioElement) => {
    if (player.paused && player.currentTime === 0) {
      setActive(-1);
      return;
    }
    if (!player.duration || !audio) return;
    const indices = trackTokenIndices[trackIndex] ?? [];
    const localTokens = indices.map((tokenIndex) => toks[tokenIndex]);
    const starts = startTimes(localTokens, player.duration, timesOf(audio));
    let i = -1;
    for (let k = 0; k < starts.length; k++) if (localTokens[k].w && starts[k] <= player.currentTime + syncOffset.current) i = k;
    setActive(player.ended || i < 0 ? -1 : indices[i]);
  };
  const syncRef = useRef(syncHighlight);
  syncRef.current = syncHighlight;
  useEffect(() => {
    if (audioState !== 'playing' || !light) return;
    let raf = 0;
    const tick = () => {
      if (audioRef.current) syncRef.current(audioRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [audioState, light]);

  // Нажатие на слово: есть разметка (по паузам чтеца или учителя) — запись перематывается к нему;
  // нет — подсветка сдвигается и идёт дальше с этого слова.
  const seekAudioToWord = (i: number) => {
    const player = audioRef.current;
    const nextTrackIndex = trackTokenIndices.findIndex((indices) => indices.includes(i));
    if (!audio || nextTrackIndex < 0) {
      setActive(i);
      return;
    }
    if (nextTrackIndex !== trackIndex) {
      pendingPlay.current = true;
      pendingWord.current = i;
      syncOffset.current = 0;
      setTrackIndex(nextTrackIndex);
      setActive(i);
      return;
    }
    if (!player || !Number.isFinite(player.duration)) {
      setActive(i);
      return;
    }
    const indices = trackTokenIndices[trackIndex] ?? [];
    const localIndex = indices.indexOf(i);
    const localTokens = indices.map((tokenIndex) => toks[tokenIndex]);
    const times = timesOf(audio);
    const starts = startTimes(localTokens, player.duration, times);
    if (exact(times, localTokens)) {
      // слова размечены — запись перематывается к слову
      syncOffset.current = 0;
      player.currentTime = starts[localIndex] ?? 0;
    } else syncOffset.current = (starts[localIndex] ?? 0) - player.currentTime;
    setActive(i);
    if (player.paused || player.ended) playAudio(false);
  };

  useEffect(() => {
    // what people search: «Теґилим 23», «Теґилим на сегодня»
    const unit = rambanLetter
      ? letterTitle
      : haazinu
      ? t('reading.haazinuTitle')
      : daily
        ? t('reading.docDay', { psalms: dailyPortionLabel(dailyDay) })
        : week
          ? t('reading.forWeekday', { day: dayName(weekDay) })
          : mine
            ? `${t('reading.book')} · ${t('reading.myChapters')}`
            : t('reading.docChapter', { n: c });
    document.title = `${unit} · ${t('app.title')}`;
  }, [t, rambanLetter, letterTitle, haazinu, daily, dailyDay, week, weekDay, mine, c]);
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = audioRate;
    void setVoicePitch(audioRef.current, audioRate);
  }, [audioRate, audio]);
  // «Только подсветка»: the recording runs silently and only paces the highlight
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = view.play === 'light';
  }, [view.play, audio]);
  useEffect(() => {
    if (!valid) return;
    stopAudio();
    setAudioFailed(false);
    setFailed(false);
    setSource(null);
    setIdx(null);
    setSections(null);
    setLetterData(null);
    setOpenParts(new Set());
    setAllParts(false);
    setActive(-1);
    let live = true;
    if (rambanLetter) {
      fetch(`/reading/${letter!.file}.json`).then((r) => { if (!r.ok) throw new Error('missing'); return r.json(); }).then((data) => {
        if (!live) return;
        setSource({ title: data.sourceTitle, url: data.source });
        setLetterData({ verses: data.verses, translations: data.translations });
        setDisplayHebrewTitle(data.titleHe ?? 'אִגֶּרֶת הָרַמְבָּ״ן');
        setSections([{ chapter: data.chapter ?? 1, firstVerse: data.first ?? 1, verses: data.verses, gloss: data.gloss, marks: data.marks, outline: data.outline }]);
      }).catch(() => live && setFailed(true));
    } else if (haazinu) {
      loadHaazinu()
        .then((h) => {
          if (!live) return;
          setSource({ title: 'Sefaria · Deuteronomy 32', url: h.source });
          setSections([{ chapter: h.chapter, firstVerse: 1, verses: h.v, gloss: h.gloss }]);
        })
        .catch(() => live && setFailed(true));
    } else {
      Promise.all([loadIndex(), ...portions.map(({ chapter: n }) => loadChapter(n))])
        .then(([i, ...loaded]) => {
          if (!live) return;
          const nextSections = portions.map((portion, index) => {
            const all = loaded[index] as string[];
            const from = portion.fromVerse ?? 1;
            const to = portion.toVerse ?? all.length;
            return { chapter: portion.chapter, firstVerse: from, verses: all.slice(from - 1, to), label: portion.label };
          });
          setIdx(i as ReadingIndex);
          setSource({ title: i.version.title, url: i.version.source });
          setSections(nextSections);
        })
        .catch(() => live && setFailed(true));
    }
    return () => {
      live = false;
    };
  }, [c, dailyDay, valid, stopAudio, portions, haazinu, rambanLetter]);

  // «Мысль к стиху» — маячки Living the Mizmor (nafshi.org) у глав, где они есть; у «Аазину» их нет
  const [livings, setLivings] = useState<Map<number, Living>>(new Map());
  const [livingLoadError, setLivingLoadError] = useState(false);
  const [livingRetry, setLivingRetry] = useState(0);
  const livingCoverageGap = !haazinu && !rambanLetter && view.living && portions.some((p) => !hasLiving(p.chapter));
  const livingChapters = useMemo(
    () => (haazinu || rambanLetter || !view.living ? '' : [...new Set(portions.map((p) => p.chapter))].filter(hasLiving).join(',')),
    [haazinu, rambanLetter, view.living, portions],
  );
  useEffect(() => {
    let live = true;
    setLivings(new Map());
    setLivingLoadError(false);
    if (!livingChapters) {
      return;
    }
    Promise.all(
      livingChapters.split(',').map(async (n) => {
        try {
          return { living: await loadLiving(Number(n)), failed: false };
        } catch {
          return { living: null, failed: true };
        }
      }),
    ).then((results) => {
      if (!live) return;
      const m = new Map<number, Living>();
      for (const { living: l } of results) {
        if (!l) continue;
        rememberLiving(l);
        m.set(l.c, l);
      }
      setLivings(m);
      setLivingLoadError(results.some((result) => result.failed));
    });
    return () => {
      live = false;
    };
  }, [livingChapters, livingRetry]);
  /** первый кусок каждого стиха в `toks` */
  const firstTok = useMemo(() => {
    const first: number[] = [];
    toks.forEach((x, i) => {
      if (first[x.v] === undefined) first[x.v] = i;
    });
    return first;
  }, [toks]);

  const setV = (v: View) => {
    setView(v);
    saveView(v);
  };
  const updateMyPsalms = (next: PersonalPsalm[]) => {
    setMyPsalms(next);
    setSaveError(!savePersonalPsalms(next));
  };
  /** выбор в меню «Мои Теґилим» сразу меняет то, что показано в окне чтения */
  const show = (hash: string) => {
    setMenuOpen(false);
    if (location.hash !== hash) location.hash = hash;
  };
  const openPsalms = (n: number) => show(`#/reading/${n}`);
  const goWeek = (n: number) => {
    location.hash = `#/reading/week/${n}`;
  };
  const go = (n: number) => {
    location.hash = `#/reading/${n}`;
  };
  const goDay = (n: number) => {
    location.hash = `#/reading/day/${n}`;
  };
  const dailyPortionLabel = (n: number) => {
    const ps = dailyPortion(n, n === 29 && shortMonth);
    if (ps.length && ps[0].chapter === 119) {
      return `119:${ps[0].fromVerse}–${ps[0].toVerse}`;
    }
    return ps.length > 1 ? `${ps[0].chapter}–${ps[ps.length - 1].chapter}` : String(ps[0]?.chapter ?? '');
  };
  const todayDate = new Date(`${todayISO()}T12:00:00`);
  const hebrewDate = new Intl.DateTimeFormat(`${uiLang(locale)}-u-ca-hebrew`, { day: 'numeric', month: 'long' }).format(todayDate);
  const todayWeekDay = weekdayOf(todayISO());
  const weekPortionLabel = (n: number) => {
    const ps = weekdayPortion(n);
    return ps.length ? `${ps[0].chapter}–${ps[ps.length - 1].chapter}` : '';
  };
  const menuTitles = {
    home: t('reading.myTehillim'),
    all: t('reading.allTehillim'),
    edit: t('reading.editChapters'),
  };
  /** что сейчас в окне — этот пункт меню отмечен */
  const current = (on: boolean) => (on ? { className: 'rd-menu-choice rd-menu-on', 'aria-current': 'page' as const } : { className: 'rd-menu-choice' });

  // the word in the light stays in sight
  const textRef = useRef<HTMLDivElement>(null);
  useFitColumns(textRef, colsOn, [view.size, view.tr, view.glossLang, view.pron, view.taamim, chapter]);
  useEffect(() => {
    if (active < 0 || !light) return;
    textRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [active, light]);

  if (!valid) return <NotFound />;

  return (
    <>
      <TopBar title={t('reading.title')} />
      <div className="wrap rd">
        {/* «☰ Разделы» (общее меню «Святого чтения») и «⚙ Настройки чтения» — сразу под верхней панелью, заголовки ниже (владелец, 26.11.2026) */}
        <div className="rd-corner rd-corner-send no-print">
          <ReadingMenu onTehillim={(what) => { setMenuSection(what); setMenuOpen(true); }} />
          {/* «📤 Отправить» — в той же строке, слева от настроек: под заголовком её закрывала эта строка (владелец, 09.12.2026) */}
          <div className="sd-reader-actions">
            {verses && (
              <button type="button" className="rd-send-btn" title={t('reading.send')} aria-label={t('reading.send')} onClick={() => { setSent(''); setSendOpen(true); }}>
                <span aria-hidden="true">📤</span>
                <span className="rd-send-lbl">{t('reading.send')}</span>
              </button>
            )}
            <ReadingSettings view={view} setV={setV} audio={tracks.length > 0} onBoth={() => setTip(true)} layout letter={ownGloss} />
          </div>
        </div>
        <header className="tk-head">
          <p className="tk-kicker">
            📖 {t('reading.title')} · {t(rambanLetter ? 'reading.texts' : 'reading.h1')}
          </p>
          <h1>
            {rambanLetter ? letterTitle : haazinu ? t('reading.haazinuTitle') : single ? t('reading.docChapter', { n: c }) : t('reading.book')}{' '}
            <span className="he">{rambanLetter ? displayHebrewTitle : haazinu ? 'הַאֲזִינוּ' : single ? `תְּהִלִּים ${hebrewNumber(c)}` : 'תְּהִלִּים'}</span>
          </h1>
          {mine && <p className="rd-now">{t('reading.mineHeader', { n: myPsalms.length })}</p>}
          {/* на телефоне вступление свёрнуто целиком — место под текст (владелец, 16.12.2026: «максимум текста на экране») */}
          {haazinu ? (
            <>
              <p id="rd-lead-a" className={`ac-lead rd-lead-more${leadOpen ? ' open' : ''}`}>{t('reading.haazinuLead')}</p>
              <p id="rd-lead-b" className={`ac-lead rd-lead-more${leadOpen ? ' open' : ''}`}>{t('reading.haazinuAbout')}</p>
            </>
          ) : rambanLetter ? (
            letter?.lead ? <p id="rd-lead-a" className={`ac-lead rd-lead-more${leadOpen ? ' open' : ''}`}>{t(letter.lead)}</p> : null
          ) : (
            (['why', 'zriz', 'so'] as const).map((k, n) => (
              <p key={k} id={n ? `rd-lead-${k}` : 'rd-lead-a'} className={`ac-lead rd-lead rd-lead-more${leadOpen ? ' open' : ''}`}>
                <b>{t(`reading.${k}H`)}</b> {t(`reading.${k}`)}
              </p>
            ))
          )}
          {(!rambanLetter || !!letter?.lead) && (
          <button type="button" className="rd-more-btn no-print" aria-expanded={leadOpen} aria-controls="rd-lead-a" onClick={() => setLeadOpen((o) => !o)}>
            {t(leadOpen ? 'reading.less' : 'reading.aboutText')}
          </button>
          )}
          {level === 'none' && (
            <p className="rd-note">
              {t('reading.noLetters')} <a href="#/letters">{t('abc.title')}</a>
            </p>
          )}
        </header>

        {!rambanLetter && !haazinu && !mine && (
          <>
          <div className="rd-bar no-print">
          {(
          <nav className="rd-nav" aria-label={t(daily ? 'reading.dayPick' : week ? 'reading.weekPick' : 'reading.pick')}>
            <button
              type="button"
              className="rd-arrow"
              onClick={() => (daily ? goDay(dailyDay - 1) : week ? goWeek(weekDay - 1) : go(c - 1))}
              disabled={daily ? dailyDay <= 1 : week ? weekDay <= 1 : c <= 1}
              aria-label={t('reading.prev')}
            >
              ‹
            </button>
            <label className="rd-pick">
              <span className="sr-only">{t(daily ? 'reading.dayPick' : week ? 'reading.weekPick' : 'reading.pick')}</span>
              <select
                value={daily ? dailyDay : week ? weekDay : c}
                onChange={(e) => (daily ? goDay(Number(e.target.value)) : week ? goWeek(Number(e.target.value)) : go(Number(e.target.value)))}
              >
                {Array.from({ length: daily ? maxDailyDay : week ? WEEK_DAYS : CHAPTERS }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {daily
                      ? `${t('reading.day')} ${n} · ${dailyPortionLabel(n)}`
                      : week
                        ? `${dayName(n)} · ${weekPortionLabel(n)}${n === todayWeekDay ? ` · ${t('shn.today')}` : ''}`
                        : `${t('reading.book')} ${n}${idx ? ` — ${t('reading.words', { n: idx.words[n - 1] })}` : ''}`}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="rd-arrow"
              onClick={() => (daily ? goDay(dailyDay + 1) : week ? goWeek(weekDay + 1) : go(c + 1))}
              disabled={daily ? dailyDay >= maxDailyDay : week ? weekDay >= WEEK_DAYS : c >= CHAPTERS}
              aria-label={t('reading.next')}
            >
              ›
            </button>
          </nav>
          )}
          </div>
          </>
        )}

        <Sheet open={sendOpen} onClose={() => setSendOpen(false)} title={t(rambanLetter || haazinu ? 'reading.sendTitleText' : 'reading.sendTitle')} closeLabel={t('menu.close')}>
          <p className="rd-send-lead">{t(rambanLetter || haazinu ? 'reading.sendLeadText' : 'reading.sendLead')}</p>
          <div className="rd-send-opts">
            <button type="button" className="rd-send-opt" disabled={!!sending} onClick={() => send('png')}>
              <span aria-hidden="true">🖼️</span>
              <b>{t('reading.sendImg')}</b>
              <small>{t('reading.sendImgD')}</small>
            </button>
            <button type="button" className="rd-send-opt" disabled={!!sending} onClick={() => send('pdf')}>
              <span aria-hidden="true">📄</span>
              <b>{t('reading.sendPdf')}</b>
              <small>{t('reading.sendPdfD')}</small>
            </button>
          </div>
          <p className="rd-send-msg" role="status">
            {sending ? t('reading.sendBusy') : sent === 'saved' ? t('reading.sendSaved') : sent === 'failed' ? t('reading.sendFailed') : ''}
          </p>
        </Sheet>
        <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={menuTitles[menuSection]} closeLabel={t('menu.close')}>
          {menuSection === 'home' ? (
            <div className="rd-menu-list">
              <button type="button" {...current(single)} onClick={() => setMenuSection('all')}>
                {t('reading.allTehillim')}
              </button>
              <button type="button" {...current(daily && dailyDay === currentDay)} onClick={() => show('#/reading')}>
                {t('reading.forDate', { date: hebrewDate })}
              </button>
              <button type="button" {...current(week && weekDay === todayWeekDay)} onClick={() => show('#/reading/week')}>
                {t('reading.forWeekday', { day: dayName(todayWeekDay) })}
              </button>
              <button
                type="button"
                {...current(mine)}
                className={`${current(mine).className} rd-menu-mine`}
                onClick={() => (myPsalms.length ? show('#/reading/mine') : setMenuSection('edit'))}
              >
                <span>{t('reading.myChapters')}</span>
                <span className="rd-menu-count">{myPsalms.length}</span>
              </button>
              <button type="button" className="btn ghost" onClick={() => setMenuSection('edit')}>{t('reading.editChapters')}</button>
            </div>
          ) : menuSection === 'edit' ? (
            <div className="rd-menu-edit">
              <p className="rd-hint">{t('reading.savedOnDevice')}</p>
              {saveError && <p className="rd-note" role="alert">{t('reading.saveFailed')}</p>}
              {myPsalms.map((item, index) => (
                <div className="rd-person-row" key={index}>
                  <label>
                    <span>{t('reading.chapterNumber')}</span>
                    <select
                      value={item.chapter}
                      onChange={(e) => updateMyPsalms(myPsalms.map((row, i) => i === index ? { ...row, chapter: Number(e.target.value) } : row))}
                    >
                      {Array.from({ length: CHAPTERS }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </label>
                  <label className="rd-person-name">
                    <span>{t('reading.forWhom')}</span>
                    <input
                      type="text"
                      maxLength={80}
                      value={item.name}
                      placeholder={t('reading.namePlaceholder')}
                      onChange={(e) => updateMyPsalms(myPsalms.map((row, i) => i === index ? { ...row, name: e.target.value } : row))}
                    />
                  </label>
                  <button
                    type="button"
                    className="icon-btn rd-person-remove"
                    aria-label={t('reading.removeChapter')}
                    onClick={() => updateMyPsalms(myPsalms.filter((_, i) => i !== index))}
                  >×</button>
                </div>
              ))}
              <button type="button" className="btn ghost" onClick={() => updateMyPsalms([...myPsalms, { chapter: 1, name: '' }])}>
                + {t('reading.addChapter')}
              </button>
              <button
                type="button"
                className="btn rd-menu-done"
                onClick={() => (myPsalms.length ? show('#/reading/mine') : setMenuSection('home'))}
              >
                {myPsalms.length ? t('reading.showMine') : t('reading.backToMenu')}
              </button>
            </div>
          ) : (
            <div className="rd-menu-chapters">
              <button type="button" className="btn ghost rd-menu-back" onClick={() => setMenuSection('home')}>‹ {t('reading.backToMenu')}</button>
              {Array.from({ length: CHAPTERS }, (_, i) => i + 1).map((n) => (
                <button
                  type="button"
                  className={`rd-menu-chapter${single && n === c ? ' rd-menu-on' : ''}`}
                  aria-current={single && n === c ? 'page' : undefined}
                  key={n}
                  onClick={() => openPsalms(n)}
                >
                  <strong>{t('reading.book')} {n}</strong>
                </button>
              ))}
            </div>
          )}
        </Sheet>


        {audio && (
          <audio
            key={audio.src}
            ref={audioRef}
            src={src_(audio.src)}
            preload="metadata"
            onLoadedMetadata={(e) => {
              const word = pendingWord.current;
              if (word === null) return;
              pendingWord.current = null;
              const indices = trackTokenIndices[trackIndex] ?? [];
              const localIndex = indices.indexOf(word);
              if (localIndex < 0) return;
              const localTokens = indices.map((tokenIndex) => toks[tokenIndex]);
              const times = timesOf(audio);
              const starts = startTimes(localTokens, e.currentTarget.duration, times);
              if (exact(times, localTokens)) {
                syncOffset.current = 0;
                e.currentTarget.currentTime = starts[localIndex] ?? 0;
              } else syncOffset.current = starts[localIndex] ?? 0;
              setActive(word);
            }}
            onTimeUpdate={(e) => syncHighlight(e.currentTarget)}
            onEnded={() => {
              if (trackIndex + 1 < tracks.length) {
                syncOffset.current = 0;
                pendingPlay.current = true;
                setTrackIndex(trackIndex + 1);
              } else {
                setActive(-1);
                setAudioState('stopped');
                setReadDone(readingId, true);
              }
            }}
            onPlay={() => setAudioState('playing')}
            onPause={() => setAudioState((state) => (state === 'stopped' ? state : 'paused'))}
            onError={() => setAudioFailed(true)}
          />
        )}
        {audioFailed && <p className="rd-note" role="alert">{t('reading.audioFailed')}</p>}
        {audio && light && !tip && audioState !== 'stopped' && <p className="rd-hint rd-tap-hint no-print">{t('reading.tapSync')}</p>}
        {livingCoverageGap && <p className="rd-note no-print">{t('living.coverage')}</p>}
        {livingLoadError && (
          <p className="rd-note no-print" role="alert">
            {t('living.loadError')}{' '}
            <button type="button" className="rd-inline-button" onClick={() => setLivingRetry((n) => n + 1)}>
              {t('living.retry')}
            </button>
          </p>
        )}
        {livings.size > 0 && !hintSeen && (
          <p className="rd-hint kp-hint no-print">
            <span className="kp-dot" aria-hidden="true" /> {t('living.hint')}
            {/* прочитали — можно убрать: на телефоне каждая строка над текстом на счету */}
            <button type="button" className="kp-hint-x" aria-label={t('menu.close')} onClick={() => { setHintSeen(true); try { localStorage.setItem('niflaot:living-hint', '1'); } catch { /* приватный режим */ } }}>
              ×
            </button>
          </p>
        )}
        {tip && tracks.length > 0 && view.play === 'both' && (
          <div className="rd-tip no-print" role="status">
            <span aria-hidden="true">👆</span>
            <p>{t('reading.tapSync')}</p>
            <button type="button" aria-label={t('reading.tipClose')} onClick={() => setTip(false)}>
              ×
            </button>
          </div>
        )}

        {audio && (
          <div className="rd-audio-float no-print" role="group" aria-label={t('reading.audioControls')}>
            <button
              type="button"
              className="btn"
              onClick={() => (audioState === 'playing' ? pauseAudio() : playAudio(audioState === 'stopped'))}
              aria-label={t(audioState === 'playing' ? 'reading.pause' : audioState === 'paused' ? 'reading.resume' : 'reading.start')}
              title={t(audioState === 'playing' ? 'reading.pause' : audioState === 'paused' ? 'reading.resume' : 'reading.start')}
            >
              {audioState === 'playing' ? '⏸' : '▶'}
              <span className="rd-lbl"> {t(audioState === 'playing' ? 'reading.pause' : audioState === 'paused' ? 'reading.resume' : 'reading.start')}</span>
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={stopAudio}
              disabled={audioState === 'stopped'}
              aria-label={t('reading.stop')}
              title={t('reading.stop')}
            >
              <span className="rd-stop-sq" aria-hidden="true" /><span className="rd-lbl"> {t('reading.stop')}</span>
            </button>
            <label className="rd-rate" title={t('reading.speed')}>
              <span className="sr-only">{t('reading.speed')}</span>
              <select value={audioRate} onChange={(e) => setAudioRate(Number(e.target.value))}>
                {RATES.map((r) => (
                  <option key={r} value={r}>
                    {r}×
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {rambanLetter && letterData && !failed && (() => {
          const hasTr = !!letterData.translations?.[locale]?.length;
          const lang = hasTr && listenLang === 'tr' ? locale : 'he';
          return (
            <div className="rd-listen no-print">
              {hasTr && (
                <div className="listen-lang" role="group" aria-label={t('listen.langLabel')}>
                  {(['he', 'tr'] as const).map((l) => (
                    <button key={l} type="button" className={listenLang === l ? 'on' : ''} aria-pressed={listenLang === l} onClick={() => setListenLang(l)}>
                      {l === 'he' ? <span lang="he">עברית</span> : t('listen.langTr')}
                    </button>
                  ))}
                </div>
              )}
              <ListenBar
                key={`${letter!.id}-${lang}`}
                slug={textSlug(letter!.id)}
                lang={lang}
                title={letterTitle}
                btn="listen.btnText"
                follow
                onRead={(key) => openPart(partOf(Number(key.split('|')[1])))}
                load={() => (lang === 'he' ? textHebrew(letterTitle, letterData.verses) : textTranslation(letter!.id, letterData.translations?.[lang], lang))}
              />
            </div>
          );
        })()}

        {outline && verses && !failed && (
          <div className="rd-parts-bar no-print">
            <p className="rd-parts-p">{t('reading.partsP')}</p>
            <div className="rd-parts-seg" role="group" aria-label={t('reading.partsLabel')}>
              <button type="button" className={allParts ? '' : 'on'} aria-pressed={!allParts} onClick={() => { setAllParts(false); setOpenParts(new Set()); }}>{t('reading.partsShort')}</button>
              <button type="button" className={allParts ? 'on' : ''} aria-pressed={allParts} onClick={() => setAllParts(true)}>{t('reading.partsFull')}</button>
            </div>
          </div>
        )}

        {failed ? (
          <p className="rd-note">{t(rambanLetter ? 'reading.failedText' : 'reading.failed')}</p>
        ) : mine && !myPsalms.length ? (
          <p className="rd-note">
            {t('reading.noChapters')}{' '}
            <button type="button" className="rd-inline-button" onClick={() => { setMenuSection('edit'); setMenuOpen(true); }}>
              {t('reading.editChapters')}
            </button>
          </p>
        ) : !verses ? (
          <PageLoading />
        ) : (
          <article
            className={
              colsOn
                ? 'rd-text rd-cols-on'
                : onlyGl
                ? 'rd-text rd-tr rd-tr-tr rd-only-gl'
                : glOn
                ? `rd-text rd-tr rd-tr-duo rd-gl rd-gl-${view.tr}${view.trBig === 'he' && view.tr !== 'tr' ? ' rd-hebig' : ''}`
                : trOn
                  ? `rd-text rd-tr rd-tr-${view.tr}${view.tr === 'duo' && view.trBig === 'he' ? ' rd-hebig' : ''}`
                  : 'rd-text he'
            }
            lang={trOn || glOn ? locale : 'he'}
            dir={colsOn || onlyGl ? 'ltr' : trOn || glOn ? view.trDir : 'rtl'}
            ref={textRef}
          >
            {sections?.map((section, si) => {
              const verseOffset = sections.slice(0, si).reduce((sum, previous) => sum + previous.verses.length, 0);
              return (
                <section key={`${si}-${section.chapter}-${section.firstVerse}`}>
                  {!rambanLetter && !haazinu && (si === 0 || sections[si - 1].chapter !== section.chapter || section.firstVerse === 1) && (
                    <>
                      {mine && (
                        <p className="rd-for" dir="auto">
                          {section.label ? t('reading.readFor', { name: section.label }) : t('reading.nameNotSet')}
                        </p>
                      )}
                      <h2 className={`rd-ch${single ? ' rd-ch-dup' : ''}`}>
                        {trOn || glOn ? `${t('reading.book')} ${section.chapter} · ` : ''}
                        <span className="he" lang="he">פֶּרֶק {hebrewNumber(section.chapter)}</span>
                      </h2>
                    </>
                  )}
                  {groupParts(section, (vi) => {
                    const globalVerse = verseOffset + vi;
                    const verseNo = section.firstVerse + vi;
                    const living = haazinu ? undefined : livings.get(section.chapter);
                    const marks = living ? living.items.flatMap((item, n) => (item.v === verseNo ? [{ item, id: `${living.c}:${n}` }] : [])) : [];
                    const first = firstTok[globalVerse] ?? 0;
                    const beacon = (m: (typeof marks)[number]) => (
                      <LivingBeacon
                        key={m.id}
                        id={m.id}
                        label={`${t('living.title')}${m.item.title ? `: ${m.item.title}` : ''}`}
                        phrase={
                          m.item.r
                            ? toks
                                .slice(first + m.item.r[0], first + m.item.r[1] + 1)
                                .filter((x) => x.v === globalVerse)
                                .map((x) => stripTaamim(x.s).replace(/׃$/, ''))
                                .join(' ')
                            : ''
                        }
                      />
                    );
                    const wcls = (i: number, w: number) =>
                      `rd-w${!light ? '' : i === active ? ' rd-on' : active > i ? ' rd-past' : ''}${w ? '' : ' rd-paseq'}${cmd.has(i) ? ` rd-cmd${cmd.get(i)!.first ? ' rd-cmd-first' : ''}` : ''}`;
                    if (colsOn)
                      return (
                        <div key={globalVerse} className="rd-v rd-cols">
                          <div className="rd-col-l" dir="ltr" lang={locale}>
                            <span className="rd-vn no-speak" aria-hidden="true">{verseNo}</span>{' '}
                            {view.tr === 'duo' && (
                              <span className="rd-col-tr">
                                {toks.map((x, i) =>
                                  x.v !== globalVerse || !x.w ? null : (
                                    <Fragment key={i}>
                                      <span className={wcls(i, x.w)} onClick={() => light && seekAudioToWord(i)}>{trs[i]}</span>{' '}
                                    </Fragment>
                                  ),
                                )}
                              </span>
                            )}
                            {glOn && (
                              <span className="rd-col-gl" lang={ownGloss && view.glossLang !== 'none' ? view.glossLang : 'de'}>
                                {toks.map((x, i) =>
                                  x.v !== globalVerse || !x.w || !gls?.[i] ? null : (
                                    <Fragment key={i}>
                                      <span className={wcls(i, x.w)} onClick={() => light && seekAudioToWord(i)}>{gls[i]}</span>{' '}
                                    </Fragment>
                                  ),
                                )}
                              </span>
                            )}
                          </div>
                          <div className="rd-col-he he" dir="rtl" lang="he" data-read={rambanLetter ? textKey(globalVerse) : undefined}>
                            <span className="rd-vn no-speak" aria-hidden="true">{hebrewNumber(verseNo).replace(/[׳״]/g, '')}</span>{' '}
                            {marks.filter((m) => !m.item.r).map(beacon)}
                            {toks.map((x, i) =>
                              x.v !== globalVerse ? null : (
                                <Fragment key={i}>
                                <span className={marks.some((m) => m.item.r?.[0] === i - first) ? 'rd-bw' : undefined}>
                                  {marks.filter((m) => m.item.r?.[0] === i - first).map(beacon)}
                                  {cmd.get(i)?.first && (
                                    <span className="rd-cmd-n no-speak" aria-label={t('reading.commandment', { n: cmd.get(i)!.n })}>
                                      {cmd.get(i)!.n}
                                    </span>
                                  )}
                                  <span data-i={i} className={wcls(i, x.w)} onClick={() => light && x.w && seekAudioToWord(i)}>
                                    {maqafBreaks(heWord(i, view.taamim ? x.s : stripTaamim(x.s)))}
                                  </span>
                                </span>{' '}
                                </Fragment>
                              ),
                            )}
                          </div>
                        </div>
                      );
                    return (
                      <Fragment key={globalVerse}>
                      <p
                        className={rambanLetter ? 'rd-v rd-letter' : 'rd-v'}
                        data-read={rambanLetter ? textKey(globalVerse) : undefined}
                        lang={rambanLetter && !trOn && !glOn ? 'he' : undefined}
                      >
                        <span className="rd-vn no-speak" aria-hidden="true">
                          {trOn || glOn ? verseNo : hebrewNumber(verseNo).replace(/[׳״]/g, '')}
                        </span>{' '}
                        {marks.filter((m) => !m.item.r).map(beacon)}
                        {toks.map((x, i) =>
                          x.v !== globalVerse ? null : (
                            <Fragment key={i}>
                            <span className={marks.some((m) => m.item.r?.[0] === i - first) ? 'rd-bw' : undefined}>
                              {marks.filter((m) => m.item.r?.[0] === i - first).map(beacon)}
                              {cmd.get(i)?.first && (
                                <span className="rd-cmd-n no-speak" aria-label={t('reading.commandment', { n: cmd.get(i)!.n })}>
                                  {cmd.get(i)!.n}
                                </span>
                              )}
                              <span
                                data-i={i}
                                className={`rd-w${!light ? '' : i === active ? ' rd-on' : active > i ? ' rd-past' : ''}${x.w ? '' : ' rd-paseq'}${cmd.has(i) ? ` rd-cmd${cmd.get(i)!.first ? ' rd-cmd-first' : ''}` : ''}`}
                                onClick={() => light && x.w && seekAudioToWord(i)}
                              >
                                {onlyGl ? (
                                  gls?.[i] ?? ''
                                ) : glOn ? (
                                  <>
                                    {view.tr !== 'he' && <span className="rd-tr-w">{trs[i]}</span>}
                                    {x.w > 0 && (
                                      <span className={`rd-gl-w${glossSize(gls?.[i] ?? '')}`} lang={ownGloss && view.glossLang !== 'none' ? view.glossLang : 'de'} dir="ltr">
                                        {gls ? gls[i] || '\u00a0' : '…'}
                                      </span>
                                    )}
                                    {view.tr !== 'tr' && (
                                      <span className="rd-tr-h he" lang="he" dir="rtl">
                                        {heWord(i, view.taamim ? x.s : stripTaamim(x.s))}
                                      </span>
                                    )}
                                  </>
                                ) : !trOn ? (
                                  heWord(i, view.taamim ? x.s : stripTaamim(x.s))
                                ) : view.tr === 'tr' ? (
                                  trs[i]
                                ) : (
                                  <>
                                    <span className="rd-tr-w">{trs[i]}</span>
                                    <span className="rd-tr-h he" lang="he" dir="rtl">
                                      {heWord(i, view.taamim ? x.s : stripTaamim(x.s))}
                                    </span>
                                  </>
                                )}
                              </span>
                            </span>{' '}
                            </Fragment>
                          ),
                        )}
                      </p>
                      </Fragment>
                    );
                  })}
                </section>
              );
            })}
          </article>
        )}

        {verses && <ReadDone id={readingId} />}

        {verses &&
          isAdmin() &&
          tracks.map((track, i) => {
            const indices = trackTokenIndices[i] ?? [];
            return (
              <Marking
                key={`${i}-${track.markId}`}
                c={track.markId}
                label={haazinu ? t('reading.haazinuMark') : `${t('reading.book')} ${track.chapter}`}
                toks={indices.map((tokenIndex) => toks[tokenIndex])}
                src={track.src}
                setActive={(word) => setActive(indices[word] ?? -1)}
              />
            );
          })}

        {/* the recordings (talkingtehillim.com), the thoughts to the verses (nafshi.org) and the text of Tehillim — in «О проекте»
            (owner, 17.12.2026: «убери это всё в «О проекте»») */}
        {/* the Ten Commandments — no line: the text is public domain and named in «О проекте» (owner, 16.12.2026) */}
        {source?.title && !/Ta'amei Hamikra/i.test(source.title) && (
          <p className="rd-credit">
            {t('reading.credit')}{' '}
            <a href={source.url} target="_blank" rel="noopener">
              {source.title}
            </a>{!rambanLetter && <> · {t('reading.pd')}</>}
          </p>
        )}
      </div>
      <Colophon />
      <LivingPop />
    </>
  );
}

/** разметка подходит к тексту записи — по куску со словами на время */
const exact = (times: number[] | null, toks: { w: number }[]) => !!times && times.length === toks.filter((x) => x.w).length;

const src_ = (src: string) => (/^https?:/.test(src) ? src : `${import.meta.env.BASE_URL}${src}`);

/** «Разметка аудио (для учителя)»: the recording slowly from the start; a press at the start of every word. */
/** One labelled menu instead of three unlabelled bars: reading help, how to show the text, the look. */
function Marking({ c, label, toks, src, setActive }: { c: ReadingId; label: string; toks: Tok[]; src: string; setActive: (i: number) => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLAudioElement>(null);
  const words = useMemo(() => toks.map((x, i) => (x.w ? i : -1)).filter((i) => i >= 0), [toks]);
  const [marks, setMarks] = useState<number[] | null>(null);
  const [saved, setSaved] = useState<number[] | null>(() => markedTimes(c));
  const [copied, setCopied] = useState(false);
  const run = marks !== null;

  const stop = (m: number[]) => {
    ref.current?.pause();
    setMarks(null);
    setActive(-1);
    if (m.length) {
      saveTimes(c, m);
      setSaved(m);
    }
  };
  const tap = () => {
    const a = ref.current;
    if (!a || !marks) return;
    const m = [...marks, Math.round(a.currentTime * 100) / 100];
    if (m.length >= words.length) stop(m);
    else {
      setMarks(m);
      setActive(words[m.length]);
    }
  };
  const tapRef = useRef(tap);
  tapRef.current = tap;
  useEffect(() => {
    if (!run) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        tapRef.current();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [run]);

  const json = saved ? JSON.stringify({ chapter: c, times: saved }) : '';
  return (
    <details className="rd-mark no-print">
      <summary>{label} · {t('reading.markTitle')}</summary>
      <p className="rd-hint">{t('reading.markHow')}</p>
      <audio ref={ref} src={src_(src)} preload="none" onEnded={() => marks && stop(marks)} />
      {run ? (
        <div className="rd-row">
          <button type="button" className="btn rd-tap" onClick={tap}>
            {t('reading.markTap', { n: marks.length + 1, m: words.length })}
          </button>
          <button type="button" className="btn ghost" onClick={() => stop(marks)}>
            {t('reading.markStop')}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn"
          onClick={() => {
            const a = ref.current;
            if (!a) return;
            a.currentTime = 0;
            a.playbackRate = 0.6;
            setMarks([]);
            setActive(words[0]);
            void a.play();
          }}
        >
          ▶ {t('reading.markStart')}
        </button>
      )}
      {saved && !run && (
        <>
          <p className="rd-hint">{t('reading.markSaved', { n: saved.length, m: words.length })}</p>
          <textarea className="rd-json" readOnly value={json} rows={3} onFocus={(e) => e.target.select()} />
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              void navigator.clipboard?.writeText(json).then(() => setCopied(true));
            }}
          >
            {copied ? `✓ ${t('reading.copied')}` : t('reading.copy')}
          </button>
        </>
      )}
    </details>
  );
}

/**
 * «Я прочитал(а)» под Теґилим (владелец, 03.11.2026): день засчитывается в учебную серию (src/core/habit.ts), как галочка
 * у Пророков и Писаний. Теґилим читают каждый день заново — отметка только на сегодня, по подборке (`ReadingId`: глава,
 * порция дня, день недели, «Мои главы»); дослушанная запись ставит её сама. `niflaot:reading-done` = { "<дата>": [подборки] },
 * последние 60 дней, только на этом устройстве (серия сама синхронизируется с аккаунтом).
 */
const DONE_KEY = 'niflaot:reading-done';
const DONE_EVENT = 'niflaot:reading-done';
const readDoneLog = (): Record<string, string[]> => {
  try {
    const v = JSON.parse(localStorage.getItem(DONE_KEY) ?? '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
};
const isReadDone = (id: ReadingId) => (readDoneLog()[todayIso()] ?? []).includes(String(id));
function setReadDone(id: ReadingId, on: boolean) {
  const today = todayIso();
  const log = readDoneLog();
  const day = new Set(log[today] ?? []);
  if (on) day.add(String(id));
  else day.delete(String(id));
  log[today] = [...day];
  for (const d of Object.keys(log)) if (d < new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10)) delete log[d];
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(log));
  } catch {}
  if (on) (markStudied(), earn('read', `th:${id}:${today}`));
  window.dispatchEvent(new Event(DONE_EVENT));
}

function ReadDone({ id }: { id: ReadingId }) {
  const { t } = useI18n();
  const h = useHabit();
  const [done, setDone] = useState(() => isReadDone(id));
  useEffect(() => {
    const on = () => setDone(isReadDone(id));
    on();
    window.addEventListener(DONE_EVENT, on);
    return () => window.removeEventListener(DONE_EVENT, on);
  }, [id]);
  return (
    <div className={`tk-done rd-done no-print${done ? ' on' : ''}`}>
      <label>
        <input type="checkbox" checked={done} onChange={(e) => setReadDone(id, e.target.checked)} />
        <span>{t('reading.doneCheck')}</span>
      </label>
      <p>
        {done ? t('reading.doneOn') : t('reading.doneOff')}
        {h.streak > 0 && ` · 🔥 ${t('habit.streak', { n: h.streak })}`}
      </p>
    </div>
  );
}
