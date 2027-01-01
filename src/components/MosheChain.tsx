import { useState } from 'react';
import { Sheet } from './ui';
import { useLib } from './useLib';
import { bookLearned, shelfBooks, studentsOf, whenLabel, type LibBook, type Library, type LibStore } from '../core/library';
import './mosheChain.css';

/**
 * The card of a sage of the course «От Моше до Моше»: the place in the chain, who he is, from whom he received the Torah and to whom he
 * passed it (both open that sage's card, when `onOpen` is given), when and where, a short biography and a fact with its source.
 */
export function PersonCard({ lib, b, kids, learned, compact, onOpen }: { lib: Library; b: LibBook; kids: boolean; learned?: boolean; compact?: boolean; onOpen?: (id: string) => void }) {
  const { t, lang } = useLib(lib);
  const students = studentsOf(lib, b);
  const teacher = lib.books.find((x) => x.id === b.ak);
  const name = (x: LibBook) =>
    onOpen ? (
      <button key={x.id} type="button" className="mc-to" onClick={() => onOpen(x.id)}>
        {x.t[lang]}
      </button>
    ) : (
      <span key={x.id}>{x.t[lang]}</span>
    );
  return (
    <article className={`lib-card mc-card lib-c-${lib.shelves[b.shelf].color}${compact ? ' compact' : ''}`}>
      <div className="lib-card-spine mc-spine">
        <span title={t('lm.linkN', { n: b.seq!, total: lib.books.length })}>{b.seq}</span>
      </div>
      <div className="lib-card-body">
        <header className="lib-card-top">
          <h2>
            {b.t[lang]}
            {learned && (
              <i className="lib-ok" title={t('lib.learnedOne')}>
                🏆
              </i>
            )}
          </h2>
          <p className="lib-card-he he" lang="he">
            {b.he}
          </p>
        </header>
        <p className="mc-who">{b.s[lang]}.</p>
        <p className="mc-bio">{b.bio![lang]}</p>
        <dl>
          <dt>{t('lm.from')}</dt>
          <dd>
            {teacher && <b className="mc-names">↑ {name(teacher)}</b>}
            {b.af[lang]}
          </dd>
          <dt>{t('lm.to')}</dt>
          <dd>{students.length ? <b className="mc-names">↓ {students.map(name)}</b> : t(b.seq === lib.books.length ? 'lm.toAll' : 'lm.toNext')}</dd>
          <dt>{t('lib.f.when')}</dt>
          <dd>
            <b>{whenLabel(b, lang, kids)}</b>
            {!kids && <> · {b.dn[lang]}</>}
          </dd>
          <dt>{t('lib.f.place')}</dt>
          <dd>{b.pl[lang]}</dd>
        </dl>
        <p className="lib-fact">
          <span aria-hidden="true">💡</span> {b.f[lang]}
        </p>
        {!compact && b.href && (
          <a className="lib-read" href={b.href}>
            {t('lib.readHere')} →
          </a>
        )}
      </div>
    </article>
  );
}

/** «Кто у кого учился»: all the links from Sinai to the Rambam, by the five parts; a tap opens the card, and from it — the teacher's or a disciple's. */
export function MosheChain({ lib, store, kids }: { lib: Library; store: LibStore; kids: boolean }) {
  const { t, lang } = useLib(lib);
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const b = open ? lib.books.find((x) => x.id === open) : undefined;
  const mine = lib.books.filter((x) => bookLearned(store, x)).length;
  return (
    <section className={`lt mc${shown ? '' : ' folded'}`} aria-labelledby="mc-h">
      <button type="button" className="lt-fold" aria-expanded={shown} onClick={() => setShown(!shown)}>
        <span>
          <b id="mc-h">{t('lm.chainH')}</b>
          <small>{t('lm.chainMine', { n: mine, total: lib.books.length })}</small>
        </span>
        <i aria-hidden="true">▾</i>
      </button>
      {shown && (
        <>
          <p className="lt-lead">{t('lm.chainP')}</p>
          {lib.shelves.map((s, i) => (
            <div key={i} className={`mc-part lib-c-${s.color}`}>
              <h3>
                {s.t[lang]}{' '}
                <span className="he" lang="he">
                  {s.he}
                </span>
              </h3>
              <ol>
                {shelfBooks(lib, i).map((x) => (
                  <li key={x.id}>
                    <button type="button" className={`mc-link${bookLearned(store, x) ? ' on' : ''}`} onClick={() => setOpen(x.id)}>
                      <span className="mc-n">{x.seq}</span>
                      <span className="mc-t">
                        <b>{x.t[lang]}</b>
                        <small>{x.noA && !x.also && !lib.books.some((y) => y.id === x.ak) ? x.a[lang] : `${t('lib.f.author')}: ${x.a[lang]}`}</small>
                      </span>
                      <span className="he" lang="he">
                        {x.he}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </>
      )}
      <Sheet open={!!b} onClose={() => setOpen(null)} title={b ? t('lm.linkN', { n: b.seq!, total: lib.books.length }) : ''} closeLabel={t('ln.close')}>
        {b && <PersonCard key={b.id} lib={lib} b={b} kids={kids} learned={bookLearned(store, b)} onOpen={setOpen} />}
      </Sheet>
    </section>
  );
}
