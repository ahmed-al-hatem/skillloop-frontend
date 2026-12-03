import { useCurrentUser } from '@/features/auth';
import { BookingsTab } from '@/features/bookings';
import { ReviewsTab } from '@/features/reviews';
import { WalletTab } from '@/features/wallet';
import { Tabs } from '@/shared/components/ui/Tabs';
import { useTabParam } from '@/shared/hooks/useTabParam';
import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileOverviewTab } from '../components/ProfileOverviewTab';
import { ProfileTabLabel } from '../components/ProfileTabLabel';
import { PROFILE_TABS } from '../lib/profileTabs';

/**
 * `/me` (behind `RequireAuth`, which shows the loading and error states of `me`): the member's
 * identity card and the account tabs. Each tab's content lands with its own item (plan §5).
 */
export function ProfileMePage() {
  const { data: user } = useCurrentUser();
  const [tab, setTab] = useTabParam(PROFILE_TABS);

  // `RequireAuth` renders this page only once `me` has loaded.
  if (!user) return null;

  return (
    <>
      <title>ملفي الشخصي · SkillLoop</title>
      {/* Grey band edge to edge (as behind the skills results), so the white cards stand out. */}
      <div className="bg-results-band">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-4 pt-6 pb-14 sm:px-8 sm:pt-7">
          <h1 className="sr-only">ملفي الشخصي</h1>
          <ProfileHeader user={user} />
          <Tabs
            label="أقسام حسابي"
            value={tab}
            onValueChange={setTab}
            items={PROFILE_TABS.map((value) => ({
              value,
              label: <ProfileTabLabel tab={value} />,
            }))}
            panelClassName="pt-5"
          >
            {tab === 'profile' ? (
              <ProfileOverviewTab user={user} />
            ) : tab === 'bookings' ? (
              <BookingsTab />
            ) : tab === 'wallet' ? (
              <WalletTab />
            ) : (
              <ReviewsTab
                userId={user.id}
                ratingAvg={user.ratingAvg}
                ratingCount={user.ratingCount}
              />
            )}
          </Tabs>
        </div>
      </div>
    </>
  );
}
