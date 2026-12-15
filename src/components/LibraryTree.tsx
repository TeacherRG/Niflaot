import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useI18n } from "../i18n";
import { Sheet } from "./ui";
import { TREE, TREE_FOOT, TREE_TOP, type TreeNode } from "../library/tree";
import {
  book,
  bookLearned,
  libLang,
  type LibBook,
  type LibStore,
  type Library,
} from "../core/library";

/** поиск книги на Sefaria — для книг, которых в курсе пока нет (иврит без огласовок) */
const sefaria = (he: string) =>
  "https://www.sefaria.org/search?q=" +
  encodeURIComponent(he.replace(/[\u0591-\u05C7]/g, ""));

/** узкий экран: рамки ярусов шире, чтобы книги поместились */
function useNarrow() {
  const q = "(max-width: 640px)";
  const [narrow, setNarrow] = useState(
    () => typeof matchMedia === "function" && matchMedia(q).matches,
  );
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const m = matchMedia(q);
    const on = () => setNarrow(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return narrow;
}

/** линии между рамками двух ярусов — как на печатной схеме «תורה צוה לנו משה» */
function Join({ a, b }: { a: number; b: number }) {
  const l = (w: number) => `${50 - w / 2}%`;
  const r = (w: number) => `${50 + w / 2}%`;
  return (
    <svg className="lt-join" aria-hidden="true" focusable="false">
      <line x1={l(a)} y1="0" x2={l(b)} y2="100%" />
      <line x1={r(a)} y1="0" x2={r(b)} y2="100%" />
    </svg>
  );
}

/** «Цепь передачи Торы» — навигация в начале курса: ярусы воронкой; книга курса открывает карточку и её полку, остальные — поиск на Sefaria */
export function LibraryTree({
  lib,
  store,
  card,
  folded,
}: {
  lib: Library;
  store: LibStore;
  card: (b: LibBook) => ReactNode;
  /** свёрнута, пока читатель её не раскроет (заголовок и прогресс видны всегда) */
  folded?: boolean;
}) {
  const { t, locale, ui } = useI18n();
  const lang = libLang(ui, locale);
  const [open, setOpen] = useState<string | null>(null);
  const b = open ? book(lib, open) : null;
  const narrow = useNarrow();
  const [tierOpen, setTierOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(!folded);
  // карта прогресса: какие книги курса в ярусе изучены
  const tierBooks = (i: number) =>
    [...TREE[i].nodes, ...(TREE[i].groups ?? []).flatMap((g) => g.nodes)]
      .flatMap((n) => (n.inner ? [n, n.inner] : [n]))
      .map((n) => n.id)
      .filter((id, k, all): id is string => !!id && lib.books.some((x) => x.id === id) && all.indexOf(id) === k);
  const allIds = [...new Set(TREE.flatMap((_, i) => tierBooks(i)))];
  const mine = allIds.filter((id) => bookLearned(store, book(lib, id))).length;
  const width = (i: number) =>
    tierOpen === i ? 100 : narrow ? 64 + TREE[i].w * 0.36 : TREE[i].w;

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
          <button
            type="button"
            className={`lt-node in lib-c-${lib.shelves[bk.shelf].color}${done ? " done" : ""}`}
            onClick={() => setOpen(bk.id)}
          >
            {body}
          </button>
        ) : (
          <a
            className="lt-node out"
            href={sefaria(n.he)}
            target="_blank"
            rel="noopener noreferrer"
            title={t("lib.tree.sefaria")}
          >
            {body}
            <i className="lt-ext">{t("lib.tree.outShort")} ↗</i>
          </a>
        )}
        {n.inner && <Node n={n.inner} />}
      </div>
    );
  };

  return (
    <section className={`lt${shown ? "" : " folded"}`} aria-labelledby="lt-h">
      {folded ? (
        <button type="button" className="lt-fold" aria-expanded={shown} onClick={() => setShown(!shown)}>
          <span>
            <b id="lt-h">{t("lib.tree.h")}</b>
            <small>{t("lib.tree.mine", { n: mine, total: allIds.length })}</small>
          </span>
          <i aria-hidden="true">▾</i>
        </button>
      ) : (
        <h2 id="lt-h">{t("lib.tree.h")}</h2>
      )}
      {shown && <>
      <p className="lt-lead">{t("lib.tree.tap")}</p>
      <p className="lt-mine">
        <span className="lt-mine-bar" aria-hidden="true">
          <span style={{ width: `${(100 * mine) / Math.max(1, allIds.length)}%` }} />
        </span>
        {t("lib.tree.mine", { n: mine, total: allIds.length })}
      </p>
      <p className="lt-legend">
        <span className="lt-key in">{t("lib.tree.in")}</span>
        <span className="lt-key out">{t("lib.tree.out")}</span>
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
          <Fragment key={i}>
            {i > 0 && (
              <li className="lt-joint" aria-hidden="true">
                <Join a={width(i - 1)} b={width(i)} />
              </li>
            )}
            <li
              className={`lt-tier${tierOpen === i ? " open" : ""}`}
              style={{ width: `${width(i)}%`, "--i": i } as CSSProperties}
            >
              <button
                type="button"
                className="lt-tier-h"
                aria-expanded={tierOpen === i}
                onClick={() => setTierOpen(tierOpen === i ? null : i)}
              >
                <span className="lt-label">{tier.l[lang]}</span>
                <span className="lt-sum he" lang="he">
                  {[
                    ...tier.nodes,
                    ...(tier.groups ?? []).flatMap((g) => g.nodes),
                  ]
                    .filter(
                      (n, k, all) => all.findIndex((x) => x.he === n.he) === k,
                    )
                    .map((n) => n.he)
                    .join(" · ")}
                </span>
                {(() => {
                  const ids = tierBooks(i);
                  const n = ids.filter((id) => bookLearned(store, book(lib, id))).length;
                  return ids.length ? (
                    <span className={`lt-count${n === ids.length ? " full" : n ? " some" : ""}`}>
                      {n === ids.length ? "✓ " : ""}
                      {t("lib.tree.tierOf", { n, total: ids.length })}
                    </span>
                  ) : null;
                })()}
                <i className="lt-chev" aria-hidden="true">
                  ▾
                </i>
              </button>
              <div className="lt-body" inert={tierOpen !== i}>
                <div className="lt-body-in">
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
                </div>
              </div>
            </li>
          </Fragment>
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
      <p className="lt-note">
        {t("lib.tree.lead")} {t("lib.tree.note")}
      </p>
      </>}
      <Sheet
        open={!!b}
        onClose={() => setOpen(null)}
        title={b ? b.t[lang] : ""}
        closeLabel={t("ln.close")}
      >
        {b && card(b)}
        {b && (
          <p className="lt-go">
            <a
              className="btn"
              href={`#/books/${b.shelf + 1}`}
              onClick={() => setOpen(null)}
            >
              {t("lib.tree.toShelf", {
                n: b.shelf + 1,
                shelf: lib.shelves[b.shelf].t[lang],
              })}{" "}
              →
            </a>
          </p>
        )}
      </Sheet>
    </section>
  );
}
