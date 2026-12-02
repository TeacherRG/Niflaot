import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { Sheet } from './ui';
import { useCourses } from '../core/courses';
import { useMode } from '../core/mode';
import { readingPlan } from '../core/tanakh';
import { monthReport } from '../core/studyReport';
import { noticeSeen } from '../core/monthNotice';
import { COL, MonthVerdict, useMonthName } from './AcademyReport';

/**
 * «Итоги месяца»: once, in the first days of a month, for the one that ended (App.tsx decides with `noticeDue`, which is light):
 * congratulations — the whole month without a miss, or how many study days were missed; each course the same;
 * a link to the report in «Моё обучение» (`#/academy/report/<month>`).
 */
export function MonthNotice({ month }: { month: string }) {
  const { t } = useI18n();
  const choice = useCourses(useMode());
  const plan = readingPlan(choice);
  const r = useMemo(() => monthReport(month, { courses: choice.c, planDays: plan.days, planId: plan.id }), [month, choice, plan]);
  const monthName = useMonthName();
  const [open, setOpen] = useState(true);
  useEffect(() => noticeSeen(month), [month]);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onClose={close} title={t('rep.v.title', { month: monthName(month) })} closeLabel={t('menu.close')}>
      <div className="rep-notice">
        <MonthVerdict r={r} over />
        <ul>
          {r.courses.map((c) => {
            const x = r.perCourse[c];
            if (!x?.total) return null;
            return (
              <li key={c}>
                <b>{t(COL[c])}</b>
                {x.done < x.total ? (
                  <span className="bad">{t('rep.ofCourse', { done: x.done, total: x.total })}</span>
                ) : (
                  <span className="ok">✓ {t('rep.v.course')}</span>
                )}
              </li>
            );
          })}
        </ul>
        <div className="rep-notice-btns">
          <button type="button" className="btn ghost" onClick={close}>
            {t('dr.h.ok')}
          </button>
          <a className="btn" href={`#/academy/report/${month}`} onClick={close}>
            {t('academy.monthOpen')} →
          </a>
        </div>
      </div>
    </Sheet>
  );
}
