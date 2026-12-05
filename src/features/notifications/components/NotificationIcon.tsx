import { cn } from '@/shared/lib/cn';
import type { NotificationIconShape } from '../lib/notificationTypes';

export type NotificationIconProps = {
  icon: NotificationIconShape;
  className?: string;
};

/** Decorative two-tone line icon (`aria-hidden`): a lime or tinted shape under a stroke. */
export function NotificationIcon({ icon, className }: NotificationIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('size-5.5 shrink-0', className)}
    >
      <path d={icon.accent} className={icon.lime ? 'fill-brand-lime' : 'fill-current opacity-20'} />
      <path
        d={icon.path}
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
