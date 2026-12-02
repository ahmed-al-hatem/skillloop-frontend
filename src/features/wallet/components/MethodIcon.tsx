import { cn } from '@/shared/lib/cn';
import type { PaymentMethod } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

const BANK =
  'M3 9.5 12 4l9 5.5M4 9.5h16M6 12.5v5M10 12.5v5M14 12.5v5M18 12.5v5M3.5 20.5h17M5 17.5h14';
const PHONE = 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2';

export type MethodIconProps = {
  method: PaymentMethod;
  size?: 'sm' | 'md';
  className?: string;
};

/** The tile of a way to pay: a bank glyph for cards, a phone for Sham Cash (decorative; the name is next to it). */
export function MethodIcon({ method, size = 'md', className }: MethodIconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center',
        size === 'md' ? 'size-13 rounded-[14px]' : 'size-8 rounded-lg',
        method === 'STRIPE' ? 'bg-accent text-primary' : 'bg-warning-muted text-warning',
        className,
      )}
    >
      <WalletIcon
        d={method === 'STRIPE' ? BANK : PHONE}
        className={size === 'md' ? 'size-7' : 'size-4'}
      />
    </span>
  );
}
