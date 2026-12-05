import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type SectionHeadingProps = {
  id?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  className?: string;
};

/** Centered section title (30/42 bold on desktop) with an optional subtitle (18/28). */
export function SectionHeading({ id, title, subtitle, className }: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 pb-3 text-center md:gap-4', className)}>
      <h2
        id={id}
        className="text-xl leading-tight font-bold tracking-tight text-foreground md:text-3xl md:leading-[42px]"
      >
        {title}
      </h2>
      {subtitle && <p className="max-w-3xl text-base text-foreground md:text-lg">{subtitle}</p>}
    </div>
  );
}
