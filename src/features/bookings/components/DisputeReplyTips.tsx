import { Card } from '@/shared/components/ui/Card';
import { BookingIcon } from './BookingIcon';

const TIPS = [
  'اذكر التواريخ وما سلّمته أو قدّمته بالضبط.',
  'أرفق لقطات من المحادثة تُظهر الاتفاق والتسليم.',
  'التزم بالوقائع، فالعميل يرى ردك أيضاً.',
];

/** Short advice for the provider before writing the one reply. */
export function DisputeReplyTips() {
  return (
    <Card className="flex flex-col gap-3 p-4">
      <h2 className="font-bold">نصائح لرد أقوى</h2>
      <ul className="flex flex-col gap-2.5">
        {TIPS.map((tip) => (
          <li key={tip} className="flex items-start gap-2 text-sm/6">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-muted text-success">
              <BookingIcon name="check" className="size-3" strokeWidth={2.6} />
            </span>
            {tip}
          </li>
        ))}
      </ul>
    </Card>
  );
}
