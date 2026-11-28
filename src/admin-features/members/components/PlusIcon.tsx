import { cn } from '@/shared/lib/cn';

export type PlusIconProps = { className?: string };

/** Plus sign (design's points-adjustment icon). Decorative. */
export function PlusIcon({ className }: PlusIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={cn('size-[18px]', className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
