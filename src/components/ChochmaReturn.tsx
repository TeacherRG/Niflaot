import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { gameOfRoute } from '../core/chochmaGames';

/** «Хохма плиа»: из шага-игры занятия ушли на страницу игры — там плашка «← Вернуться к занятию» (до конца вкладки) */
export const RETURN_KEY = 'niflaot:chochma-return';

export function ChochmaReturn({ route }: { route: string }) {
  const { t } = useI18n();
  const [back, setBack] = useState<string | null>(null);
  useEffect(() => {
    let to: string | null = null;
    try {
      to = sessionStorage.getItem(RETURN_KEY);
      // вернулись на страницу курса — плашка больше не нужна
      if (route.startsWith('chochma')) sessionStorage.removeItem(RETURN_KEY);
    } catch {}
    setBack(to && gameOfRoute(`#/${route}`) ? to : null);
  }, [route]);
  if (!back) return null;
  return (
    <a className="hp-return" href={back}>
      <span className="hp-arr-back" aria-hidden="true">
        ←
      </span>{' '}
      {t('hp.returnLesson')}
    </a>
  );
}
