import { useState } from 'react';
import type { Me } from '@/features/auth';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { cn } from '@/shared/lib/cn';
import { useMyVerification } from '../api/profile.queries';
import { shortUrl } from '../lib/linkPlatforms';
import type { MyVerification } from '../schemas/profile.schema';
import { EditProfileDrawer } from './EditProfileDrawer';
import { VerificationRequestDialog } from './VerificationRequestDialog';

const BADGE =
  'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z';
const CHECK = 'm8.5 12.2 2.4 2.4 4.6-4.8';

/** «5 ديسمبر 2026», as in the design (Latin digits like the rest of the UI). */
const longDate = (iso: string) =>
  new Intl.DateTimeFormat('ar-u-nu-latn', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso));

type Tone = 'neutral' | 'pending' | 'approved' | 'danger';
const TONES: Record<Tone, string> = {
  neutral: 'bg-muted text-foreground',
  pending: 'bg-warning-muted text-warning',
  approved: 'bg-accent text-primary',
  danger: 'bg-danger-muted text-danger',
};

type BadgeView = {
  title: string;
  text: string;
  tone: Tone;
  action?: 'ask' | 'wait' | 'phone';
  links?: { name: string; url: string }[];
};

/** The card's message from the member and their latest request (VER-08, design `ProfileMe`). */
function badgeView(user: Me, status: MyVerification): BadgeView {
  const latest = status.latestRequest;
  const reopens = status.canRequestAt ? longDate(status.canRequestAt) : null;
  const again = reopens ? ` يمكنك الطلب من جديد في ${reopens}.` : '';

  if (status.hasVerifiedBadge) {
    return {
      title: 'حسابك موثّق',
      text: 'تظهر الشارة بجانب اسمك في ملفك وخدماتك ونتائج البحث.',
      tone: 'approved',
    };
  }
  if (latest?.status === 'PENDING') {
    return {
      title: 'طلبك قيد المراجعة',
      text: `أرسلته في ${longDate(latest.createdAt)}. يصلك بريد عند القرار.`,
      tone: 'pending',
      links: latest.links,
    };
  }
  if (!user.emailVerified) {
    return { title: 'الطلب مقفل', text: 'فعّل بريدك أولاً لتطلب الشارة.', tone: 'neutral' };
  }
  if (!user.phone) {
    return {
      title: 'الطلب مقفل',
      text: 'أضف رقم هاتفك أولاً لتطلب الشارة.',
      tone: 'neutral',
      action: 'phone',
    };
  }
  if (latest?.status === 'REJECTED') {
    return {
      title: 'لم يُقبل طلبك',
      text: `${latest.reviewReason ?? ''}${again}`.trim(),
      tone: 'danger',
      action: reopens ? 'wait' : 'ask',
    };
  }
  if (latest?.status === 'REVOKED') {
    return {
      title: 'أُزيلت الشارة',
      text: `${latest.revokedReason ?? ''}${again}`.trim(),
      tone: 'danger',
      action: reopens ? 'wait' : 'ask',
    };
  }
  return {
    title: 'لا تملك الشارة بعد',
    text: 'شارة التوثيق تعني أن فريق المنصة راجع حسابك وأعمالك. أرسل من 1 إلى 5 روابط تثبت خبرتك.',
    tone: 'neutral',
    action: 'ask',
  };
}

export type BadgeCardProps = {
  user: Me;
};

/**
 * «شارة التوثيق» on the «الملف» side column (design `ProfileMe`, SRS 5.8): locked (email / phone),
 * none, pending (with the sent links), approved, rejected / removed (reason + wait date). Not
 * the same as a verified email.
 */
export function BadgeCard({ user }: BadgeCardProps) {
  const verification = useMyVerification();
  const [dialog, setDialog] = useState<'request' | 'phone' | null>(null);
  const card = 'flex flex-col gap-3 rounded-[14px] border border-border bg-surface-raised p-5';

  const header = (iconTone: string) => (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-6 shrink-0', iconTone)}>
        <path d={BADGE} className="fill-current" />
        <path
          d={CHECK}
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-surface-raised"
        />
      </svg>
      <h2 id="badge-title" className="text-base font-bold">
        شارة التوثيق
      </h2>
    </div>
  );

  if (verification.isPending) {
    return (
      <section aria-labelledby="badge-title" aria-busy="true" className={card}>
        {header('text-muted-foreground')}
        <Skeleton className="h-16 rounded-xl" />
      </section>
    );
  }
  if (verification.isError) {
    return (
      <section aria-labelledby="badge-title" className={card}>
        {header('text-muted-foreground')}
        <ErrorState
          error={verification.error}
          onRetry={() => void verification.refetch()}
          isRetrying={verification.isRefetching}
        />
      </section>
    );
  }

  const view = badgeView(user, verification.data);
  const reopens = verification.data.canRequestAt;

  return (
    <section aria-labelledby="badge-title" className={card}>
      {header(view.tone === 'approved' ? 'text-primary' : 'text-muted-foreground')}
      <div className={cn('flex flex-col gap-1.5 rounded-xl p-3.5', TONES[view.tone])}>
        <b className="text-sm">{view.title}</b>
        {view.text && <p className="text-sm leading-[1.8] text-foreground/85">{view.text}</p>}
        {view.links && view.links.length > 0 && (
          <ul aria-label="الروابط المرسلة" className="mt-1 flex flex-col gap-1 text-xs">
            {view.links.map((link) => (
              <li key={link.url} className="flex justify-between gap-2 text-foreground/85">
                <span className="truncate">{link.name}</span>
                <span dir="ltr" className="truncate text-muted-foreground">
                  {shortUrl(link.url)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {view.action === 'ask' && <Button onClick={() => setDialog('request')}>اطلب الشارة</Button>}
      {view.action === 'wait' && reopens && (
        <Button disabled>اطلب الشارة · متاح في {longDate(reopens)}</Button>
      )}
      {view.action === 'phone' && (
        <Button variant="outline" onClick={() => setDialog('phone')}>
          أضف الرقم
        </Button>
      )}

      {dialog === 'request' && <VerificationRequestDialog onClose={() => setDialog(null)} />}
      {dialog === 'phone' && (
        <EditProfileDrawer user={user} open onOpenChange={(open) => !open && setDialog(null)} />
      )}
    </section>
  );
}
