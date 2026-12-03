import { useCallback, useEffect, useState } from 'react';
import { Colophon } from './Colophon';
import { TopBar } from './TopBar';
import './GemaraPage.css';

type SefariaVersion = {
  versionTitle?: string;
  versionSource?: string;
  license?: string;
  text?: unknown;
};
type SefariaResponse = { versions?: SefariaVersion[] };

type StudySegment = {
  id: string;
  title: string;
  translation: string;
  explanation: string;
};

const SEGMENT_DRAFTS: StudySegment[] = [
  {
    id: 'berakhot-2a-01-mishnah',
    title: 'Мишна: три срока вечернего Шма',
    translation: 'С какого времени вечером читают Шма? С того времени, когда коэны входят есть свою труму. Рабби Элиэзер говорит: до конца первой ночной стражи. Мудрецы говорят: до полуночи. Раббан Гамлиэль говорит: до тех пор, пока не взойдёт утренняя заря. Случилось, что его сыновья вернулись с пиршества и сказали ему: «Мы ещё не прочитали Шма». Он ответил им: «Если ещё не взошла заря, вы обязаны прочитать». И не только это сказали: всё, о чём мудрецы сказали «до полуночи», — время исполнения заповеди продолжается до восхода зари. Сжигание жира и частей жертвоприношений совершается до восхода зари; всё, что предназначено в пищу на один день, можно есть до восхода зари. Если так, почему мудрецы сказали «до полуночи»? Чтобы отдалить человека от нарушения.',
    explanation: 'Мишна приводит три мнения о последнем времени вечернего Шма. История о сыновьях Раббана Гамлиэля показывает: «до полуночи» у мудрецов — предостерегающая граница, а не последний момент, когда заповедь ещё действительна. Такой срок помогает человеку не отложить чтение до рассвета.',
  },
  {
    id: 'berakhot-2a-02-opening-question',
    title: 'Почему Мишна начинает с вечера?',
    translation: 'Гемара: Откуда начинает танна, говоря «с какого времени»? И ещё: чем отличается вечернее чтение, что его поставили первым? Пусть сначала изложит утреннее! Танна опирается на стих, где сказано: «когда ложишься и когда встаёшь». Так он и учит: время вечернего Шма — то есть чтения, относящегося ко времени укладывания, — начинается с того часа, когда коэны входят есть труму. А если хочешь, скажи иначе: он учит это из сотворения мира, как написано: «И был вечер, и было утро — день один».',
    explanation: 'Гемара замечает, что вопрос «с какого времени?» уже предполагает известную обязанность читать Шма. Она также спрашивает, почему Мишна начинает с вечера. Первый ответ связывает порядок со словами Торы «когда ложишься и когда встаёшь»; второй — с порядком сотворения мира: сначала вечер, затем утро.',
  },
  {
    id: 'berakhot-2a-03-order-question',
    title: 'Почему в конце порядок меняется?',
    translation: 'Если так, то в конце Мишны, где сказано: «Утром благословляет два благословения перед чтением и одно после него, а вечером — два перед ним и два после него», почему он не начал с вечера? Танна начал с вечера, а затем перешёл к утру; пока он разбирал утренние законы, он изложил их, а после этого изложил вечерние.',
    explanation: 'Гемара проверяет первый ответ на другом месте той же Мишны: в разделе о благословениях сначала упомянуто утро. Ответ: автор начал с вечера, но затем перешёл к утренним законам и изложил их вместе; после этого вернулся к вечерним.',
  },
  {
    id: 'berakhot-2a-04-kohanim',
    title: 'Когда коэны едят труму?',
    translation: 'Учитель сказал: «С того времени, когда коэны входят есть труму». Но когда коэны едят труму? С момента выхода звёзд! Пусть тогда скажет прямо: «с момента выхода звёзд». Это сказано попутно, чтобы сообщить нам: коэны едят труму с момента выхода звёзд.',
    explanation: 'Мишна могла назвать начало ночи прямо — «выход звёзд». Упоминание коэнов не случайно: оно даёт конкретный галахический ориентир и одновременно сообщает, когда коэн, который был ритуально нечист, снова получает право есть труму.',
  },
  {
    id: 'berakhot-2a-05-atonement',
    title: 'Что задерживает очищение?',
    translation: 'И этим он также сообщает нам, что искупление не задерживает допуск к труме. Как учили: «И зайдёт солнце, и очистится» — заход солнца задерживает человека от еды трумы, но его искупление не задерживает его от еды трумы.',
    explanation: 'Для возвращения к еде трумы необходимо, чтобы солнце зашло и наступила ночь. Если человек должен ещё принести жертву за своё очищение, ожидать принесения этой жертвы для самого допуска к труме не нужно: захода солнца достаточно.',
  },
  {
    id: 'berakhot-2a-06-final-question',
    title: 'Как прочитать стих «и зайдёт солнце»?',
    translation: 'А откуда мы знаем, что слова «и зайдёт солнце» означают именно заход солнца, а слова «и очистится» — что день очистился и закончился?',
    explanation: 'Амуд заканчивается новым вопросом к толкованию стиха из Торы. Гемара ещё должна доказать, что «солнце зашло» означает физический закат, а «он очистился» — окончание дня. Разбор этого доказательства продолжается дальше.',
  },
];

const SEGMENT_IDS = SEGMENT_DRAFTS.map((segment) => segment.id);
const FULL_AMUD_ID = 'berakhot-2a-full-amud';
const SEFARIA_REF = 'Berakhot.2a';
const SEFARIA_URL = 'https://www.sefaria.org/Berakhot.2a?lang=he&with=About&vhe=hebrew%7CWikisource_Talmud_Bavli';
const LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';

function flattenText(value: unknown): string[] {
  if (typeof value === 'string') {
    const clean = value.replace(/<[^>]*>/g, '').trim();
    return clean ? [clean] : [];
  }
  if (Array.isArray(value)) return value.flatMap(flattenText);
  return [];
}

/** Find stable sugya boundaries while preserving the original Hebrew/Aramaic spelling. */
function splitAmudText(text: string): string[] | null {
  const normalized: string[] = [];
  const offsets: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (/[\u0591-\u05C7]/.test(char)) continue;
    normalized.push(char);
    offsets.push(i);
  }

  const searchable = normalized.join('');
  const anchors = [
    'תנא היכא קאי',
    'אי הכי סיפא',
    'אמר מר',
    'והא קמשמע לן דכפרה לא מעכבא',
    'וממאי דהאי ובא השמש',
  ];
  const starts: number[] = [];
  let from = 0;
  for (const anchor of anchors) {
    const position = searchable.indexOf(anchor, from);
    if (position < 0) return null;
    starts.push(offsets[position]);
    from = position + anchor.length;
  }

  const boundaries = [0, ...starts, text.length];
  const parts = boundaries.slice(0, -1).map((start, index) => text.slice(start, boundaries[index + 1]).trim()).filter(Boolean);
  return parts.length === SEGMENT_DRAFTS.length ? parts : null;
}

/**
 * Loads the complete Berakhot 2a amud from the exact Wikisource Talmud Bavli
 * version. The API licence is checked at runtime; other versions are not accepted.
 */
async function loadFullAmud(signal: AbortSignal) {
  const params = new URLSearchParams({
    version: 'hebrew|Wikisource Talmud Bavli',
    return_format: 'text_only',
  });
  const response = await fetch(
    `https://www.sefaria.org/api/v3/texts/${SEFARIA_REF}?${params.toString()}`,
    { signal, headers: { Accept: 'application/json' } },
  );
  if (!response.ok) throw new Error(`Sefaria API: ${response.status}`);
  const data = (await response.json()) as SefariaResponse;
  const version = data.versions?.find((item) => item.versionTitle === 'Wikisource Talmud Bavli');
  if (!version) throw new Error('Sefaria не вернула именно версию Wikisource Talmud Bavli.');
  if (!/cc[-\s]?by[-\s]?sa/i.test(version.license ?? '')) {
    throw new Error(`Лицензия источника не подтверждена как CC BY-SA (${version.license || 'не указана'}).`);
  }
  const paragraphs = flattenText(version.text);
  if (!paragraphs.length) throw new Error('Sefaria не вернула текст полного амуд Брахот 2а.');
  return {
    text: paragraphs.join('\n\n'),
    license: version.license ?? 'CC-BY-SA',
    versionTitle: version.versionTitle ?? 'Wikisource Talmud Bavli',
  };
}

export function GemaraPage() {
  const [original, setOriginal] = useState('');
  const [sourceState, setSourceState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sourceError, setSourceError] = useState('');
  const [active, setActive] = useState(SEGMENT_IDS[0]);

  const reload = useCallback(() => {
    const controller = new AbortController();
    setSourceState('loading');
    setSourceError('');
    loadFullAmud(controller.signal)
      .then((result) => {
        setOriginal(result.text);
        setActive(splitAmudText(result.text) ? SEGMENT_IDS[0] : FULL_AMUD_ID);
        setSourceState('ready');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setSourceError(error instanceof Error ? error.message : 'Не удалось загрузить источник.');
        setSourceState('error');
      });
    return controller;
  }, []);

  useEffect(() => {
    const controller = reload();
    return () => controller.abort();
  }, [reload]);

  const originalSegments = original ? splitAmudText(original) : null;
  const segments = original && originalSegments
    ? SEGMENT_DRAFTS.map((draft, index) => ({ ...draft, original: originalSegments[index] }))
    : original
      ? [{
          id: FULL_AMUD_ID,
          title: 'Полный амуд',
          original,
          translation: SEGMENT_DRAFTS.map((segment) => segment.translation).join('\n\n'),
          explanation: 'Полный текст Брахот 2а загружен. Содержание разбито в переводе и учебном разборе на последовательные части; если разметка источника отличается, оригинал остаётся цельным, чтобы ни одна строка не потерялась.',
        }]
      : [];

  return (
    <>
      <TopBar title="Гмара · чтение" share={false} />
      <main className="wrap gm-wrap">
        <header className="gm-heading">
          <div>
            <p className="gm-kicker">АДМИНИСТРАТОР · УЧЕБНЫЙ ЧИТАТЕЛЬ</p>
            <h1>Брахот · דף ב ע״א</h1>
            <p className="gm-subtitle">Полный первый амуд трактата — оригинал, перевод и объяснение рядом</p>
          </div>
          <span className="gm-status">Черновик</span>
        </header>

        <div className="gm-toolbar">
          <span>Весь амуд · 6 связанных учебных фрагментов</span>
          <span className="gm-active-indicator"><i /> Выбор фрагмента синхронизирован во всех трёх зонах</span>
        </div>

        <div className="gm-grid">
          <section className="gm-panel" aria-labelledby="gm-original-title">
            <header className="gm-panel-head">
              <div><span className="gm-index">01</span><h2 id="gm-original-title">Оригинал</h2></div>
              <span className="gm-lang">עברית · ארמית</span>
            </header>
            {sourceState === 'loading' ? (
              <div className="gm-segment"><span className="gm-muted">Загружаю весь Брахот 2а из Sefaria…</span></div>
            ) : sourceState === 'error' ? (
              <div className="gm-segment"><span className="gm-error">{sourceError}</span></div>
            ) : (
              segments.map((segment) => (
                <button
                  type="button"
                  key={segment.id}
                  className={active === segment.id ? 'gm-segment is-active' : 'gm-segment'}
                  aria-pressed={active === segment.id}
                  onClick={() => setActive(segment.id)}
                >
                  <span className="gm-segment-label">{segment.title}</span>
                  <span className="gm-hebrew" lang="he" dir="rtl">{segment.original}</span>
                </button>
              ))
            )}
            <footer className="gm-source">
              <span>Талмуд Бавли, Брахот 2а · Wikisource Talmud Bavli</span>
              <a href={SEFARIA_URL} target="_blank" rel="noopener noreferrer">Источник и сведения о версии ↗</a>
              <small>CC BY-SA 4.0 · участники Hebrew Wikisource · оцифровка Sefaria</small>
              <small>Пунктуация и сегментация: Steinsaltz Koren Gemara, с любезного разрешения Koren Publishers</small>
              <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">Условия CC BY-SA 4.0 ↗</a>
              {sourceState === 'error' && <button type="button" className="gm-retry" onClick={reload}>Повторить загрузку</button>}
            </footer>
          </section>

          <section className="gm-panel" aria-labelledby="gm-translation-title">
            <header className="gm-panel-head">
              <div><span className="gm-index">02</span><h2 id="gm-translation-title">Перевод</h2></div>
              <span className="gm-lang">Русский</span>
            </header>
            {sourceState === 'loading' ? (
              <div className="gm-segment"><span className="gm-muted">Готовлю перевод полного амудa…</span></div>
            ) : (
              segments.map((segment) => (
                <button
                  type="button"
                  key={segment.id}
                  className={active === segment.id ? 'gm-segment is-active' : 'gm-segment'}
                  aria-pressed={active === segment.id}
                  onClick={() => setActive(segment.id)}
                >
                  <span className="gm-segment-label">{segment.title}</span>
                  <span className="gm-translation">{segment.translation}</span>
                  <span className="gm-draft-note">Авторский перевод «Нифлаот» · черновик</span>
                </button>
              ))
            )}
            <footer className="gm-source">
              <span>Перевод полного амуд · «Нифлаот»</span>
              <small>Авторский перевод; не является переводом Sefaria или William Davidson</small>
              <small>CC BY-SA 4.0 · требуется редакторская проверка</small>
            </footer>
          </section>

          <section className="gm-panel gm-slide-panel" aria-labelledby="gm-slide-title">
            <header className="gm-panel-head">
              <div><span className="gm-index">03</span><h2 id="gm-slide-title">Объяснение</h2></div>
              <span className="gm-lang">Учебный разбор</span>
            </header>
            {sourceState === 'loading' ? (
              <div className="gm-segment"><span className="gm-muted">Загружаю учебные фрагменты…</span></div>
            ) : (
              segments.map((segment) => (
                <button
                  type="button"
                  key={segment.id}
                  className={active === segment.id ? 'gm-segment gm-slide is-active' : 'gm-segment gm-slide'}
                  aria-pressed={active === segment.id}
                  onClick={() => setActive(segment.id)}
                >
                  <span className="gm-segment-label">{segment.title}</span>
                  <strong className="gm-slide-title">{segment.id === SEGMENT_IDS[0] ? 'Что устанавливает Мишна?' : segment.title}</strong>
                  <span className="gm-slide-explanation">{segment.explanation}</span>
                </button>
              ))
            )}
            <footer className="gm-source">
              <span>Составлено для «Нифлаот»</span>
              <small>Учебное объяснение · черновик · CC BY-SA 4.0</small>
              <small>Требует проверки преподавателем</small>
            </footer>
          </section>
        </div>

        <aside className="gm-license-note">
          <b>Лицензия и источник</b>
          <p>Оригинал: Wikisource Talmud Bavli, CC BY-SA 4.0, через Sefaria. Перевод и объяснение, созданные «Нифлаот» для этого читателя, также CC BY-SA 4.0 по отдельному исключению в LICENSE. Можно копировать и перерабатывать с указанием источника и сохранением той же лицензии. Это исключение относится только к материалам читателя Гмары, не к коду, дизайну, логотипу и другим урокам проекта.</p>
        </aside>
      </main>
      <Colophon />
    </>
  );
}
