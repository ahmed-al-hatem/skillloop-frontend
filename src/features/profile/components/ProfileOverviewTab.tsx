import type { Me } from '@/features/auth';
import { AboutSection } from './AboutSection';
import { CompleteProfileCard } from './CompleteProfileCard';
import { MyServicesSection } from './MyServicesSection';

export type ProfileOverviewTabProps = {
  user: Me;
};

/**
 * The «الملف» tab of `/me` (design `ProfileTabsV3`): «أكمل ملفك» with «خطوتك التالية» beside it,
 * then «نبذة», then «خدماتي» three cards to a row. Email, phone and the password live in
 * «تعديل المعلومات».
 */
export function ProfileOverviewTab({ user }: ProfileOverviewTabProps) {
  return (
    <div className="flex flex-col gap-7">
      <CompleteProfileCard user={user} />
      <AboutSection user={user} />
      <MyServicesSection />
    </div>
  );
}
