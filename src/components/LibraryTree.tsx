import { useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { Sheet } from './ui';
import { TREE, TREE_FOOT, TREE_TOP, type TreeNode } from '../library/tree';
import { book, bookLearned, type Lang, type LibBook, type LibStore, type Library } from '../core/library';

/** «Цепь передачи Торы» — схема ярусами: книги курса открывают карточку, остальные — пунктиром («пока нет в курсе») */
export function LibraryTree({ lib, store, card }: { lib: Library; store: LibStore; card: (b: LibBook) => ReactNode }) {
  const { t, locale } = useI18n();
  const lang = locale as Lang;
  const [open, setOpen] = useState<string | null>(null);
  const b = open ? book(lib, open) : null;

  const Node = ({ n }: { n: TreeNode }) => {
    const inCourse = !!n.id && lib.books.some((x) => x.id === n.id);
    const bk = inCourse ? book(lib, n.id!) : null;
    const done = bk ? bookLearned(store, bk) : false;
    const body = (
      <>
        <b className="he" lang="he">
          {n.he}
        </b>
        <span className="lt-name">
          {n.t[lang]}
          {done && <i className="lib-ok">✓</i>}
        </span>
        {n.sub && <small>{n.sub[lang]}</small>}
        {n.parts && (
          <span className="lt-parts">
            {n.parts.map((p) => (
              <span key={p.he} title={p.t[lang]}>
                <span className="he" lang="he">
                  {p.he}
                </span>
                <small>{p.t[lang]}</small>
              </span>
            ))}
          </span>
        )}
      </>
    );
    return (
      <div className="lt-cell">
        {bk ? (
          <button type="button" className={`lt-node in lib-c-${lib.shelves[bk.shelf].color}${done ? ' done' : ''}`} onClick={() => setOpen(bk.id)}>
            {body}
          </button>
        ) : (
          <div className="lt-node out" title={t('lib.tree.out')}>
            {body}
          </div>
        )}
        {n.inner && <Node n={n.inner} />}
      </div>
    );
  };

  return (
    <section className="lt" aria-labelledby="lt-h">
      <h2 id="lt-h">{t('lib.tree.h')}</h2>
      <p className="lt-lead">{t('lib.tree.lead')}</p>
      <p className="lt-legend">
        <span className="lt-key in">{t('lib.tree.in')}</span>
        <span className="lt-key out">{t('lib.tree.out')}</span>
      </p>
      <figure className="lt-top">
        <b className="he" lang="he">
          {TREE_TOP.he}
        </b>
        <figcaption>
          {TREE_TOP.t[lang]} · {TREE_TOP.ref[lang]}
        </figcaption>
      </figure>
      <ol className="lt-tiers">
        {TREE.map((tier, i) => (
          <li key={i} className="lt-tier">
            <p className="lt-label">{tier.l[lang]}</p>
            {tier.nodes.length > 0 && (
              <div className="lt-row">
                {tier.nodes.map((n) => (
                  <Node key={n.he} n={n} />
                ))}
              </div>
            )}
            {tier.groups && (
              <div className="lt-groups">
                {tier.groups.map((g) => (
                  <div key={g.t.ru} className="lt-group">
                    <p>{g.t[lang]}</p>
                    {g.nodes.map((n) => (
                      <Node key={n.he} n={n} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
      {TREE_FOOT.map((f) => (
        <figure key={f.he} className="lt-top lt-foot">
          <b className="he" lang="he">
            {f.he}
          </b>
          <figcaption>
            «{f.t[lang]}» · {f.ref[lang]}
          </figcaption>
        </figure>
      ))}
      <p className="lt-note">{t('lib.tree.note')}</p>
      <Sheet open={!!b} onClose={() => setOpen(null)} title={b ? b.t[lang] : ''} closeLabel={t('ln.close')}>
        {b && card(b)}
      </Sheet>
    </section>
  );
}
