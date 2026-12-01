import { LoginRequiredDialog, useCurrentUser, useRequireAuth } from '@/features/auth';
import { Button } from '@/shared/components/ui/Button';
import { priceUnitLabel } from '../lib/serviceLabels';
import type { Service } from '../schemas/service.schema';
import { FactIcon } from './FactIcon';
import { PointsPrice } from './PointsPrice';

export type ServiceBookingBarProps = {
  service: Service;
  /** Opens the booking step. Only called for a signed-in member. */
  onBook: () => void;
};

/**
 * Sticky footer of the details dialog: price + «احجز الخدمة».
 * Guests get the login dialog; a member's own service can't be booked (CANNOT_BOOK_OWN_SERVICE).
 */
export function ServiceBookingBar({ service, onBook }: ServiceBookingBarProps) {
  const { requireAuth, loginDialog } = useRequireAuth();
  const { data: me } = useCurrentUser();
  const bookable = service.status === 'ACTIVE';
  const isOwn = me?.id === service.provider.id;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-surface px-5 py-4 sm:px-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <PointsPrice value={service.pricePoints} className="text-2xl" iconClassName="size-6" />
          <span className="text-sm text-muted-foreground">{priceUnitLabel(service)}</span>
        </div>
        {!bookable ? (
          <p className="text-xs font-semibold text-warning">
            هذه الخدمة متوقفة حالياً ولا يمكن حجزها.
          </p>
        ) : isOwn ? (
          <p className="text-xs font-semibold text-info">هذه خدمتك، ويحجزها الأعضاء الآخرون.</p>
        ) : (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <FactIcon name="shield" className="size-4 shrink-0 text-success" />
            تُحجز نقاطك ولا تصل إلى المقدّم إلا بعد إتمام الخدمة.
          </p>
        )}
      </div>
      {bookable && !isOwn && (
        <Button
          size="lg"
          onClick={requireAuth(onBook)}
          className="h-12 grow rounded-[14px] px-8 text-base font-bold shadow-service sm:grow-0"
        >
          احجز الخدمة
        </Button>
      )}
      <LoginRequiredDialog {...loginDialog} />
    </div>
  );
}
