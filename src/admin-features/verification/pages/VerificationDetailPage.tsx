import { Link, useLocation, useParams } from 'react-router';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { ROUTES } from '@/shared/constants/routes';
import { useConfirm } from '@/shared/hooks/useConfirm';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateTime } from '@/shared/lib/format';
import { useVerificationAction, useVerificationRequest } from '../api/verification.queries';
import { verificationStatusLabel } from '../verification.schema';

const actionCopy = {
  approve: { label: 'قبول الطلب', effect: 'سيحصل العضو على شارة التوثيق.' },
  reject: { label: 'رفض الطلب', effect: 'سيُبلّغ العضو بسبب الرفض.' },
  revoke: {
    label: 'إزالة الشارة',
    effect: 'ستُزال شارة التوثيق من الملف العام ويُبلّغ العضو بالسبب.',
  },
} as const;

export function VerificationDetailPage() {
  const { id = '' } = useParams();
  const { search } = useLocation();
  const query = useVerificationRequest(id);
  const mutation = useVerificationAction();
  const confirm = useConfirm();
  const toast = useToast();
  const item = query.data;

  function decide(action: keyof typeof actionCopy) {
    if (!item) return;
    const copy = actionCopy[action];
    void confirm({
      risk: action === 'revoke' ? 'high' : 'medium',
      title: copy.label,
      description: copy.effect,
      confirmLabel: copy.label,
      reason: action === 'approve' ? undefined : { label: 'السبب', min: 10, max: 500 },
      acknowledge: action === 'revoke' ? 'أفهم أن الشارة ستُزال من الملف العام' : undefined,
      onConfirm: async ({ reason }) => {
        await mutation.mutateAsync(
          action === 'approve'
            ? { id, userId: item.user.id, action }
            : { id, userId: item.user.id, action, reason: reason ?? '' },
        );
        toast.success('تم حفظ القرار');
      },
    });
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 md:p-8">
      <Link
        className="w-fit text-primary hover:underline"
        to={{ pathname: ROUTES.admin.verification, search }}
      >
        العودة إلى طلبات التوثيق
      </Link>
      <h1 className="text-[22px] font-bold">تفاصيل طلب التوثيق</h1>
      {query.isError || query.fetchStatus === 'paused' ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : item ? (
        <section className="flex flex-col gap-4 rounded-2xl border bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              className="font-bold text-primary hover:underline"
              to={ROUTES.admin.member(item.user.id)}
            >
              <bdi>{item.user.fullName}</bdi>
            </Link>
            <StatusBadge>{verificationStatusLabel[item.status]}</StatusBadge>
          </div>
          <p className="text-sm text-muted-foreground">{formatDateTime(item.createdAt)}</p>
          <h2 className="font-semibold">روابط الإثبات</h2>
          {item.links.length ? (
            <ul className="space-y-2">
              {item.links.map((link) => (
                <li key={`${link.name}-${link.url}`}>
                  {/^https?:\/\//i.test(link.url) ? (
                    <a
                      className="break-all text-primary hover:underline"
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <span>{link.name}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="لا توجد روابط إثبات" />
          )}
          {item.note && <p className="whitespace-pre-wrap">{item.note}</p>}
          {(item.revokedReason || item.reviewReason) && (
            <p className="whitespace-pre-wrap">{item.revokedReason ?? item.reviewReason}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {item.status === 'PENDING' && (
              <>
                <Button onClick={() => decide('approve')}>قبول الطلب</Button>
                <Button variant="outline" onClick={() => decide('reject')}>
                  رفض الطلب
                </Button>
              </>
            )}
            {item.status === 'APPROVED' && (
              <Button variant="destructive" onClick={() => decide('revoke')}>
                إزالة الشارة
              </Button>
            )}
          </div>
        </section>
      ) : (
        <Skeleton className="h-56 rounded-2xl" />
      )}
    </div>
  );
}
