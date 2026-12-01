import { cn } from '@/shared/lib/cn';

export type ProfileIconProps = {
  /** A 24×24 stroke path from the design. */
  d: string;
  className?: string;
};

/** Decorative line icon used across the profile page. */
export function ProfileIcon({ d, className }: ProfileIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('size-4 shrink-0', className)}
    >
      <path d={d} />
    </svg>
  );
}
