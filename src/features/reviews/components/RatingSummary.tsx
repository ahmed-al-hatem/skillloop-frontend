import { cn } from '@/shared/lib/cn';

const STAR = 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z';
const STARS = [1, 2, 3, 4, 5];

export type RatingSummaryProps = {
  /** Backend-computed average (`Me.ratingAvg`). Display only. */
  ratingAvg: number;
  /** Backend-computed count (`Me.ratingCount`). */
  ratingCount: number;
};

/** «تقييمك العام»: the big average, five stars and the count, with what the rating covers. */
export function RatingSummary({ ratingAvg, ratingCount }: RatingSummaryProps) {
  const avg = ratingAvg.toFixed(1);
  const filled = Math.round(ratingAvg);

  return (
    <div className="flex flex-wrap items-center gap-4.5 rounded-[14px] bg-muted/60 px-4.5 py-4">
      <b dir="ltr" className="font-latin text-[40px] leading-none font-extrabold">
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
                'size-5 stroke-rating stroke-[1.6]',
                n <= filled ? 'fill-rating' : 'fill-rating/40',
              )}
              strokeLinejoin="round"
            >
              <path d={STAR} />
            </svg>
          ))}
        </span>
        <span className="text-[13px] text-muted-foreground">
          تقييمك العام · من <bdi className="font-latin">{ratingCount}</bdi> تقييماً
        </span>
      </div>
      <p className="flex-[1_1_220px] text-[12.5px] leading-[1.7] text-muted-foreground">
        يشمل كل ما تلقيته من تقييمات، كمقدّم خدمة وكمستفيد.
      </p>
    </div>
  );
}
