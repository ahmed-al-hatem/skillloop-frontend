import { cn } from '@/shared/lib/cn';
import shamCashUrl from '../assets/sham-cash.webp';
import type { PaymentMethod } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

const BANK =
  'M3 9.5 12 4l9 5.5M4 9.5h16M6 12.5v5M10 12.5v5M14 12.5v5M18 12.5v5M3.5 20.5h17M5 17.5h14';

export type MethodIconProps = {
  method: PaymentMethod;
  size?: 'sm' | 'md';
  className?: string;
};

/** The tile of a way to pay: a bank glyph for cards, the Sham Cash logo (decorative; the name is next to it). */
export function MethodIcon({ method, size = 'md', className }: MethodIconProps) {
  const md = size === 'md';
  const tile = cn(
    'flex shrink-0 items-center justify-center',
    md ? 'size-13 rounded-[14px]' : 'size-8 rounded-lg',
    className,
  );

  if (method === 'SHAM_CASH') {
    return (
      <span aria-hidden="true" className={cn(tile, 'bg-surface ring-1 ring-border ring-inset')}>
        <img src={shamCashUrl} alt="" className={md ? 'size-9' : 'size-6'} />
      </span>
    );
  }

  return (
    <span aria-hidden="true" className={cn(tile, 'bg-accent text-primary')}>
      <WalletIcon d={BANK} className={md ? 'size-7' : 'size-4'} />
    </span>
  );
}
