import { Link, useLocation } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { withNext } from '@/shared/lib/next';
import type { BookingErrorAction } from '../lib/createBookingError';

export type BookingAlertActionProps = {
  action: BookingErrorAction;
  onRetry: () => void;
  onClose: () => void;
};

const linkClass =
  'underline underline-offset-4 hover:no-underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/** The button inside an error banner: an in-dialog action or a link to the page that fixes it. */
export function BookingAlertAction({ action, onRetry, onClose }: BookingAlertActionProps) {
  const location = useLocation();
  const here = location.pathname + location.search;

  switch (action) {
    case 'retry':
      return (
        <button type="button" onClick={onRetry} className={linkClass}>
          إعادة المحاولة
        </button>
      );
    case 'login':
      // Back here afterwards, with the booking step open and the note kept (draft).
      return (
        <Link to={withNext(ROUTES.login, here)} className={linkClass}>
          تسجيل الدخول
        </Link>
      );
    case 'myBookings':
      return (
        <Link to={ROUTES.profileTab('bookings')} className={linkClass}>
          عرض حجوزاتي
        </Link>
      );
    case 'help':
      return (
        <Link to={ROUTES.help} className={linkClass}>
          مركز المساعدة
        </Link>
      );
    case 'browse':
      return (
        <button type="button" onClick={onClose} className={linkClass}>
          تصفّح خدمات أخرى
        </button>
      );
    case 'close':
      return (
        <button type="button" onClick={onClose} className={linkClass}>
          إغلاق
        </button>
      );
  }
}
