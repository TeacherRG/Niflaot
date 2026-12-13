import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { myLeaders, useAccount, type Leaders } from '../core/account';

type K = 'points' | 'streak' | 'days';

/**
 * «Таблица лидеров» в личном кабинете (владелец, 13.12.2026): первые три, место ученика (и когда его ник скрыт из общей
 * таблицы — тогда место видит только он) и сколько ещё нужно до следующего места и до первого.
 */
export function MyLeaders() {
  const { t } = useI18n();
  const { me } = useAccount();
  const [data, setData] = useState<Leaders | null>(null);
  const [tab, setTab] = useState<K>('points');
  useEffect(() => {
    myLeaders().then(setData, () => setData(null));
  }, [me?.user.nick]);
  if (!data?.mine) return null;
  const mine = data.mine[tab];
  const top = data[tab].slice(0, 3);
  const nick = me?.user.nick;
  const inTop = top.some((r) => r.nick === nick);
  return (
    <section className="acc-card my-lead">
      <h2>🏆 {t('leaders.title')}</h2>
      <div className="seg leaders-tabs" role="tablist">
        {(['points', 'streak', 'days'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {t(`leaders.${k}`)}
          </button>
        ))}
      </div>
      <ol className="leaders">
        {top.map((r, i) => (
          <li key={r.nick} className={r.nick === nick ? 'me' : ''}>
            <span className="num">{['🥇', '🥈', '🥉'][i]}</span>
            <span>{r.nick}</span>
            <b className="num">{r.v}</b>
          </li>
        ))}
        {!inTop && (
          <>
            {mine.rank > 4 && <li className="my-lead-gap" aria-hidden="true">⋯</li>}
            <li className="me">
              <span className="num">{mine.rank}</span>
              <span>{nick} · {t('leaders.you')}</span>
              <b className="num">{mine.v}</b>
            </li>
          </>
        )}
      </ol>
      <p className="my-lead-place">{t('leaders.place', { n: mine.rank, total: mine.total })}</p>
      {mine.rank === 1 ? (
        <p className="my-lead-goal">{t('leaders.first')}</p>
      ) : (
        <ul className="my-lead-goal">
          {mine.rank > 2 && <li>{t(`leaders.toNext.${tab}`, { n: mine.toNext, place: mine.rank - 1 })}</li>}
          <li>{t(`leaders.toFirst.${tab}`, { n: mine.toFirst })}</li>
        </ul>
      )}
      {!me?.user.board && <p className="acc-note">{t('leaders.hiddenNote')}</p>}
      <p className="acc-row"><a href="#/leaders">{t('leaders.whole')} →</a></p>
    </section>
  );
}
