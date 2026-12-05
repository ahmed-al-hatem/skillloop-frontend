import { groupNotificationsByDay } from '../lib/notificationDates';
import type { Notification } from '../schemas/notification.schema';
import { NotificationItem } from './NotificationItem';

export type NotificationGroupsProps = {
  /** Newest first, as the API sends them. */
  items: Notification[];
  onOpen: (notification: Notification) => void;
  now: Date;
};

/** Rows in cards under «اليوم», «أمس» and «أقدم» pills (the member's local days). */
export function NotificationGroups({ items, onOpen, now }: NotificationGroupsProps) {
  return (
    <div className="flex flex-col gap-6">
      {groupNotificationsByDay(items, now).map((group) => (
        <section
          key={group.day}
          aria-labelledby={`notifications-${group.day}`}
          className="flex flex-col gap-2.5"
        >
          <h2
            id={`notifications-${group.day}`}
            className="self-start rounded-full bg-accent px-3.5 py-1 text-[13px] font-extrabold text-foreground light:text-primary"
          >
            {group.label}
          </h2>
          <ul className="divide-y divide-border-subtle overflow-hidden rounded-[20px] border border-border bg-card shadow-service">
            {group.items.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onOpen={onOpen}
                now={now}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
