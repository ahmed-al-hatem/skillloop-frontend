import type { ReactNode } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import { WalletIcon } from './WalletIcon';

const COPY = 'M9 9h12v12H9zM5 15V5a2 2 0 0 1 2-2h10';
const CHECK = 'M20 6 9 17l-5-5';

export type CopyRowProps = {
  label: string;
  /** What is shown. */
  children: ReactNode;
  /** Set to show a copy button next to the value. */
  onCopy?: () => void;
  copied?: boolean;
  /** Accessible name of the copy button, e.g. «نسخ رقم المحفظة». */
  copyLabel?: string;
  className?: string;
};

/** One line of the transfer details: label, value (read left-to-right) and an optional copy button. */
export function CopyRow({ label, children, onCopy, copied, copyLabel, className }: CopyRowProps) {
  return (
    <div
      className={cn(
        'relative flex flex-col gap-0.5 py-3.5',
        onCopy && 'min-h-18 pe-14 sm:pe-32',
        className,
      )}
    >
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className="text-base font-bold break-words">
        {children}
        {onCopy && (
          <Button
            variant="ghost"
            aria-label={copyLabel ?? `نسخ ${label}`}
            onClick={onCopy}
            className={cn(
              'absolute end-0 top-1/2 size-11 -translate-y-1/2 rounded-[10px] px-0 text-[13px] sm:w-auto sm:px-3.5',
              copied ? 'bg-success-muted text-success' : 'bg-accent text-primary',
            )}
          >
            <WalletIcon d={copied ? CHECK : COPY} />
            <span className="hidden sm:inline">{copied ? 'تم النسخ' : 'نسخ'}</span>
          </Button>
        )}
        <span role="status" className="sr-only">
          {copied ? 'تم النسخ' : ''}
        </span>
      </dd>
    </div>
  );
}
