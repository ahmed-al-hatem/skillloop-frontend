import { cn } from '@/shared/lib/cn';
import type { BookingCalloutContent } from '../lib/bookingCallout';
import { DuoIcon } from './DuoIcon';

export type BookingCalloutProps = { callout: BookingCalloutContent };

/** «What happens next» at the top of the booking drawer, with the reply-window bar when pending. */
export function BookingCallout({ callout }: BookingCalloutProps) {
  const lime = callout.tone === 'lime';
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 rounded-[20px] p-4',
        lime ? 'bg-brand-lime/25 light:bg-brand-lime/20' : 'bg-accent',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-11 shrink-0 place-items-center rounded-2xl bg-surface',
          lime ? 'text-foreground' : 'text-primary',
        )}
      >
        <DuoIcon icon={callout.icon} className="size-6" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <strong className="text-[15px] font-extrabold">{callout.title}</strong>
        <span className="text-[13px] leading-[1.7] text-soft-foreground">{callout.text}</span>
        {callout.remaining !== undefined && (
          <progress
            aria-hidden="true"
            value={callout.remaining}
            max={1}
            className="mt-1.5 h-1.5 w-full appearance-none overflow-hidden rounded-full bg-surface [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-surface [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
          />
        )}
      </div>
    </div>
  );
}
