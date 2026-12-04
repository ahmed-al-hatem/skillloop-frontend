import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { cn } from '@/shared/lib/cn';
import {
  BOOKING_STATUS,
  SERVICE_TYPE_LABEL,
  bookingWhen,
  hoursLeft,
  hoursText,
} from '../lib/bookingLabels';
import type { BookingListItem } from '../schemas/booking.schema';
import { BookingIcon } from './BookingIcon';

export type BookingCardProps = {
  booking: BookingListItem;
  onOpen: (id: string) => void;
  /** Quick answer on a provider's PENDING request. Buttons show only when both are given. */
  onAccept?: (booking: BookingListItem) => void;
  onDecline?: (booking: BookingListItem) => void;
};

/** One booking row: other side, title, key date, price and status. Opens the details. */
export function BookingCard({ booking, onOpen, onAccept, onDecline }: BookingCardProps) {
  const provider = booking.myRole === 'PROVIDER';
  const pending = booking.status === 'PENDING';
  const highlight = provider && pending;
  const status = BOOKING_STATUS[booking.status];
  const when = bookingWhen(booking);
  const hours = pending && booking.expiresAt ? hoursLeft(booking.expiresAt) : null;

  return (
    <li
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border-[1.5px] bg-surface',
        highlight ? 'border-primary/60' : 'border-border',
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(booking.id)}
        aria-haspopup="dialog"
        className={cn(
          'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-4 py-3.5 text-start',
          'md:grid-cols-[44px_minmax(0,1.7fr)_minmax(0,1fr)_96px_160px] md:gap-4',
          'hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
        )}
      >
        <Avatar name={booking.otherParty.fullName} src={booking.otherParty.photoUrl} decorative />
        <span className="col-span-2 flex min-w-0 flex-col gap-1 md:col-span-1">
          <b className="font-bold md:truncate">{booking.serviceTitle}</b>
          <span className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <span>{SERVICE_TYPE_LABEL[booking.serviceType]}</span>
            <span aria-hidden="true">·</span>
            <span>
              {provider ? 'العميل' : 'مقدّم الخدمة'}:{' '}
              <b className="font-semibold text-foreground">{booking.otherParty.fullName}</b>
            </span>
          </span>
        </span>
        <span className="col-span-3 flex items-baseline gap-1.5 md:col-span-1 md:flex-col md:gap-0.5">
          <span className="text-xs text-muted-foreground">{when.label}</span>
          <span className="text-sm font-semibold">{when.value}</span>
        </span>
        <PointsAmount value={booking.pricePoints} className="col-span-2 font-bold md:col-span-1" />
        <span className="flex items-center justify-end">
          <StatusBadge variant={status.variant}>{status.label}</StatusBadge>
        </span>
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
      {hours !== null && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-dashed border-primary/40 bg-accent px-4 py-2.5">
          <span
            className={cn(
              'text-sm text-accent-foreground',
              hours <= 6 ? 'font-extrabold' : 'font-semibold',
            )}
          >
            {provider
              ? `يُلغى تلقائياً إن لم ترد خلال ${hoursText(hours, { afterPreposition: true })}`
              : `ينتظر رد مقدّم الخدمة · المتبقي ${hoursText(hours)}`}
          </span>
          {provider && onAccept && onDecline && (
            <span className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => onDecline(booking)}>
                ارفض
              </Button>
              <Button size="sm" onClick={() => onAccept(booking)}>
                اقبل
              </Button>
            </span>
          )}
        </div>
      )}
    </li>
  );
}
