import { useId } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { cn } from '@/shared/lib/cn';
import { BOOKING_NOTE_MAX, BOOKING_NOTE_MIN } from '../schemas/booking.schema';
import { BookingIcon } from './BookingIcon';

export type BookingNoteFieldProps = {
  registration: UseFormRegisterReturn<'note'>;
  length: number;
  error?: string;
  readOnly?: boolean;
};

/** The only input of a booking: what the member needs and when they are free (10–500). */
export function BookingNoteField({ registration, length, error, readOnly }: BookingNoteFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const countId = `${id}-count`;
  const errorId = `${id}-error`;

  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
          <BookingIcon name="pencil" className="size-[18px]" />
        </span>
        <div className="flex flex-col">
          <label htmlFor={id} className="text-base font-bold">
            ملاحظة لمقدّم الخدمة{' '}
            <span className="text-danger" aria-hidden="true">
              *
            </span>
          </label>
          <span id={hintId} className="text-[13px] leading-relaxed text-muted-foreground">
            اكتب ما تحتاجه بالضبط ومتى تكون متاحاً. تتفقان على الموعد عبر واتساب بعد القبول.
          </span>
        </div>
      </div>

      <div
        className={cn(
          'rounded-[18px] border-[1.5px] border-transparent bg-muted px-4 py-3',
          'transition-[border-color,box-shadow] duration-micro',
          'focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12',
          error && 'border-danger focus-within:border-danger focus-within:ring-danger/12',
        )}
      >
        <textarea
          id={id}
          rows={3}
          required
          readOnly={readOnly}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${hintId} ${countId}${error ? ` ${errorId}` : ''}`}
          placeholder="مثال: أحتاج تدريباً على الجزء الثاني من المحادثة، ومتاح مساء الأحد."
          className="w-full resize-none bg-transparent text-[15px] leading-[1.9] text-foreground outline-none bidi-plaintext placeholder:text-muted-foreground read-only:text-muted-foreground"
          {...registration}
        />
      </div>
      <CharCounter
        id={countId}
        length={length}
        min={BOOKING_NOTE_MIN}
        max={BOOKING_NOTE_MAX}
        hint={`من ${BOOKING_NOTE_MIN} إلى ${BOOKING_NOTE_MAX} حرف`}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
