import { useI18n } from '../i18n';
import { chainList } from '../core/chainLists';
import type { ChainRef } from '../core/chainInvite';

/** Сами ссылки: цепочки и «Все игры» (отдельным файлом — списки «Цепочки» грузятся только здесь) */
export default function ChainInviteLinks({ chains }: { chains: ChainRef[] }) {
  const { t, locale, ui } = useI18n();
  return (
    <section className="play-now no-print" aria-labelledby="play-now">
      <h2 id="play-now">{t('play.now')}</h2>
      <ul>
        {chains.map(([id, part]) => {
          const list = chainList(id)!;
          const p = list.parts.length > 1 ? list.parts[part - 1].t?.[locale] : undefined;
          return (
            <li key={id + part}>
              <a href={`#/chain/${id}/${part}`}>
                <b>{ui === 'he' ? list.he : list.title[locale]}</b>
                <small>
                  {p && ui !== 'he' ? `${p} · ` : ''}
                  {t('play.chain')}
                </small>
              </a>
            </li>
          );
        })}
      </ul>
      <a className="play-all" href="#/games">
        {t('games.all')} →
      </a>
    </section>
  );
}
