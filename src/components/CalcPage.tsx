import { useEffect, useMemo } from 'react';
import { useI18n } from '../i18n';
import { TopBar } from './TopBar';
import { Colophon } from './Colophon';
import { Calculator } from './Calculator';
import { LESSONS } from '../lessons';
import { lessonDone } from '../core/progress';

/**
 * `#/calc` — «Калькулятор гематрии» on its own page (меню → «Разное»; владелец, 08.12.2026: «куда подевался калькулятор
 * гематрий»): any Hebrew word in every way of counting, and the words of all the lessons with the same number. An answer
 * of a riddle not solved on this device stays hidden (`calculator.secrets` of each lesson).
 */
export function CalcPage() {
  const { t } = useI18n();
  useEffect(() => {
    document.title = `${t('calc.title')} · ${t('app.title')}`;
  }, [t]);
  const all = useMemo(
    () => LESSONS.filter((l) => l.kind !== 'sicha').map((lesson) => ({ lesson, done: lessonDone(lesson.slug, lesson.legacyStorageKey) })),
    [],
  );
  return (
    <>
      <TopBar title={t('calc.title')} />
      <div className="wrap calc-wrap">
        <header className="tk-head">
          <h1>
            {t('calc.title')}{' '}
            <span className="he" lang="he">
              גִּימַטְרִיָּא
            </span>
          </h1>
        </header>
        <Calculator all={all} />
      </div>
      <Colophon />
    </>
  );
}
