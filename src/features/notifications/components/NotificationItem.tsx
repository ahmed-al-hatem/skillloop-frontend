import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { formatFullDateTime } from '@/shared/lib/format';
import { notificationTime } from '../lib/notificationDates';
import { notificationHref } from '../lib/notificationTarget';
import { NOTIFICATION_TONES, notificationLook } from '../lib/notificationTypes';
import type { Notification } from '../schemas/notification.schema';
import { NotificationIcon } from './NotificationIcon';

export type NotificationItemProps = {
  notification: Notification;
  /** Called on click, before the link (if any) is followed. */
  onOpen: (notification: Notification) => void;
  now: Date;
};

const rowClass = cn(
  'group relative flex w-full items-start gap-3.5 px-4 py-3.5 text-start sm:px-5 sm:py-4',
  'transition-colors duration-micro',
  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset',
);

/**
 * One notification: type icon, the API's title and text, its time, and a dot while unread.
 * The whole row is the link to its page (or a button when it has none); a click marks it read.
 */
export function NotificationItem({ notification, onOpen, now }: NotificationItemProps) {
  const { title, body, createdAt, readAt } = notification;
  const unread = readAt === null;
  const look = notificationLook(notification.type);
  const href = notificationHref(notification);
  const time = notificationTime(createdAt, now);

  const timeEl = (className: string) => (
    <time
      dateTime={createdAt}
      title={formatFullDateTime(createdAt)}
      className={cn('text-xs text-muted-foreground sm:text-[13px]', className)}
    >
      {time}
    </time>
  );

  const content = (
    <>
      <span
        className={cn(
          'flex size-11 flex-none items-center justify-center rounded-2xl transition-transform duration-micro group-hover:scale-105 motion-reduce:transition-none',
          NOTIFICATION_TONES[look.tone],
        )}
      >
        <NotificationIcon icon={look.icon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-3">
          <span
            className={cn(
              'text-[15px] leading-relaxed sm:text-base',
              unread ? 'font-bold text-foreground' : 'font-medium text-soft-foreground',
            )}
          >
            {unread && <span className="sr-only">غير مقروء: </span>}
            {title}
          </span>
          {timeEl('hidden flex-none sm:block')}
        </span>
        <span className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{body}</span>
        {timeEl('mt-0.5 sm:hidden')}
      </span>
      <span aria-hidden="true" className="flex w-2.5 flex-none justify-center pt-2">
        {unread && <span className="size-2.5 rounded-full bg-primary ring-4 ring-primary/15" />}
      </span>
    </>
  );

  const stateClass = unread ? 'bg-accent/45 hover:bg-accent' : 'hover:bg-accent/40';
  const open = () => onOpen(notification);

  return (
    <li>
      {href ? (
        <Link to={href} onClick={open} className={cn(rowClass, stateClass)}>
          {content}
        </Link>
      ) : (
        <button type="button" onClick={open} className={cn(rowClass, stateClass)}>
          {content}
        </button>
      )}
    </li>
  );
}
