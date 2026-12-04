import { cn } from '@/shared/lib/cn';

const DAYS = 5;
const DEFAULT_TIME = '18:00';
const LOCALE = 'ar-u-nu-latn';
const weekday = new Intl.DateTimeFormat(LOCALE, { weekday: 'long' });
const month = new Intl.DateTimeFormat(LOCALE, { month: 'short' });

/** Local `YYYY-MM-DD` (the date part of a `datetime-local` value). */
function localDate(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export type ScheduleDayStripProps = {
  /** The `datetime-local` value of the field (`YYYY-MM-DDTHH:mm`), or ''. */
  value: string;
  onPick: (value: string) => void;
  /** Id of the field the strip fills in. */
  controls: string;
};

/**
 * Shortcut for the next days (design «حدّد موعد الجلسة»): a tap sets the date part of the
 * field and keeps its time (18:00 when empty). The field itself still takes any date.
 */
export function ScheduleDayStrip({ value, onPick, controls }: ScheduleDayStripProps) {
  const today = new Date();
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    return { date: localDate(d), d };
  });
  const time = value.slice(11, 16) || DEFAULT_TIME;

  return (
    <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="الأيام القريبة">
      {days.map(({ date, d }) => {
        const on = value.startsWith(date);
        return (
          <button
            key={date}
            type="button"
            aria-pressed={on}
            aria-controls={controls}
            onClick={() => onPick(`${date}T${time}`)}
            className={cn(
              'flex min-w-0 flex-col items-center gap-0.5 rounded-[14px] border py-2 text-[11px] transition-colors',
              'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              on
                ? 'border-primary bg-primary text-primary-foreground/85'
                : 'border-border bg-surface text-muted-foreground hover:border-primary/50 hover:bg-accent',
            )}
          >
            <span className="max-w-full truncate px-1">{weekday.format(d)}</span>
            <b
              className={cn(
                'font-latin text-[17px] leading-tight',
                on ? 'text-primary-foreground' : 'text-foreground',
              )}
            >
              {d.getDate()}
            </b>
            <span>{month.format(d)}</span>
          </button>
        );
      })}
    </div>
  );
}
