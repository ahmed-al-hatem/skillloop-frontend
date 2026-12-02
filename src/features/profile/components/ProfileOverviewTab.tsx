import type { Me } from '@/features/auth';
import { AboutSection } from './AboutSection';
import { AccountCard } from './AccountCard';
import { BadgeCard } from './BadgeCard';
import { CompleteProfileCard } from './CompleteProfileCard';
import { MyServicesSection } from './MyServicesSection';
import { SkillsSection } from './SkillsSection';

export type ProfileOverviewTabProps = {
  user: Me;
};

/**
 * The «الملف» tab of `/me` (design `ProfileMe`). Main column: «نبذة», «المهارات» and «خدماتي». Side
 * column («خاص بك»): «أكمل ملفك», «شارة التوثيق» and the account card.
 */
export function ProfileOverviewTab({ user }: ProfileOverviewTabProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="flex min-w-0 flex-col gap-5">
        <AboutSection user={user} />
        <SkillsSection />
        <MyServicesSection />
      </div>
      <aside aria-label="خاص بك" className="flex flex-col gap-5">
        <CompleteProfileCard user={user} />
        <BadgeCard user={user} />
        <AccountCard user={user} />
      </aside>
    </div>
  );
}
