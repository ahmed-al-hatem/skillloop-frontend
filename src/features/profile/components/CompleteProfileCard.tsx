import { useState } from 'react';
import type { Me } from '@/features/auth';
import { ServiceWizardDialog, useMyServices } from '@/features/services';
import { cn } from '@/shared/lib/cn';
import { useMyLinks } from '../api/profile.queries';
import { CompleteProfileSkeleton } from './CompleteProfileSkeleton';
import { EditProfileDrawer } from './EditProfileDrawer';
import { CHECK_ICON, PROFILE_CARD, type ProfileStep } from './completeProfileSteps';
import { CompleteProfileHero } from './CompleteProfileHero';
import { CompleteProfileNextStep } from './CompleteProfileNextStep';
import { ProfileIcon } from './ProfileIcon';
import { PHOTO_BUTTON_ID } from './ProfilePhoto';
import { LINKS_BUTTON_ID } from './SocialLinksEditor';

/** Opens another control of the page (the photo picker, the links editor). */
const activate = (id: string) => document.getElementById(id)?.click();

export type CompleteProfileCardProps = {
  user: Me;
};

/**
 * «أكمل ملفك» (design `ProfileTabsV3`): 5 things that make a profile trustworthy, counted here
 * from data we already have (plan §2.1 #12, not a server number). A purple card with the
 * progress and a shortcut to the first missing step, and beside it «خطوتك التالية»: that step,
 * the other missing ones as small chips («بعدها»), and what is already done («أنجزت»). When all are done: «ملفك مكتمل».
 */
export function CompleteProfileCard({ user }: CompleteProfileCardProps) {
  const [editing, setEditing] = useState(false);
  const [addingService, setAddingService] = useState(false);
  const services = useMyServices({ pageSize: 50 });
  const links = useMyLinks();

  const hasService = Boolean(services.data?.data.some((s) => s.status !== 'ARCHIVED'));
  const items = [
    {
      key: 'photo',
      todo: 'أضف صورة شخصية',
      doneLabel: 'صورتك',
      cta: 'رفع',
      heroCta: 'أضف صورتك',
      hint: 'الصورة الشخصية تزيد ثقة الأعضاء بك وحجوزاتهم منك.',
      done: Boolean(user.photoUrl),
      go: () => activate(PHOTO_BUTTON_ID),
    },
    {
      key: 'bio',
      todo: 'اكتب نبذة عنك',
      doneLabel: 'نبذة عنك',
      cta: 'اكتب',
      heroCta: 'اكتب نبذتك',
      hint: 'سطران عمّا تتقنه هما أول ما يقرؤه من يزور ملفك.',
      done: Boolean(user.bio),
      go: () => setEditing(true),
    },
    {
      key: 'phone',
      todo: 'أضف رقم هاتفك',
      doneLabel: 'رقم هاتفك',
      cta: 'أضف',
      heroCta: 'أضف رقمك',
      hint: 'رقم هاتفك يكمل بيانات حسابك.',
      done: Boolean(user.phone),
      go: () => setEditing(true),
    },
    {
      key: 'service',
      todo: 'أضف خدمتك الأولى',
      doneLabel: 'خدمة واحدة على الأقل',
      cta: 'أضف',
      heroCta: 'أضف خدمة',
      hint: 'أضف خدمتك الأولى ليبدأ الأعضاء بحجزها منك.',
      done: hasService,
      go: () => setAddingService(true),
    },
    {
      key: 'links',
      todo: 'أضف روابط أعمالك',
      doneLabel: 'روابط أعمالك',
      cta: 'أضف',
      heroCta: 'أضف رابطاً',
      hint: 'روابط أعمالك تُري الأعضاء ما أنجزته من قبل.',
      done: Boolean(links.data?.length),
      go: () => activate(LINKS_BUTTON_ID),
    },
  ] satisfies ProfileStep[];

  // Wait for both lists, so the card doesn't flash "incomplete" while they load.
  if (services.isPending || links.isPending) return <CompleteProfileSkeleton />;

  const total = items.length;
  const doneCount = items.filter((item) => item.done).length;
  const todo = items.filter((item) => !item.done);
  const done = items.filter((item) => item.done);

  if (todo.length === 0) {
    return (
      <section role="status" className={cn(PROFILE_CARD, 'flex items-start gap-3 p-5')}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-muted text-success">
          <ProfileIcon d={CHECK_ICON} className="size-5" />
        </span>
        <div>
          <h2 className="text-base font-bold">ملفك مكتمل</h2>
          <p className="text-sm text-muted-foreground">ملف كامل يزيد ثقة من يزورك ويحجز معك.</p>
        </div>
      </section>
    );
  }

  const [next, ...later] = todo;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-stretch">
      <CompleteProfileHero doneCount={doneCount} total={total} next={next} />
      <CompleteProfileNextStep next={next} later={later} done={done} />

      {addingService && <ServiceWizardDialog onClose={() => setAddingService(false)} />}
      {editing && (
        <EditProfileDrawer user={user} open onOpenChange={(open) => !open && setEditing(false)} />
      )}
    </div>
  );
}
