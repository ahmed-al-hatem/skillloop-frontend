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
    <div className="flex flex-col items-center gap-1.5 rounded-[20px] bg-placeholder px-3 pt-4 pb-3">
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="flex items-center gap-1 sm:gap-1.5"
      >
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
            className="flex size-11 items-center justify-center rounded-xl transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none sm:size-12"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              strokeWidth={1.4}
              strokeLinejoin="round"
              className={cn(
                'size-9 sm:size-10',
                n <= value ? 'fill-brand-lime stroke-foreground' : 'fill-surface stroke-primary/40',
              )}
            >
              <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" />
            </svg>
          </button>
        ))}
      </div>
      <span
        className={cn(
          'min-h-5 text-sm font-bold',
          value ? 'text-primary' : 'text-muted-foreground',
        )}
      >
        {WORDS[value] || 'اختر عدد النجوم'}
      </span>
    </div>
  );
}
