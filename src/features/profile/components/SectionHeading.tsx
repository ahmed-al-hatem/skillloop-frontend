import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

export type SectionHeadingProps = ComponentProps<'h2'>;

/** A section title of the «الملف» tab, after a lime dot with a soft halo (design `ProfileTabsV3`). */
export function SectionHeading({ className, children, ...props }: SectionHeadingProps) {
  return (
    <h2 className={cn('flex items-center gap-2.5 text-xl font-extrabold', className)} {...props}>
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-full bg-secondary ring-4 ring-secondary/30"
      />
      {children}
    </h2>
  );
}
