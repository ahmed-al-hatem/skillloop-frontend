import { cn } from '@/shared/lib/cn';

export type WalletIconProps = {
  /** A 24×24 stroke path from the design (`WALLET_ICONS`). */
  d: string;
  className?: string;
};

/** Decorative line icon used across the wallet tab. */
export function WalletIcon({ d, className }: WalletIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('size-4 shrink-0', className)}
    >
      <path d={d} />
    </svg>
  );
}
