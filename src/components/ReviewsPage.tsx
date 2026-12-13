import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { uiLang } from '../i18n/uiLang';
import { AccountError, deleteReview, loadReviews, moderateReview, sendReview, useAccount } from '../core/account';
import { REVIEW_MAX, REVIEW_MIN, cleanReview, hasLink, type Review, type ReviewList } from '../core/reviewRules';
import { Colophon } from './Colophon';

const Stars = ({ n, size }: { n: number; size?: 'big' }) => (
  <span className={`rv-stars${size ? ' ' + size : ''}`} aria-label={`${n} / 5`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} className={i <= Math.round(n) ? 'on' : ''} aria-hidden="true">★</span>
    ))}
  </span>
);

/**
 * «Отзывы» (владелец, 13.12.2026): `#/reviews` — the approved reviews for everyone, a signed-in 14+ account writes its own
 * (stars and text; shown after the admin approved it); `#/admin/reviews` — the same list with every review to approve,
 * hide, answer or delete (the admin's GitHub token).
 */
export function ReviewsPage({ token }: { token?: string }) {
  const { t, ui } = useI18n();
  const { me } = useAccount();
  const [data, setData] = useState<ReviewList | null>(null);
  const [err, setErr] = useState(false);
  const admin = token !== undefined;
  useEffect(() => {
    document.title = `${t('rv.title')} · ${t('app.title')}`;
  }, [t]);
  useEffect(() => {
    setErr(false);
    loadReviews(token).then(setData, () => setErr(true));
  }, [token, me?.user.nick]);

  const date = (ms: number) => new Date(ms).toLocaleDateString(uiLang(ui), { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <>
      <div className="wrap acc rv">
        <header className="partners-head">
          <h1>💬 {admin ? 'Отзывы — проверка' : t('rv.title')}</h1>
          {!admin && <p>{t('rv.sub')}</p>}
        </header>
        {err && <p className="acc-err">{t('acc.err.failed')}</p>}
        {data && data.count > 0 && (
          <section className="acc-card rv-sum">
            <div className="rv-avg">
              <b className="num">{data.avg.toFixed(1)}</b>
              <Stars n={data.avg} size="big" />
              <span>{t('rv.count', { n: data.count })}</span>
            </div>
            <ol className="rv-dist">
              {[5, 4, 3, 2, 1].map((s) => (
                <li key={s}>
                  <span>{s} ★</span>
                  <i><i style={{ width: `${(data.dist[s - 1] / data.count) * 100}%` }} /></i>
                  <span className="num">{data.dist[s - 1]}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        {!admin && data && <MyReview mine={data.mine} onChange={(mine) => setData({ ...data, mine })} />}
        {data && !data.reviews.length && <p className="acc-note rv-empty">{t('rv.empty')}</p>}
        <ul className="rv-list">
          {data?.reviews.map((r) =>
            admin ? (
              <AdminRow key={r.id} r={r} date={date(r.at)} onList={setData} token={token!} />
            ) : (
              <li key={r.id} className="acc-card rv-item">
                <ReviewBody r={r} date={date(r.at)} />
              </li>
            ),
          )}
        </ul>
        {admin && <p className="acc-row"><a href="#/admin">← Редактор текстов</a></p>}
      </div>
      <Colophon />
    </>
  );
}

function ReviewBody({ r, date }: { r: Review; date: string }) {
  const { t } = useI18n();
  return (
    <>
      <div className="rv-head">
        <b>{r.nick}</b>
        <Stars n={r.stars} />
        <span className="rv-date">{date}</span>
      </div>
      <p className="rv-text" dir="auto">{r.text}</p>
      {r.reply && (
        <div className="rv-reply">
          <b>{t('rv.reply')}</b>
          <p dir="auto">{r.reply}</p>
        </div>
      )}
    </>
  );
}

/** the account's own review: the form, or the review with its status and «Изменить» / «Удалить» */
function MyReview({ mine, onChange }: { mine?: Review | null; onChange: (r: Review | null) => void }) {
  const { t, ui } = useI18n();
  const { me } = useAccount();
  const [edit, setEdit] = useState(false);
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  if (!me)
    return (
      <section className="acc-card rv-form">
        <p>{t('rv.signIn')}</p>
        <a className="btn" href="#/account">{t('rv.signInBtn')}</a>
      </section>
    );
  if (me.user.age !== 'adult') return <p className="acc-note">{t('rv.adultOnly')}</p>;

  if (mine && !edit)
    return (
      <section className="acc-card rv-mine">
        <h2>{t('rv.mineH')}</h2>
        <p className={`rv-status ${mine.status}`}>{t(`rv.status.${mine.status ?? 'new'}`)}</p>
        <ReviewBody r={mine} date="" />
        <p className="acc-row">
          <button className="btn ghost" onClick={() => { setStars(mine.stars); setText(mine.text); setEdit(true); setMsg(''); }}>{t('rv.edit')}</button>
          <button
            className="btn ghost"
            onClick={async () => {
              if (!confirm(t('rv.deleteQ'))) return;
              try {
                await deleteReview();
                onChange(null);
              } catch {
                setMsg(t('acc.err.failed'));
              }
            }}
          >
            {t('rv.delete')}
          </button>
        </p>
        {msg && <p className="acc-err">{msg}</p>}
      </section>
    );

  const clean = cleanReview(text);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stars) return setMsg(t('rv.err.stars'));
    if (clean.length < REVIEW_MIN) return setMsg(t('rv.err.short', { n: REVIEW_MIN }));
    if (hasLink(clean)) return setMsg(t('rv.err.link'));
    setBusy(true);
    setMsg('');
    try {
      const r = await sendReview(stars, clean, ui);
      setEdit(false);
      onChange(r.mine);
    } catch (e) {
      const code = e instanceof AccountError ? e.code : '';
      setMsg(t(code === 'wait' ? 'rv.err.wait' : code === 'link' ? 'rv.err.link' : 'acc.err.failed'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="acc-card rv-form" onSubmit={send}>
      <h2>{t(mine ? 'rv.editH' : 'rv.writeH')}</h2>
      <div className="rv-pick" role="radiogroup" aria-label={t('rv.starsLabel')}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={stars === i}
            aria-label={t('rv.starN', { n: i })}
            className={i <= stars ? 'on' : ''}
            onClick={() => setStars(i)}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        dir="auto"
        rows={5}
        maxLength={REVIEW_MAX}
        value={text}
        placeholder={t('rv.placeholder')}
        onChange={(e) => setText(e.target.value)}
      />
      <p className="rv-count num">{text.length} / {REVIEW_MAX}</p>
      <p className="acc-note">{t('rv.rules')}</p>
      {msg && <p className="acc-err">{msg}</p>}
      <p className="acc-row">
        <button className="btn" disabled={busy}>{t('rv.send')}</button>
        {mine && <button type="button" className="btn ghost" onClick={() => setEdit(false)}>{t('rv.cancel')}</button>}
      </p>
    </form>
  );
}

const STATUS_RU = { new: 'новый — ждёт проверки', ok: 'опубликован', hidden: 'скрыт' } as const;
const BOT_RU = { publish: 'опубликовать', reject: 'скрыть', human: 'решить человеку' } as const;

function AdminRow({ r, date, token, onList }: { r: Review; date: string; token: string; onList: (l: ReviewList) => void }) {
  const [reply, setReply] = useState(r.reply ?? '');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const act = (a: 'ok' | 'hidden' | 'delete' | 'reply' | 'recheck') => () => {
    if (a === 'delete' && !confirm('Удалить отзыв совсем?')) return;
    setErr('');
    setBusy(true);
    moderateReview(token, r.id, a, a === 'reply' ? reply : undefined)
      .then(onList, () => setErr('Не получилось.'))
      .finally(() => setBusy(false));
  };
  return (
    <li className={`acc-card rv-item rv-admin ${r.status}`}>
      <p className={`rv-status ${r.status}`}>{STATUS_RU[r.status ?? 'new']} · язык: {r.lang}</p>
      {r.bot ? (
        <p className={`rv-bot ${r.bot.v}`}>
          🤖 {r.bot.by === 'ai' ? 'Бот (Claude)' : 'Бот (список слов)'}: <b>{BOT_RU[r.bot.v]}</b> — {r.bot.why}
        </p>
      ) : (
        <p className="rv-bot human">🤖 Бот ещё не проверял этот отзыв.</p>
      )}
      <ReviewBody r={{ ...r, reply: null }} date={date} />
      <p className="acc-row">
        {r.status !== 'ok' && <button className="btn" onClick={act('ok')}>Опубликовать</button>}
        {r.status !== 'hidden' && <button className="btn ghost" onClick={act('hidden')}>Скрыть</button>}
        <button className="btn ghost" onClick={act('delete')}>Удалить</button>
        <button className="btn ghost" disabled={busy} onClick={act('recheck')}>{busy ? 'Бот читает…' : 'Проверить ботом снова'}</button>
      </p>
      <textarea rows={2} dir="auto" value={reply} placeholder="Ответ Нифлаот (видят все)" onChange={(e) => setReply(e.target.value)} />
      <p className="acc-row"><button className="btn ghost" onClick={act('reply')}>{reply.trim() ? 'Сохранить ответ' : 'Убрать ответ'}</button></p>
      {err && <p className="acc-err">{err}</p>}
    </li>
  );
}
