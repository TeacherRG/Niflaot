import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/locales/ru';
import { SECTIONS, loadMySet, parseSet, saveMySet, sectionById } from '../core/sections';
import { ShareButton, TopBar, usePageShareText } from './TopBar';
import { Colophon } from './Colophon';
import { installSection } from './SectionShortcut';
import './mySetPage.css';

/**
 * `#/my[/<id>,<id>…]` — «Мои разделы» (владелец, 15.12.2026): только то, чем человек пользуется, — крупными плитками.
 * Подборку можно собрать, сохранить себе (сайт тогда открывается с неё, main.tsx) и отправить ссылкой: друг откроет
 * `#/my/siddur,games` и увидит те же плитки. У каждой плитки — «📲 значком на экран» (ярлык раздела, SectionShortcut.tsx).
 */
export function MySetPage({ ids: fromRoute }: { ids?: string }) {
  const { t } = useI18n();
  const [saved, setSaved] = useState(loadMySet);
  const sent = fromRoute !== undefined;
  const [ids, setIds] = useState<string[]>(() => (sent ? parseSet(fromRoute) : saved.s));
  const [edit, setEdit] = useState(() => ids.length === 0);
  const name = (id: string) => t(`sec.${id}` as MessageKey);
  const same = ids.length > 0 && ids.join(',') === saved.s.join(',');

  useEffect(() => {
    document.title = `${t('my.title')} · ${t('app.title')}`;
  }, [t]);
  // the address follows the set — «Поделиться» then sends exactly it
  useEffect(() => {
    const want = ids.length ? `#/my/${ids.join(',')}` : '#/my';
    if (location.hash !== want) history.replaceState(history.state, '', want);
  }, [ids]);
  usePageShareText(ids.length ? t('my.shareText', { list: ids.map(name).join(', ') }) : null);

  const toggle = (id: string) => setIds((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  const save = () => {
    const next = { s: ids, start: saved.start };
    saveMySet(next);
    setSaved(next);
    setEdit(false);
  };
  const setStart = (start: boolean) => {
    const next = { ...saved, start };
    saveMySet(next);
    setSaved(next);
  };
  const tiles = useMemo(() => ids.map((id) => sectionById(id)!).filter(Boolean), [ids]);

  return (
    <>
      <TopBar title={t('my.title')} />
      <div className="wrap my-wrap">
        <header className="tk-head">
          <h1>{t('my.title')}</h1>
          <p className="my-lead">{sent && !same && ids.length ? t('my.leadSent') : t('my.lead')}</p>
        </header>

        {tiles.length > 0 && (
          <div className="my-grid">
            {tiles.map((s, i) => (
              <div key={s.id} className={'my-tile gm-c' + (i % 8)}>
                <a className="my-tile-a" href={`#/${s.route}`}>
                  <span className="my-icon" aria-hidden="true">
                    {s.icon}
                  </span>
                  <span className="my-name">{name(s.id)}</span>
                  <span className="my-he he" lang="he">
                    {s.he}
                  </span>
                  <span className="my-sub">{t(`sec.${s.id}.sub` as MessageKey)}</span>
                </a>
                <button className="my-pin" onClick={() => installSection(s)} title={t('my.iconOf', { name: name(s.id) })}>
                  📲 {t('my.icon')}
                </button>
              </div>
            ))}
          </div>
        )}

        {ids.length > 0 && (
          <div className="my-actions">
            {!same && (
              <button className="btn" onClick={save}>
                {t('my.save')}
              </button>
            )}
            <ShareButton label />
            {same && (
              <label className="my-start">
                <input type="checkbox" checked={saved.start} onChange={(e) => setStart(e.target.checked)} />
                {t('my.start')}
              </label>
            )}
          </div>
        )}
        {same && !edit && <p className="my-note">✓ {t('my.saved')}</p>}

        <details className="my-edit" open={edit} onToggle={(e) => setEdit((e.target as HTMLDetailsElement).open)}>
          <summary>
            {t(ids.length ? 'my.change' : 'my.choose')} <span aria-hidden="true">▾</span>
          </summary>
          <p className="my-hint">{t('my.chooseP')}</p>
          <div className="my-chips">
            {SECTIONS.map((s) => {
              const on = ids.includes(s.id);
              return (
                <button key={s.id} className={'my-chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggle(s.id)}>
                  <span aria-hidden="true">{on ? '✓' : s.icon}</span> {name(s.id)}
                </button>
              );
            })}
          </div>
        </details>

        <p className="my-all">
          <a href="#/">{t('my.all')} →</a>
        </p>
      </div>
      <Colophon />
    </>
  );
}
