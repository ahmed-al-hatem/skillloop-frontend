import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type BookingDetailSectionProps = {
  title: string;
  children: ReactNode;
  /** Draws a big soft quote mark (notes). */
  quote?: boolean;
};

/** A titled white card in the booking drawer, on the drawer's soft background. */
export function BookingDetailSection({
  title,
  children,
  quote = false,
}: BookingDetailSectionProps) {
  return (
    <section
      className={cn(
        'relative flex flex-col gap-2.5 overflow-hidden rounded-[20px] bg-surface p-4',
        'shadow-[0_1px_2px_rgb(0_0_0/0.04)]',
      )}
    >
      {quote && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-3 -top-3 font-serif text-7xl leading-none text-primary/15"
        >
          ”
        </span>
      )}
      <h3 className="text-sm font-extrabold">{title}</h3>
      {children}
    </section>
  );
}
