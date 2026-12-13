import type { ReactNode } from 'react';

/** «Выучено» — заметно, жирным значком кубка (владелец, 13.12.2026: «выделить жирным значком кубка, и так везде»). */
export function Learned({ children }: { children: ReactNode }) {
  return (
    <b className="learned">
      <span className="learned-cup" aria-hidden="true">🏆</span>
      {children}
    </b>
  );
}
