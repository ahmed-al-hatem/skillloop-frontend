import { cn } from '@/shared/lib/cn';
import type { NotificationStatus } from '../schemas/notification.schema';

export type NotificationsFilterProps = {
  value: NotificationStatus;
  onChange: (value: NotificationStatus) => void;
  /** Shown on «غير المقروءة» while above 0. */
  unreadCount: number | undefined;
};

const OPTIONS: { value: NotificationStatus; label: string }[] = [
  { value: 'all', label: 'الكل' },
  { value: 'unread', label: 'غير المقروءة' },
];

/** «الكل» / «غير المقروءة» as a segmented pill (`?status=all|unread` of the API). */
export function NotificationsFilter({ value, onChange, unreadCount }: NotificationsFilterProps) {
  return (
    <div
      role="group"
      aria-label="تصفية الإشعارات"
      className="inline-flex gap-1 self-start rounded-full bg-muted p-1"
    >
      {OPTIONS.map((option) => {
        const on = option.value === value;
        const count = option.value === 'unread' && unreadCount ? unreadCount : null;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full px-4.5 text-[15px] transition-[background-color,color,box-shadow] duration-micro',
              'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              on
                ? 'bg-surface font-bold text-foreground shadow-service'
                : 'font-medium text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
            {count !== null && (
              <span
                dir="ltr"
                className="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-primary px-1.5 font-latin text-xs font-bold text-primary-foreground"
              >
                {count > 99 ? '99+' : count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
