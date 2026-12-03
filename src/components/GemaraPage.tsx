import { useEffect, useState } from 'react';
import { Colophon } from './Colophon';
import { TopBar } from './TopBar';
import './GemaraPage.css';

type SefariaVersion = {
  versionTitle?: string;
  versionSource?: string;
  license?: string;
  text?: string | string[];
};
type SefariaResponse = { versions?: SefariaVersion[] };

const SEGMENT_ID = 'berakhot-2a-opening-mishnah';
const SEFARIA_REF = 'Mishnah_Berakhot.1.1';
const SEFARIA_URL = 'https://www.sefaria.org/Mishnah_Berakhot.1.1?lang=he&with=About';

/**
 * The first prototype is deliberately limited to the opening Mishnah on Berakhot 2a.
 * Torat Emet 357 is listed by Sefaria as Public Domain. We verify the API metadata at
 * runtime and refuse to display a version whose license is missing or different.
 */
async function loadOpeningMishnah(signal: AbortSignal) {
  const params = new URLSearchParams({
    version: 'hebrew|Torat Emet 357',
    return_format: 'text_only',
  });
  const response = await fetch(
    `https://www.sefaria.org/api/v3/texts/${SEFARIA_REF}?${params.toString()}`,
    { signal, headers: { Accept: 'application/json' } },
  );
  if (!response.ok) throw new Error(`Sefaria API: ${response.status}`);
  const data = (await response.json()) as SefariaResponse;
  const version = data.versions?.find((item) => item.versionTitle === 'Torat Emet 357') ?? data.versions?.[0];
  if (!version) throw new Error('Sefaria не вернула запрошенное издание.');
  if (!/public\s*domain|\bpd\b/i.test(version.license ?? '')) {
    throw new Error(`Лицензия издания не подтверждена как Public Domain (${version.license || 'не указана'}).`);
  }
  const text = Array.isArray(version.text) ? version.text.join(' ') : version.text;
  if (!text?.trim()) throw new Error('В ответе Sefaria нет текста этого фрагмента.');
  return { text: text.trim(), license: version.license ?? 'Public Domain', versionTitle: version.versionTitle ?? 'Torat Emet 357' };
}

export function GemaraPage() {
  const [original, setOriginal] = useState('');
  const [sourceState, setSourceState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sourceError, setSourceError] = useState('');
  const [active, setActive] = useState(SEGMENT_ID);

  const reload = () => {
    const controller = new AbortController();
    setSourceState('loading');
    setSourceError('');
    loadOpeningMishnah(controller.signal)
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
  };

  useEffect(() => {
    const controller = reload();
    return () => controller.abort();
  }, []);

  const selected = active === SEGMENT_ID;

  return (
    <>
      <TopBar title="Гмара · чтение" share={false} />
      <main className="wrap gm-wrap">
        <header className="gm-heading">
          <div>
            <p className="gm-kicker">АДМИНИСТРАТОР · ПРОТОТИП</p>
            <h1>Брахот · דף ב ע״א</h1>
            <p className="gm-subtitle">Начальная Мишна на первой странице трактата</p>
          </div>
          <span className="gm-status">Черновик</span>
        </header>

        <div className="gm-toolbar">
          <span>Один фрагмент · три синхронизированные зоны</span>
          <span className="gm-active-indicator"><i /> Фрагмент выбран во всех колонках</span>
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
                <span className="gm-muted">Загружаю текст из Sefaria…</span>
              ) : sourceState === 'error' ? (
                <span className="gm-error">{sourceError}</span>
              ) : (
                <span className="gm-hebrew" lang="he" dir="rtl">{original}</span>
              )}
            </button>
            <footer className="gm-source">
              <span>Мишна, Брахот 1:1 · начало Брахот 2а</span>
              <a href={SEFARIA_URL} target="_blank" rel="noopener noreferrer">Источник и лицензия ↗</a>
              {sourceState === 'ready' && <small>Torat Emet 357 · Public Domain · Sefaria</small>}
              {sourceState === 'error' && (
                <button type="button" className="gm-retry" onClick={() => {
                  const controller = reload();
                  // The next effect cleanup is not needed: this is a one-off retry from the button.
                  void controller;
                }}>Повторить загрузку</button>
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
              <p className="gm-translation">
                С какого времени вечером читают Шма? С того часа, когда коэны входят есть труму, — до конца первой ночной стражи. Таково мнение рабби Элиэзера. Мудрецы говорят: до полуночи. Раббан Гамлиэль говорит: до восхода зари.
              </p>
              <span className="gm-draft-note">Авторский перевод · черновик, требует редакторской проверки</span>
            </button>
            <footer className="gm-source">
              <span>Перевод «Нифлаот»</span>
              <small>Не является переводом Sefaria</small>
            </footer>
          </section>

          <section className="gm-panel gm-slide-panel" aria-labelledby="gm-slide-title">
            <header className="gm-panel-head">
              <div>
                <span className="gm-index">03</span>
                <h2 id="gm-slide-title">Объяснение</h2>
              </div>
              <span className="gm-lang">Слайд</span>
            </header>
            <button
              type="button"
              className={selected ? 'gm-segment gm-slide is-active' : 'gm-segment gm-slide'}
              aria-pressed={selected}
              onClick={() => setActive(SEGMENT_ID)}
            >
              <span className="gm-slide-label">ВОПРОС МИШНЫ</span>
              <strong className="gm-slide-title">До какого времени читают Шма вечером?</strong>
              <div className="gm-opinions">
                <div><b>Рабби Элиэзер</b><span>עד סוף האשמורה הראשונה</span><em>До конца первой стражи</em></div>
                <div><b>Мудрецы</b><span>עד חצות</span><em>До полуночи</em></div>
                <div><b>Раббан Гамлиэль</b><span>עד שיעלה עמוד השחר</span><em>До восхода зари</em></div>
              </div>
              <span className="gm-slide-conclusion">Три мнения — три границы времени. Дальше Гмара разбирает, как мудрецы объясняют эти сроки.</span>
              <span className="gm-draft-note">Учебный слайд · черновик</span>
            </button>
            <footer className="gm-source">
              <span>Составлено для «Нифлаот»</span>
              <small>Требует проверки преподавателем</small>
            </footer>
          </section>
        </div>

        <aside className="gm-license-note">
          <b>Почему здесь пока только начальная Мишна?</b>
          <p>Для полного текста Гмары нужно выбрать конкретное издание и проверить его лицензию. Издание Уильяма Дэвидсона на Sefaria обозначено CC BY-NC; его нельзя автоматически включать в материалы «Нифлаот» с лицензией BY-NC-ND. Этот прототип загружает только издание Torat Emet 357, которое Sefaria указывает как Public Domain.</p>
        </aside>
      </main>
      <Colophon />
    </>
  );
}
