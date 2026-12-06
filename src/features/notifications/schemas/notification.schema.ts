import { z } from 'zod';
import { PageMetaSchema, type PageParams } from '@/shared/api/types';

/*
 * In-app notifications, from the backend's notifications plan (contract 1.4.6, tag `Notifications`).
 * The backend renders `title` and `body` in the request's `Accept-Language`; the frontend never
 * builds texts from `type`. It only picks an icon from `type` and a page from `target`.
 */

/** The 19 types of the plan (§3.3). The suspension cancel reuses `BOOKING_CANCELLED`. */
export const NOTIFICATION_TYPES = [
  'BOOKING_REQUESTED',
  'BOOKING_ACCEPTED',
  'BOOKING_DECLINED',
  'BOOKING_CANCELLED',
  'BOOKING_DELIVERED',
  'BOOKING_CHANGES_REQUESTED',
  'BOOKING_COMPLETED',
  'BOOKING_EXPIRED',
  'SESSION_REMINDER',
  'DISPUTE_OPENED',
  'DISPUTE_QUEUED',
  'DISPUTE_RESOLVED',
  'POINTS_PURCHASED',
  'PAYMENT_FAILED',
  'FIRST_SERVICE_POINTS',
  'BADGE_APPROVED',
  'BADGE_REJECTED',
  'BADGE_REMOVED',
  'SUGGESTION_ACCEPTED',
] as const;
export const NotificationTypeSchema = z.enum(NOTIFICATION_TYPES);
export type NotificationType = z.infer<typeof NotificationTypeSchema>;

/** Where a click leads (plan §3.4). `DISPUTE` of `DISPUTE_QUEUED` is the admin's dispute page. */
export const NOTIFICATION_TARGET_KINDS = [
  'BOOKING',
  'PAYMENT',
  'WALLET',
  'VERIFICATION',
  'DISPUTE',
  'SERVICES',
  'PROFILE',
] as const;
export const NotificationTargetKindSchema = z.enum(NOTIFICATION_TARGET_KINDS);
export type NotificationTargetKind = z.infer<typeof NotificationTargetKindSchema>;

/**
 * `type` and `target.kind` are kept as plain strings: a type the backend adds later (with its own
 * migration) must not make the whole list fail to parse. Unknown values get a neutral bell icon
 * and no link (see `lib/notificationTypes.ts` and `lib/notificationTarget.ts`).
 */
export const NotificationTargetSchema = z.object({
  kind: z.string(),
  id: z.string().nullable(),
});
export type NotificationTarget = z.infer<typeof NotificationTargetSchema>;

export const NotificationSchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string(),
  body: z.string(),
  /** Ids and values only (no phone, email or free text). Display-only; never computed from. */
  data: z.record(z.string(), z.unknown()),
  target: NotificationTargetSchema.nullable(),
  readAt: z.iso.datetime({ offset: true }).nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});
export type Notification = z.infer<typeof NotificationSchema>;

/** `?status=` of `GET /notifications`. */
export const NotificationStatusSchema = z.enum(['all', 'unread']);
export type NotificationStatus = z.infer<typeof NotificationStatusSchema>;

/** Query parameters of `GET /notifications`. */
export type NotificationsParams = PageParams & {
  status?: NotificationStatus;
};

/** OpenAPI `NotificationList`. The unread count is independent of the page and filter. */
export const NotificationsPageSchema = z.object({
  data: z.array(NotificationSchema),
  meta: PageMetaSchema,
  unreadCount: z.number().int().min(0),
});
export type NotificationsPage = z.infer<typeof NotificationsPageSchema>;

/** `GET /notifications/unread-count`. */
export const UnreadCountSchema = z.object({ unreadCount: z.number().int().min(0) });

/** `POST /notifications/read-all`. */
export const ReadAllResponseSchema = z.object({ updated: z.number().int().min(0) });
export type ReadAllResponse = z.infer<typeof ReadAllResponseSchema>;
