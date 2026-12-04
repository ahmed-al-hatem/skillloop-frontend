import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import { disputeStage } from '../lib/disputeStage';
import type { BookingDetails } from '../schemas/booking.schema';
import type { Dispute } from '../schemas/review-dispute.schema';
import { BookingIcon } from './BookingIcon';

export type DisputeNextStepProps = {
  dispute: Dispute;
  booking: BookingDetails;
  /** Given only when I can reply now: shows the «اكتب ردك» button. */
  onRespond?: () => void;
};

/** What happens next while the dispute is open. Nothing once it is resolved (the decision says it). */
export function DisputeNextStep({ dispute, booking, onRespond }: DisputeNextStepProps) {
  const stage = disputeStage(dispute);
  if (stage === 'RESOLVED') return null;
  const other = booking.otherParty.fullName;

  const copy = onRespond
    ? {
        icon: 'reply' as const,
        title: 'ردّك يساعد فريق المنصة على قرار عادل',
        body: 'اشرح ما حدث من جهتك وأرفق لقطات من المحادثة أو العمل المسلَّم. يمكنك الرد مرة واحدة فقط.',
      }
    : stage === 'AWAITING_REPLY' && booking.myRole === 'RECEIVER'
      ? {
          icon: 'clock' as const,
          title: `بانتظار رد ${other}`,
          body: 'يرد مقدّم الخدمة مرة واحدة، ثم يراجع فريق المنصة أدلة الطرفين ويصدر قراره. النقاط محجوزة حتى ذلك.',
        }
      : {
          icon: 'shield' as const,
          title: 'يراجع فريق المنصة النزاع',
          body: 'يراجع الفريق أقوال الطرفين والمرفقات، ويصلكما القرار بالبريد وعلى هذه الصفحة. النقاط محجوزة حتى ذلك.',
        };

  return (
    <section
      aria-label="الخطوة التالية"
      className={cn(
        'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:gap-4',
        onRespond ? 'border-primary/30 bg-accent' : 'border-border bg-card',
      )}
    >
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-xl',
          onRespond ? 'bg-primary text-primary-foreground' : 'bg-accent text-primary',
        )}
      >
        <BookingIcon name={copy.icon} />
      </span>
      <div className="flex flex-1 flex-col gap-0.5">
        <b className="text-sm sm:text-base">{copy.title}</b>
        <p className="text-sm/6 text-muted-foreground">{copy.body}</p>
      </div>
      {onRespond && (
        <Button onClick={onRespond} className="shrink-0 max-sm:w-full">
          <BookingIcon name="pencil" className="size-4" />
          اكتب ردك
        </Button>
      )}
    </section>
  );
}
