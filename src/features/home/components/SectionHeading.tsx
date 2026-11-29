import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export type SectionHeadingProps = {
  id?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  className?: string;
};

/** Centered section title (36/50 bold on desktop) with an optional subtitle (20/22). */
export function SectionHeading({ id, title, subtitle, className }: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 pb-3 text-center md:gap-4', className)}>
      <h2
        id={id}
        className="text-2xl leading-tight font-bold tracking-tight text-foreground md:text-4xl md:leading-[50px]"
      >
        {title}
      </h2>
      {subtitle && (
        <p className="max-w-3xl text-base text-foreground md:text-xl md:leading-[22px]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
