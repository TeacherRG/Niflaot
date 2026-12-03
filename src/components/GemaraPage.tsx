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

const SEGMENT_ID = 'berakhot-2a-full-amud';
const SEFARIA_REF = 'Berakhot.2a';
const SEFARIA_URL = 'https://www.sefaria.org/Berakhot.2a?lang=he&with=About&vhe=hebrew%7CWikisource_Talmud_Bavli';
const LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';

const translation = [
  'С какого времени вечером читают Шма? С того времени, когда коэны входят есть свою труму. Рабби Элиэзер говорит: до конца первой ночной стражи. Мудрецы говорят: до полуночи. Раббан Гамлиэль говорит: до тех пор, пока не взойдёт утренняя заря.',
  'Случилось, что его сыновья вернулись с пиршества и сказали ему: «Мы ещё не прочитали Шма». Он ответил им: «Если ещё не взошла заря, вы обязаны прочитать». И не только это сказали: всё, о чём мудрецы сказали «до полуночи», — время исполнения заповеди продолжается до восхода зари. Сжигание жира и частей жертвоприношений совершается до восхода зари; всё, что предназначено в пищу на один день, можно есть до восхода зари. Если так, почему мудрецы сказали «до полуночи»? Чтобы отдалить человека от нарушения.',
  'Гемара: Откуда начинает танна, говоря «с какого времени»? И ещё: чем отличается вечернее чтение, что его поставили первым? Пусть сначала изложит утреннее! Танна опирается на стих, где сказано: «когда ложишься и когда встаёшь». Так он и учит: время вечернего Шма — то есть чтения, относящегося ко времени укладывания, — начинается с того часа, когда коэны входят есть труму. А если хочешь, скажи иначе: он учит это из сотворения мира, как написано: «И был вечер, и было утро — день один».',
  'Если так, то в конце Мишны, где сказано: «Утром благословляет два благословения перед чтением и одно после него, а вечером — два перед ним и два после него», почему он не начал с вечера? Танна начал с вечера, а затем перешёл к утру; пока он разбирал утренние законы, он изложил их, а после этого изложил вечерние.',
  'Учитель сказал: «С того времени, когда коэны входят есть труму». Но когда коэны едят труму? С момента выхода звёзд! Пусть тогда скажет прямо: «с момента выхода звёзд». Это сказано попутно, чтобы сообщить нам: коэны едят труму с момента выхода звёзд.',
  'И этим он также сообщает нам, что искупление не задерживает допуск к труме. Как учили: «И зайдёт солнце, и очистится» — заход солнца задерживает человека от еды трумы, но его искупление не задерживает его от еды трумы.',
  'А откуда мы знаем, что слова «и зайдёт солнце» означают именно заход солнца, а слова «и очистится» — что день очистился и закончился?'
];

const studySteps = [
  {
    title: '1. Мишна задаёт временные границы',
    text: 'Рабби Элиэзер называет конец первой стражи, мудрецы — полночь, Раббан Гамлиэль — рассвет. История о сыновьях Раббана Гамлиэля показывает: «до полуночи» у мудрецов — предостерегающая граница, а не последний момент, когда заповедь ещё действительна.'
  },
  {
    title: '2. Гемара спрашивает, на чём стоит Мишна',
    text: 'Фраза «с какого времени» предполагает, что обязанность уже известна. Гемара ищет её основание: стих «когда ложишься и когда встаёшь». Затем она предлагает второй ход — порядок «вечер, утро» в рассказе о сотворении мира.'
  },
  {
    title: '3. Почему вечер назван через коэнов?',
    text: 'Вместо отвлечённого «с выхода звёзд» Мишна использует знакомый галахический признак: коэны, которые очистились, получают право есть труму после захода солнца. Гемара замечает, что эта формулировка заодно учит ещё одному закону.'
  },
  {
    title: '4. Что именно завершает очищение?',
    text: 'Для еды трумы достаточно захода солнца; принесение жертвы искупления не задерживает разрешение. В конце амуд Гемара начинает доказывать, как следует прочитать стих «и зайдёт солнце, и очистится». Вопрос переходит на следующий этап обсуждения.'
  }
];

function flattenText(value: unknown): string[] {
  if (typeof value === 'string') {
    const clean = value.replace(/<[^>]*>/g, '').trim();
    return clean ? [clean] : [];
  }
  if (Array.isArray(value)) return value.flatMap(flattenText);
  return [];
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
  const [active, setActive] = useState(SEGMENT_ID);

  const reload = useCallback(() => {
    const controller = new AbortController();
    setSourceState('loading');
    setSourceError('');
    loadFullAmud(controller.signal)
      .then((result) => {
        setOriginal(result.text);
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

  const selected = active === SEGMENT_ID;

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
          <span>Весь амуд · три одновременно видимые зоны</span>
          <span className="gm-active-indicator"><i /> Все три зоны связаны с одним амудом</span>
        </div>

        <div className="gm-grid">
          <section className="gm-panel" aria-labelledby="gm-original-title">
            <header className="gm-panel-head">
              <div>
                <span className="gm-index">01</span>
                <h2 id="gm-original-title">Оригинал</h2>
              </div>
              <span className="gm-lang">עברית · ארמית</span>
            </header>
            <button
              type="button"
              className={selected ? 'gm-segment is-active' : 'gm-segment'}
              aria-pressed={selected}
              onClick={() => setActive(SEGMENT_ID)}
            >
              {sourceState === 'loading' ? (
                <span className="gm-muted">Загружаю весь Брахот 2а из Sefaria…</span>
              ) : sourceState === 'error' ? (
                <span className="gm-error">{sourceError}</span>
              ) : (
                <span className="gm-hebrew" lang="he" dir="rtl">{original}</span>
              )}
            </button>
            <footer className="gm-source">
              <span>Талмуд Бавли, Брахот 2а · Wikisource Talmud Bavli</span>
              <a href={SEFARIA_URL} target="_blank" rel="noopener noreferrer">Источник и сведения о версии ↗</a>
              <small>CC BY-SA 4.0 · участники Hebrew Wikisource · оцифровка Sefaria</small>
              <small>Пунктуация и сегментация: Steinsaltz Koren Gemara, с любезного разрешения Koren Publishers</small>
              <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">Условия CC BY-SA 4.0 ↗</a>
              {sourceState === 'error' && (
                <button type="button" className="gm-retry" onClick={reload}>Повторить загрузку</button>
              )}
            </footer>
          </section>

          <section className="gm-panel" aria-labelledby="gm-translation-title">
            <header className="gm-panel-head">
              <div>
                <span className="gm-index">02</span>
                <h2 id="gm-translation-title">Перевод</h2>
              </div>
              <span className="gm-lang">Русский</span>
            </header>
            <button
              type="button"
              className={selected ? 'gm-segment is-active' : 'gm-segment'}
              aria-pressed={selected}
              onClick={() => setActive(SEGMENT_ID)}
            >
              {translation.map((paragraph, index) => (
                <p className="gm-translation" key={index}>{paragraph}</p>
              ))}
              <span className="gm-draft-note">Авторский перевод «Нифлаот» · черновик, требует проверки преподавателем · CC BY-SA 4.0</span>
            </button>
            <footer className="gm-source">
              <span>Перевод полного амуд · «Нифлаот»</span>
              <small>Не является переводом Sefaria или William Davidson</small>
            </footer>
          </section>

          <section className="gm-panel gm-slide-panel" aria-labelledby="gm-slide-title">
            <header className="gm-panel-head">
              <div>
                <span className="gm-index">03</span>
                <h2 id="gm-slide-title">Объяснение</h2>
              </div>
              <span className="gm-lang">Учебный разбор</span>
            </header>
            <button
              type="button"
              className={selected ? 'gm-segment gm-slide is-active' : 'gm-segment gm-slide'}
              aria-pressed={selected}
              onClick={() => setActive(SEGMENT_ID)}
            >
              <span className="gm-slide-label">КАК РАЗВИВАЕТСЯ СУГЬЯ</span>
              <strong className="gm-slide-title">От времени Шма — к толкованию стиха</strong>
              <div className="gm-study-steps">
                {studySteps.map((step) => (
                  <div className="gm-study-step" key={step.title}>
                    <b>{step.title}</b>
                    <span>{step.text}</span>
                  </div>
                ))}
              </div>
              <span className="gm-slide-conclusion">Главная нить амудa: Мишна задаёт время вечернего Шма; Гемара обосновывает порядок Мишны, объясняет признак начала ночи через законы трумы и переходит к точному прочтению стиха о заходе солнца.</span>
              <span className="gm-draft-note">Учебное объяснение «Нифлаот» · черновик · CC BY-SA 4.0</span>
            </button>
            <footer className="gm-source">
              <span>Составлено для «Нифлаот»</span>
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
