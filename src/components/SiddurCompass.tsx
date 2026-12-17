import { useEffect, useState } from 'react';
import { ClockCompass } from './ClockCompass';
import { currentSpot } from '../core/alarm';

/**
 * Компас «Часов» в сидуре (владелец, 17.12.2026: «компас в сидуре не появился»): кнопка 🧭 рядом с «ⓘ» —
 * в Кидуш Левана открывается на Луне, в остальных молитвах — на Йерушалаим (куда стоять лицом).
 * Грузится только по нажатию.
 */
export default function SiddurCompass({ moon }: { moon: boolean }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, []);
  return <ClockCompass open spot={currentSpot()} now={now} start={moon ? 'moon' : 'jer'} klLink={!moon} />;
}
