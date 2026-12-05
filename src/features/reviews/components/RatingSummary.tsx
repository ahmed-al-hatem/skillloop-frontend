import { cn } from '@/shared/lib/cn';

const STAR = 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z';
const STARS = [1, 2, 3, 4, 5];

export type RatingSummaryProps = {
  /** Backend-computed average (`Me.ratingAvg`). Display only. */
  ratingAvg: number;
  /** Backend-computed count (`Me.ratingCount`). */
  ratingCount: number;
};

/** «تقييمك العام» (design `ProfileTabsV3`): the big average, five stars and the count, on a card. */
export function RatingSummary({ ratingAvg, ratingCount }: RatingSummaryProps) {
  const avg = ratingAvg.toFixed(1);
  const filled = Math.round(ratingAvg);

  return (
    <div className="flex items-center gap-4.5 rounded-[20px] border border-border-subtle bg-surface-raised px-5.5 py-4 shadow-service">
      <b dir="ltr" className="font-latin text-[44px] leading-none font-extrabold">
        {avg}
      </b>
      <div className="flex flex-col gap-1.5">
        <span role="img" aria-label={`${avg} من 5`} dir="ltr" className="inline-flex gap-0.75">
          {STARS.map((n) => (
            <svg
              key={n}
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={cn(
                'size-5 stroke-rating stroke-[1.4]',
                n <= filled ? 'fill-rating' : 'fill-rating/30',
              )}
              strokeLinejoin="round"
            >
              <path d={STAR} />
            </svg>
          ))}
        </span>
        <span className="text-[13px] text-muted-foreground">
          تقييمك العام · من{' '}
          <bdi dir="ltr" className="font-latin font-bold text-foreground">
            {ratingCount}
          </bdi>{' '}
          تقييماً
        </span>
      </div>
    </div>
  );
}
