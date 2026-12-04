import { cn } from '@/shared/lib/cn';
import type { WalletDuoIcon } from '../lib/walletDuoIcons';

export type WalletDuoIconSvgProps = {
  icon: WalletDuoIcon;
  className?: string;
};

/** Decorative two-tone line icon (`aria-hidden`): a lime or tinted shape under a stroke. */
export function WalletDuoIconSvg({ icon, className }: WalletDuoIconSvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('size-4 shrink-0', className)}
    >
      <path d={icon.accent} className={icon.lime ? 'fill-brand-lime' : 'fill-current opacity-20'} />
      <path
        d={icon.path}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
