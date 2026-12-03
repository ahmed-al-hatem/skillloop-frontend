import { cn } from '@/shared/lib/cn';
import { formatDate } from '@/shared/lib/format';
import type { Dispute } from '../schemas/review-dispute.schema';
import { BookingIcon } from './BookingIcon';

export type DisputeProgressProps = { dispute: Dispute };

/** Three steps: opened → provider's reply → platform decision. */
export function DisputeProgress({ dispute }: DisputeProgressProps) {
  const steps = [
    { label: 'فُتح النزاع', at: dispute.createdAt },
    { label: 'رد مقدّم الخدمة', at: dispute.providerRespondedAt },
    { label: 'قرار فريق المنصة', at: dispute.resolvedAt },
  ];
  // The first step that hasn't happened is the current one. A dispute can be decided without a reply.
  const current = dispute.status === 'RESOLVED' ? steps.length : steps.findIndex((s) => !s.at);

  return (
    <ol aria-label="مراحل النزاع" className="grid grid-cols-3 gap-2">
      {steps.map((step, i) => {
        const done = Boolean(step.at) || i < current;
        const active = i === current;
        return (
          <li
            key={step.label}
            aria-current={active ? 'step' : undefined}
            className="flex flex-col gap-1.5"
          >
            <span
              className={cn(
                'h-1.5 rounded-full',
                done ? 'bg-primary' : active ? 'bg-primary/40' : 'bg-muted',
              )}
            />
            <span className="flex items-center gap-1 text-xs font-semibold sm:text-sm">
              {done && (
                <BookingIcon name="check" className="size-3.5 text-primary" strokeWidth={2.4} />
              )}
              {step.label}
            </span>
            <span className="text-xs text-muted-foreground">
              {step.at ? formatDate(step.at) : active ? 'الآن' : '—'}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
