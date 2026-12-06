import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { formatPrice } from '@/features/wallet';
import { ErrorState } from '@/shared/components/ErrorState';
import { Drawer } from '@/shared/components/ui/Drawer';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { ROUTES } from '@/shared/constants/routes';
import { formatDateTime, formatNumber } from '@/shared/lib/format';
import { useAdminPayment } from '../api/payments.queries';
import { paymentLabels } from '../payment.schema';

export function PaymentDetailDrawer() {
  const { id = '' } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const query = useAdminPayment(id);
  const payment = query.data;

  return (
    <Drawer
      open
      title="تفاصيل الدفعة"
      placement="side"
      onOpenChange={(open) => {
        if (!open) void navigate({ pathname: ROUTES.admin.payments, search }, { replace: true });
      }}
      description={payment && <StatusBadge>{paymentLabels[payment.status]}</StatusBadge>}
    >
      {query.isError || query.fetchStatus === 'paused' ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : payment ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 rounded-xl border bg-surface p-4 text-sm">
          <dt className="text-muted-foreground">العضو</dt>
          <dd>
            <Link
              className="text-primary hover:underline"
              to={ROUTES.admin.member(payment.user.id)}
            >
              {payment.user.fullName}
            </Link>
          </dd>
          <dt className="text-muted-foreground">الباقة</dt>
          <dd>{payment.package.nameAr}</dd>
          <dt className="text-muted-foreground">النقاط</dt>
          <dd>{formatNumber(payment.points)}</dd>
          <dt className="text-muted-foreground">المبلغ</dt>
          <dd>
            <bdi>
              {formatPrice(payment.priceCents, payment.currency)} {payment.currency}
            </bdi>
          </dd>
          <dt className="text-muted-foreground">البوابة</dt>
          <dd>
            <bdi>{payment.gateway}</bdi>
          </dd>
          <dt className="text-muted-foreground">مرجع البوابة</dt>
          <dd className="break-all">
            <bdi>{payment.gatewayReference ?? '—'}</bdi>
          </dd>
          <dt className="text-muted-foreground">تاريخ الإنشاء</dt>
          <dd>{formatDateTime(payment.createdAt)}</dd>
          {payment.paidAt && (
            <>
              <dt className="text-muted-foreground">تاريخ الدفع</dt>
              <dd>{formatDateTime(payment.paidAt)}</dd>
            </>
          )}
          {payment.failureReason && (
            <>
              <dt className="text-muted-foreground">سبب الفشل</dt>
              <dd>{payment.failureReason}</dd>
            </>
          )}
        </dl>
      ) : (
        <Skeleton className="h-48 rounded-xl" />
      )}
    </Drawer>
  );
}
