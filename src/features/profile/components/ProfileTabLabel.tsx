import { PROFILE_TAB_META, type ProfileTab } from '../lib/profileTabs';
import { PendingRequestsBadge } from './PendingRequestsBadge';
import { ProfileIcon } from './ProfileIcon';

export type ProfileTabLabelProps = {
  tab: ProfileTab;
};

/** Icon + label, and the pending-requests count on the bookings tab. */
export function ProfileTabLabel({ tab }: ProfileTabLabelProps) {
  const { label, icon } = PROFILE_TAB_META[tab];

  return (
    <span className="inline-flex items-center gap-2">
      <ProfileIcon d={icon} className="hidden size-4.5 md:block" />
      {label}
      {tab === 'bookings' && <PendingRequestsBadge />}
    </span>
  );
}
