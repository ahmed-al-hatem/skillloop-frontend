import type { Me } from '@/features/auth';
import { AboutSection } from './AboutSection';
import { MyServicesSection } from './MyServicesSection';
import { SkillsSection } from './SkillsSection';

export type ProfileOverviewTabProps = {
  user: Me;
};

/**
 * The «الملف» tab of `/me` (design `ProfileMe`). Main column: «نبذة», «المهارات» and «خدماتي». The side
 * cards (complete your profile, badge, account) land with plan items 1.6 / 1.7.
 */
export function ProfileOverviewTab({ user }: ProfileOverviewTabProps) {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <AboutSection user={user} />
      <SkillsSection />
      <MyServicesSection />
    </div>
  );
}
