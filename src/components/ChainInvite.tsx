import { lazy, Suspense } from 'react';
import { PARSHA_CHAINS, chainsOf, type ChainRef } from '../core/chainInvite';

const Links = lazy(() => import('./ChainInviteLinks'));
const Invite = ({ chains }: { chains?: ChainRef[] }) =>
  chains?.length ? (
    <Suspense fallback={null}>
      <Links chains={chains} />
    </Suspense>
  ) : null;

/** «А сейчас вы можете поиграть» — под рассказом и отрывком дня: цепочки об этом месте (src/core/chainInvite.ts) */
export const ChainInvite = ({ refs }: { refs: { b: string; from: number; to: number }[] }) => <Invite chains={chainsOf(refs)} />;
/** …и под уроком недельной главы */
export const ParshaChainInvite = ({ parsha }: { parsha: string }) => <Invite chains={PARSHA_CHAINS[parsha]} />;
