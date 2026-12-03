import { useState } from 'react';
import type { Me } from '@/features/auth';
import { ServiceWizardDialog, useMyServices } from '@/features/services';
import { cn } from '@/shared/lib/cn';
import { useMyLinks } from '../api/profile.queries';
import { EditProfileDrawer } from './EditProfileDrawer';
import { ProfileIcon } from './ProfileIcon';
import { PHOTO_BUTTON_ID } from './ProfilePhoto';
import { LINKS_BUTTON_ID } from './SocialLinksEditor';

const ICONS = {
  photo:
    'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  bio: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  phone:
    'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  service:
    'M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
  links:
    'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  done: 'm5 12 5 5 9-10',
};

/** Opens another control of the page (the photo picker, the links editor). */
const activate = (id: string) => document.getElementById(id)?.click();

export type CompleteProfileCardProps = {
  user: Me;
};

/**
 * «أكمل ملفك» (design `ProfileMe` + `ProfileCompleteStates`): 5 things that make a profile
 * trustworthy, counted here from data we already have (plan §2.1 #12, not a server number),
 * each with a shortcut. When all are done: «ملفك مكتمل».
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
      label: 'أضف صورتك',
      cta: 'رفع',
      done: Boolean(user.photoUrl),
      go: () => activate(PHOTO_BUTTON_ID),
    },
    {
      key: 'bio',
      label: 'اكتب نبذة عنك',
      cta: 'اكتب',
      done: Boolean(user.bio),
      go: () => setEditing(true),
    },
    {
      key: 'phone',
      label: 'أضف رقم هاتفك',
      cta: 'أضف',
      done: Boolean(user.phone),
      go: () => setEditing(true),
    },
    {
      key: 'service',
      label: 'أضف خدمتك الأولى',
      cta: 'أضف',
      done: hasService,
      go: () => setAddingService(true),
    },
    {
      key: 'links',
      label: 'أضف رابطاً لأعمالك',
      cta: 'أضف',
      done: Boolean(links.data?.length),
      go: () => activate(LINKS_BUTTON_ID),
    },
  ] as const;

  // Wait for both lists, so the card doesn't flash "incomplete" while they load.
  if (services.isPending || links.isPending) return null;

  const doneCount = items.filter((item) => item.done).length;
  const card = 'rounded-[14px] border border-border bg-surface-raised p-5';

  if (doneCount === items.length) {
    return (
      <section role="status" className={cn(card, 'flex items-start gap-3')}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-muted text-success">
          <ProfileIcon d={ICONS.done} className="size-5" />
        </span>
        <div>
          <h2 className="text-base font-bold">ملفك مكتمل</h2>
          <p className="text-sm text-muted-foreground">ملف كامل يزيد ثقة من يزورك ويحجز معك.</p>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="complete-title" className={cn(card, 'flex flex-col gap-3.5')}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="complete-title" className="text-base font-bold">
          أكمل ملفك
        </h2>
        <span className="text-sm text-muted-foreground">
          <b dir="ltr" className="font-latin text-foreground">
            {doneCount}
          </b>{' '}
          من{' '}
          <bdi dir="ltr" className="font-latin">
            {items.length}
          </bdi>
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="اكتمال الملف"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={doneCount}
        className="flex gap-1"
      >
        {items.map((item, i) => (
          <span
            key={item.key}
            className={cn('h-1.5 flex-1 rounded-full', i < doneCount ? 'bg-primary' : 'bg-muted')}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-1">
        {items
          .filter((item) => !item.done)
          .map((item) => (
            <li key={item.key} className="flex items-center gap-2.5 py-1">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
              >
                <ProfileIcon d={ICONS[item.key]} />
              </span>
              <span className="flex-1 text-sm">{item.label}</span>
              <button
                type="button"
                onClick={item.go}
                aria-label={`${item.cta} · ${item.label}`}
                className="rounded-lg px-2.5 py-1 text-sm font-semibold text-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                {item.cta}
              </button>
            </li>
          ))}
      </ul>

      {addingService && <ServiceWizardDialog onClose={() => setAddingService(false)} />}
      {editing && (
        <EditProfileDrawer user={user} open onOpenChange={(open) => !open && setEditing(false)} />
      )}
    </section>
  );
}
