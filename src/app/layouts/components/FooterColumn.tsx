import type { ReactNode } from 'react';

export type FooterColumnProps = {
  title: string;
  children: ReactNode;
};

/** A titled list of footer links. Pass `<li>` items as children. */
export function FooterColumn({ title, children }: FooterColumnProps) {
  return (
    <nav aria-label={title} className="flex flex-col">
      <h2 className="text-lg leading-6 font-bold text-foreground">{title}</h2>
      <ul className="flex flex-col gap-2.5 py-2 leading-6">{children}</ul>
    </nav>
  );
}
