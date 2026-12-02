import type { Me } from '@/features/auth';
import { AboutSection } from './AboutSection';
import { CompleteProfileCard } from './CompleteProfileCard';
import { MyServicesSection } from './MyServicesSection';

export type ProfileOverviewTabProps = {
  user: Me;
};

/**
 * The «الملف» tab of `/me` (design `ProfileMe`). Main column: «نبذة». Side column («خاص بك»):
 * «أكمل ملفك». Email, phone and the password live in «تعديل المعلومات». «خدماتي» runs full width below, three cards to a row.
 */
export function ProfileOverviewTab({ user }: ProfileOverviewTabProps) {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <AboutSection user={user} />
        <aside aria-label="خاص بك" className="flex flex-col gap-5">
          <CompleteProfileCard user={user} />
        </aside>
      </div>
      <MyServicesSection />
    </div>
  );
}
