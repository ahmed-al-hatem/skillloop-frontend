import { cn } from '@/shared/lib/cn';
import { formatDate } from '@/shared/lib/format';
import type { BookingRole } from '@/features/reviews';
import { disputeStage } from '../lib/disputeStage';
import type { Dispute } from '../schemas/review-dispute.schema';
import { BookingIcon } from './BookingIcon';

export type DisputeProgressProps = { dispute: Dispute; myRole: BookingRole };

type StepState = 'done' | 'current' | 'upcoming' | 'skipped';

const dotClass: Record<StepState, string> = {
  done: 'bg-primary text-primary-foreground',
  current: 'bg-accent text-primary ring-2 ring-primary',
  upcoming: 'bg-muted text-muted-foreground',
  skipped: 'bg-muted text-muted-foreground',
};

/** Three steps with icons: opened → provider's reply → platform decision. */
export function DisputeProgress({ dispute, myRole }: DisputeProgressProps) {
  const stage = disputeStage(dispute);
  const provider = myRole === 'PROVIDER';
  const replied = dispute.providerRespondedAt !== null;

  const steps: { label: string; note: string; state: StepState }[] = [
    { label: 'فُتح النزاع', note: formatDate(dispute.createdAt), state: 'done' },
    {
      label: provider ? 'ردّك' : 'رد مقدّم الخدمة',
      note: dispute.providerRespondedAt
        ? formatDate(dispute.providerRespondedAt)
        : stage === 'RESOLVED'
          ? 'لم يُرسل'
          : provider
            ? 'مرة واحدة فقط'
            : 'بانتظار الرد',
      state: replied ? 'done' : stage === 'RESOLVED' ? 'skipped' : 'current',
    },
    {
      label: 'قرار فريق المنصة',
      note: dispute.resolvedAt
        ? formatDate(dispute.resolvedAt)
        : stage === 'UNDER_REVIEW'
          ? 'قيد المراجعة'
          : 'بعد الرد',
      state: stage === 'RESOLVED' ? 'done' : stage === 'UNDER_REVIEW' ? 'current' : 'upcoming',
    },
  ];

  return (
    <ol aria-label="مراحل النزاع" className="grid grid-cols-3">
      {steps.map((step, i) => (
        <li
          key={step.label}
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="relative flex flex-col items-center gap-2 px-1 text-center"
        >
          {i < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={cn(
                'absolute start-1/2 top-4 h-0.5 w-full',
                steps[i + 1].state === 'done' || steps[i + 1].state === 'current'
                  ? 'bg-primary'
                  : 'bg-border',
              )}
            />
          )}
          <span
            className={cn(
              'relative grid size-8 place-items-center rounded-full',
              dotClass[step.state],
            )}
          >
            {step.state === 'done' ? (
              <BookingIcon name="check" className="size-4" strokeWidth={2.4} />
            ) : step.state === 'skipped' ? (
              <BookingIcon name="minus" className="size-4" strokeWidth={2.4} />
            ) : (
              <span className="font-latin text-sm font-bold">{i + 1}</span>
            )}
          </span>
          <span className="flex flex-col gap-0.5">
            <span
              className={cn(
                'text-xs font-semibold sm:text-sm',
                step.state === 'upcoming' && 'text-muted-foreground',
              )}
            >
              {step.label}
            </span>
            <span className="text-xs text-muted-foreground">{step.note}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
