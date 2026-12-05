// Public API of the notifications feature. Other code imports ONLY from '@/features/notifications'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export {
  NOTIFICATIONS_PAGE_SIZE,
  notificationsKeys,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationsCount,
} from './api/notifications.queries';
export { notificationsRoutes } from './routes';
export {
  NOTIFICATION_TYPES,
  NotificationSchema,
  NotificationTypeSchema,
  type Notification,
  type NotificationStatus,
  type NotificationType,
} from './schemas/notification.schema';
