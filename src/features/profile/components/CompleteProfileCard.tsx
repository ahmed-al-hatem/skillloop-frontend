import { useState } from 'react';
import type { Me } from '@/features/auth';
import { ServiceWizardDialog, useMyServices } from '@/features/services';
import { cn } from '@/shared/lib/cn';
import { useMyLinks } from '../api/profile.queries';
import { CompleteProfileSkeleton } from './CompleteProfileSkeleton';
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
  service: 'M21 8 12 3 3 8l9 5 9-5zM3 8v8l9 5 9-5V8',
  links:
    'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
};
const CHECK = 'M20 6 9 17l-5-5';
const PLUS = 'M12 5v14M5 12h14';

/** Circumference of the progress ring (r = 54 in a 128 box). */
const RING = 2 * Math.PI * 54;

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
  ] as const;

  // Wait for both lists, so the card doesn't flash "incomplete" while they load.
  if (services.isPending || links.isPending) return <CompleteProfileSkeleton />;

  const total = items.length;
  const doneCount = items.filter((item) => item.done).length;
  const todo = items.filter((item) => !item.done);
  const done = items.filter((item) => item.done);
  const card = 'rounded-[20px] border border-border-subtle bg-surface-raised shadow-service';

  if (todo.length === 0) {
    return (
      <section role="status" className={cn(card, 'flex items-start gap-3 p-5')}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-muted text-success">
          <ProfileIcon d={CHECK} className="size-5" />
        </span>
        <div>
          <h2 className="text-base font-bold">ملفك مكتمل</h2>
          <p className="text-sm text-muted-foreground">ملف كامل يزيد ثقة من يزورك ويحجز معك.</p>
        </div>
      </section>
    );
  }

  const [next, ...later] = todo;
  const pct = Math.round((doneCount / total) * 100);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-stretch">
      <section
        aria-labelledby="complete-title"
        className="relative flex flex-col-reverse items-start gap-5 overflow-hidden rounded-3xl bg-primary px-6.5 py-5 text-primary-foreground shadow-[0_18px_36px_-18px_var(--color-primary)] sm:flex-row sm:items-center"
      >
        <span
          aria-hidden="true"
          className="absolute end-30 -top-27.5 size-55 animate-bubble-a rounded-full bg-primary-foreground/10"
        />
        <span
          aria-hidden="true"
          className="absolute -end-15 -bottom-37.5 size-65 animate-bubble-b rounded-full bg-primary-foreground/7"
        />

        <div className="relative flex min-w-0 flex-1 flex-col gap-2.5">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h2 id="complete-title" className="text-base font-extrabold">
              أكمل ملفك
            </h2>
            <b dir="ltr" className="font-latin text-[26px] leading-none font-extrabold">
              {doneCount}/{total}
            </b>
            <span className="text-[13px] opacity-85">خطوات مكتملة</span>
          </div>
          <div
            role="progressbar"
            aria-label="اكتمال الملف"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={doneCount}
            className="flex max-w-90 gap-1.5"
          >
            {items.map((item, i) => (
              <span
                key={item.key}
                className={cn(
                  'h-2 flex-1 rounded-full',
                  i < doneCount ? 'bg-secondary' : 'bg-primary-foreground/30',
                )}
              />
            ))}
          </div>
          <p className="text-[13.5px] leading-relaxed opacity-90">{next.hint}</p>
          <button
            type="button"
            onClick={next.go}
            className="mt-0.5 inline-flex h-10 items-center gap-2 self-start rounded-xl bg-secondary px-4 text-sm font-extrabold text-secondary-foreground hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
          >
            <ProfileIcon d={PLUS} className="stroke-[2.4]" />
            {next.heroCta}
          </button>
        </div>

        <div aria-hidden="true" className="relative size-26 shrink-0">
          <svg viewBox="0 0 128 128" className="size-full -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="54"
              fill="none"
              strokeWidth="12"
              className="stroke-primary-foreground/20"
            />
            <circle
              cx="64"
              cy="64"
              r="54"
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${((RING * doneCount) / total).toFixed(1)} ${RING.toFixed(1)}`}
              className="stroke-secondary"
            />
          </svg>
          <b
            dir="ltr"
            className="absolute inset-0 flex items-center justify-center font-latin text-2xl font-extrabold"
          >
            {pct}%
          </b>
        </div>
      </section>

      <section
        aria-labelledby="next-step-title"
        className={cn(card, 'flex flex-col justify-center gap-3 px-5 py-4.5')}
      >
        <h2 id="next-step-title" className="text-base font-bold">
          خطوتك التالية
        </h2>
        <div className="flex items-center gap-3 rounded-[14px] bg-accent px-3 py-2.5">
          <span
            aria-hidden="true"
            className="flex size-8.5 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-foreground"
          >
            <ProfileIcon d={ICONS[next.key]} className="stroke-[2.2]" />
          </span>
          <span className="flex-1 text-sm font-bold">{next.todo}</span>
          <button
            type="button"
            onClick={next.go}
            aria-label={`${next.cta} · ${next.todo}`}
            className="rounded-lg px-2 py-1 text-[13px] font-extrabold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {next.cta}
          </button>
        </div>
        {later.length > 0 && (
          <>
            <h3 className="text-[12.5px] font-normal text-muted-foreground">بعدها</h3>
            <ul className="-mt-1 flex flex-wrap gap-2">
              {later.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={item.go}
                    className="inline-flex h-7.5 items-center gap-1.5 rounded-full border border-border bg-surface-raised ps-2 pe-2.5 text-[12.5px] font-semibold transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <ProfileIcon d={ICONS[item.key]} className="size-3.5 text-primary" />
                    {item.todo}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {done.length > 0 && (
          <>
            <h3 className="text-[12.5px] font-normal text-muted-foreground">أنجزت</h3>
            <ul className="-mt-1 flex flex-wrap gap-2">
              {done.map((item) => (
                <li
                  key={item.key}
                  className="inline-flex h-7.5 items-center gap-1.5 rounded-full bg-secondary/20 ps-2 pe-2.5 text-[12.5px] font-semibold"
                >
                  <ProfileIcon d={CHECK} className="size-3.25 stroke-[2.6] text-success" />
                  {item.doneLabel}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {addingService && <ServiceWizardDialog onClose={() => setAddingService(false)} />}
      {editing && (
        <EditProfileDrawer user={user} open onOpenChange={(open) => !open && setEditing(false)} />
      )}
    </div>
  );
}
