import type { ReactNode } from 'react';

export type BookingDetailSectionProps = { title: string; children: ReactNode };

/** A titled white block in the booking drawer, on the drawer's light grey background. */
export function BookingDetailSection({ title, children }: BookingDetailSectionProps) {
  return (
    <section className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3.5">
      <h3 className="text-sm font-bold">{title}</h3>
      {children}
    </section>
  );
}
