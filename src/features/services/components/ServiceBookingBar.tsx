import { Button } from '@/shared/components/ui/Button';
import { useToast } from '@/shared/hooks/useToast';
import { priceUnitLabel } from '../lib/serviceLabels';
import type { Service } from '../schemas/service.schema';
import { FactIcon } from './FactIcon';
import { PointsPrice } from './PointsPrice';

export type ServiceBookingBarProps = {
  service: Service;
};

/**
 * Sticky footer of the details dialog: price + "احجز الخدمة".
 * Booking (`POST /bookings`) is a later task: the button only says it's coming soon.
 */
export function ServiceBookingBar({ service }: ServiceBookingBarProps) {
  const toast = useToast();
  const bookable = service.status === 'ACTIVE';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-surface px-5 py-4 sm:px-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <PointsPrice value={service.pricePoints} className="text-2xl" iconClassName="size-6" />
          <span className="text-sm text-muted-foreground">{priceUnitLabel(service)}</span>
        </div>
        {bookable ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <FactIcon name="shield" className="size-4 shrink-0 text-success" />
            تُحجز نقاطك ولا تصل إلى المقدّم إلا بعد إتمام الخدمة.
          </p>
        ) : (
          <p className="text-xs font-semibold text-warning">
            هذه الخدمة متوقفة حالياً ولا يمكن حجزها.
          </p>
        )}
      </div>
      {bookable && (
        <Button
          size="lg"
          onClick={() =>
            toast.info('الحجز سيتوفر قريباً', {
              description: 'نعمل على إطلاق حجز الخدمات بالنقاط.',
            })
          }
          className="h-12 grow rounded-[14px] px-8 text-base font-bold shadow-service sm:grow-0"
        >
          احجز الخدمة
        </Button>
      )}
    </div>
  );
}
