import { useMode } from '../core/mode';
import { MOSHE } from '../library/moshe';
import { useLib } from './useLib';

/** The link of «От Моше до Моше» unfolded in the game: who he is, his teacher and a short life (the full card — in the course `#/moshe`) */
export default function ChainBio({ seq }: { seq: number }) {
  const { t, lang } = useLib(MOSHE);
  const kids = useMode() === 'kids';
  const b = MOSHE.books[seq - 1];
  if (!b) return null;
  return (
    <div className="ch-bio" dir="auto">
      <p>
        <b>{b.s[lang]}.</b>
      </p>
      <p>
        <span className="ch-d-l">{t('lm.from')}:</span> {b.af[lang]}
      </p>
      {!kids && <p>{b.bio![lang]}</p>}
    </div>
  );
}
