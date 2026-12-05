import { Button } from '@/shared/components/ui/Button';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { cn } from '@/shared/lib/cn';
import { SERVICE_TYPE_LABEL, bookingWhen, hoursLeft, hoursText } from '../lib/bookingLabels';
import type { BookingListItem } from '../schemas/booking.schema';
import { BookingCategoryTile } from './BookingCategoryTile';
import { BookingIcon } from './BookingIcon';
import { BookingProgress } from './BookingProgress';
import { BookingStatusChip } from './BookingStatusChip';

export type BookingCardProps = {
  booking: BookingListItem;
  onOpen: (id: string) => void;
  /** Quick answer on a provider's PENDING request. Buttons show only when both are given. */
  onAccept?: (booking: BookingListItem) => void;
  onDecline?: (booking: BookingListItem) => void;
  /** Bigger card with the progress line, for bookings that wait on someone («تحتاج لمستك»). */
  featured?: boolean;
};

const focusRing =
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring';

/** One booking: category, title, other side, key date, price and status. Opens the details. */
export function BookingCard({
  booking,
  onOpen,
  onAccept,
  onDecline,
  featured = false,
}: BookingCardProps) {
  const provider = booking.myRole === 'PROVIDER';
  const pending = booking.status === 'PENDING';
  const highlight = provider && pending;
  const when = bookingWhen(booking);
  const hours = pending && booking.expiresAt ? hoursLeft(booking.expiresAt) : null;
  const awaitingMyConfirm = booking.status === 'DELIVERED' && !provider;
  const name = booking.otherParty.fullName;

  // Featured cards («تحتاج لمستك») show only the other side's name, to keep them light.
  const who = featured ? (
    <b className="text-sm font-semibold text-soft-foreground">{name}</b>
  ) : (
    <span className="text-sm text-muted-foreground">
      {SERVICE_TYPE_LABEL[booking.serviceType]} · {provider ? 'العميل' : 'مقدّم الخدمة'}:{' '}
      <b className="font-semibold text-foreground">{name}</b>
    </span>
  );

  const pendingText =
    hours === null
      ? null
      : provider
        ? `يُلغى تلقائياً إن لم ترد خلال ${hoursText(hours, { afterPreposition: true })}`
        : `ينتظر رد ${name} · المتبقي ${hoursText(hours)}`;

  return (
    <li
      className={cn(
        'flex flex-col overflow-hidden border bg-surface transition-[box-shadow,transform] duration-micro hover:-translate-y-0.5 hover:shadow-service-hover',
        featured ? 'rounded-3xl shadow-service' : 'rounded-[22px]',
        highlight ? 'border-primary/50' : 'border-primary/12',
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(booking.id)}
        aria-haspopup="dialog"
        className={cn(
          // `flex-1`: cards in a row share one height, so the progress line and footer line up.
          'flex flex-1 flex-col text-start',
          featured ? 'gap-4.5 p-4 sm:p-5.5' : 'gap-3.5 p-4 sm:px-5',
          focusRing,
        )}
      >
        <span className="flex items-start gap-3.5 sm:gap-4">
          <BookingCategoryTile serviceId={booking.serviceId} size={featured ? 'lg' : 'md'} />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            {featured && <BookingStatusChip status={booking.status} className="self-start" />}
            <b
              title={booking.serviceTitle}
              className={cn('line-clamp-2 font-bold', featured ? 'text-lg' : 'text-base')}
            >
              {booking.serviceTitle}
            </b>
            {who}
          </span>
          {featured ? (
            <PointsAmount
              value={booking.pricePoints}
              size="md"
              className="text-xl font-extrabold"
            />
          ) : (
            <BookingStatusChip status={booking.status} />
          )}
        </span>
        {featured ? (
          <BookingProgress status={booking.status} className="mt-auto" />
        ) : (
          <span className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t-[1.5px] border-dashed border-border pt-3">
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <BookingIcon name="calendar" className="size-4 text-primary" />
              {when.label}:<b className="font-semibold text-foreground">{when.value}</b>
            </span>
            <PointsAmount
              value={booking.pricePoints}
              className="rounded-full bg-brand-lime/20 px-3 py-1 text-[15px] font-extrabold"
            />
          </span>
        )}
      </button>

      {booking.status === 'DISPUTED' && (
        <div className="flex items-center gap-2.5 border-t border-border bg-warning-muted px-4 py-2.5 text-sm text-warning">
          <BookingIcon name="scale" className="size-4.5" />
          <span className="flex-1 font-semibold">
            {provider ? 'فتح العميل نزاعاً على هذا الحجز' : 'نزاعك قيد المراجعة لدى فريق المنصة'}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpen(booking.id)}
            className="text-warning hover:bg-background/60 hover:text-warning"
          >
            التفاصيل
          </Button>
        </div>
      )}

      {(pendingText || (featured && awaitingMyConfirm)) && (
        <div
          className={cn(
            'flex flex-wrap items-center gap-3 rounded-2xl px-3.5 py-3',
            featured ? 'mx-4 mb-4 sm:mx-5.5 sm:mb-5.5' : 'mx-3 mb-3',
            pendingText ? 'bg-accent' : 'bg-brand-lime/20',
          )}
        >
          <BookingIcon name="clock" className="size-5 text-primary" />
          <span
            className={cn(
              'min-w-0 flex-1 text-sm',
              hours !== null && hours <= 6 ? 'font-extrabold' : 'font-semibold',
            )}
          >
            {pendingText ?? `سلّم ${name} العمل. راجعه وأكّد الاستلام من التفاصيل.`}
          </span>
          {provider && pendingText && onAccept && onDecline ? (
            <span className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => onDecline(booking)}>
                ارفض
              </Button>
              <Button size="sm" onClick={() => onAccept(booking)}>
                اقبل
              </Button>
            </span>
          ) : (
            featured && (
              <Button
                size="sm"
                variant={awaitingMyConfirm ? 'primary' : 'outline'}
                onClick={() => onOpen(booking.id)}
              >
                {awaitingMyConfirm ? 'مراجعة وتأكيد' : 'التفاصيل'}
              </Button>
            )
          )}
        </div>
      )}
    </li>
  );
}
