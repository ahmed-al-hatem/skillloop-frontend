import { useCurrentUser } from '@/features/auth';
import { BookingsTab } from '@/features/bookings';
import { ReviewsTab } from '@/features/reviews';
import { WalletTab } from '@/features/wallet';
import { EmptyState } from '@/shared/components/EmptyState';
import { Tabs } from '@/shared/components/ui/Tabs';
import { useTabParam } from '@/shared/hooks/useTabParam';
import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileOverviewTab } from '../components/ProfileOverviewTab';
import { ProfileTabLabel } from '../components/ProfileTabLabel';
import { PROFILE_TAB_META, PROFILE_TABS } from '../lib/profileTabs';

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
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-4 pt-6 pb-14 sm:px-8 sm:pt-7">
        <h1 className="sr-only">ملفي الشخصي</h1>
        <ProfileHeader user={user} />
        <Tabs
          label="أقسام حسابي"
          value={tab}
          onValueChange={setTab}
          items={PROFILE_TABS.map((value) => ({
            value,
            label: <ProfileTabLabel tab={value} user={user} />,
          }))}
          panelClassName="pt-5"
        >
          {tab === 'profile' ? (
            <ProfileOverviewTab user={user} />
          ) : tab === 'bookings' ? (
            <BookingsTab />
          ) : tab === 'wallet' ? (
            <WalletTab />
          ) : tab === 'reviews' ? (
            <ReviewsTab
              userId={user.id}
              ratingAvg={user.ratingAvg}
              ratingCount={user.ratingCount}
            />
          ) : (
            <EmptyState
              title={`قسم «${PROFILE_TAB_META[tab].label}» قيد الإنشاء`}
              description="سيظهر محتوى هذا القسم هنا قريباً."
            />
          )}
        </Tabs>
      </div>
    </>
  );
}
