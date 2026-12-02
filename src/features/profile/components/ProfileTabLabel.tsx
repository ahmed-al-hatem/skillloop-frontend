import type { Me } from '@/features/auth';
import { useWallet } from '@/features/wallet';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { PROFILE_TAB_META, type ProfileTab } from '../lib/profileTabs';
import { PendingRequestsBadge } from './PendingRequestsBadge';
import { ProfileIcon } from './ProfileIcon';

const STAR = 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z';
const chip =
  'hidden items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-foreground/85 md:inline-flex';

export type ProfileTabLabelProps = {
  tab: ProfileTab;
  user: Me;
};

/**
 * Icon + label, the pending-requests count (bookings), and the balance (wallet) or rating (reviews)
 * chip on wide screens. The balance comes from `GET /wallet`, like the header and the wallet card,
 * so a purchase or a booking updates all of them together.
 */
export function ProfileTabLabel({ tab, user }: ProfileTabLabelProps) {
  const { label, icon } = PROFILE_TAB_META[tab];
  const wallet = useWallet({ enabled: tab === 'wallet' });

  return (
    <span className="inline-flex items-center gap-2">
      <ProfileIcon d={icon} className="hidden size-4.5 md:block" />
      {label}
      {tab === 'bookings' && <PendingRequestsBadge />}
      {tab === 'wallet' && wallet.data && (
        <PointsAmount value={wallet.data.pointsAvailable} className={chip} />
      )}
      {tab === 'reviews' && user.ratingCount > 0 && (
        <span dir="ltr" className={chip}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-rating">
            <path d={STAR} />
          </svg>
          <span className="font-latin">{user.ratingAvg.toFixed(1)}</span>
        </span>
      )}
    </span>
  );
}
