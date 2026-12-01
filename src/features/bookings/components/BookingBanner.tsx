import type { ReactNode } from 'react';

export type BookingBannerProps = { children: ReactNode };

/** Highlighted status note at the top of the booking details. */
export function BookingBanner({ children }: BookingBannerProps) {
  return (
    <div
      role="status"
      className="rounded-lg bg-accent px-3 py-2.5 text-sm/7 text-accent-foreground"
    >
      {children}
    </div>
  );
}
