import { cn } from '@/shared/lib/cn';

const WORDS = ['', 'سيئ', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز'];

export type StarRatingInputProps = {
  value: number;
  onChange: (value: number) => void;
  labelId: string;
};

/** 1–5 star picker as a radio group (arrow keys move, like native radios). */
export function StarRatingInput({ value, onChange, labelId }: StarRatingInputProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelId} className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} من 5`}
          tabIndex={value === n || (value === 0 && n === 1) ? 0 : -1}
          onClick={() => onChange(n)}
          onKeyDown={(e) => {
            const step = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: 1, ArrowDown: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            onChange(Math.min(5, Math.max(1, (value || 1) + step)));
          }}
          className="flex size-10 items-center justify-center rounded-md"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            strokeWidth={1.6}
            strokeLinejoin="round"
            className={cn(
              'size-7.5',
              n <= value ? 'fill-rating stroke-rating' : 'fill-none stroke-muted-foreground',
            )}
          >
            <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" />
          </svg>
        </button>
      ))}
      <span className="ms-1.5 text-sm font-semibold text-rating">{WORDS[value]}</span>
    </div>
  );
}
