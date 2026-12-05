import { ROUTES } from '@/shared/constants/routes';
import type { Notification } from '../schemas/notification.schema';

/**
 * The page a notification opens, from its `target` (plan §3.4), so no page is hard-coded per type.
 * `null` when there is nowhere to go (no target, an unknown kind, or a kind that needs an id
 * without one): the row is still marked as read, and the member stays on the list.
 */
export function notificationHref({ type, target }: Pick<Notification, 'type' | 'target'>) {
  if (!target) return null;
  const { kind, id } = target;
  switch (kind) {
    case 'BOOKING':
      return id ? ROUTES.booking(id) : ROUTES.profileTab('bookings');
    case 'DISPUTE':
      if (!id) return null;
      // The new-dispute alert of the admins opens the dispute in the dashboard.
      return type === 'DISPUTE_QUEUED' ? ROUTES.admin.dispute(id) : ROUTES.dispute(id);
    case 'PAYMENT':
      return id ? ROUTES.paymentResult(id) : ROUTES.profileTab('wallet');
    case 'WALLET':
      return ROUTES.profileTab('wallet');
    case 'SERVICES':
      return ROUTES.myServices;
    case 'VERIFICATION':
    case 'PROFILE':
      return ROUTES.profile;
    default:
      return null;
  }
}
