import type { ReactNode } from 'react';
import { platformOf } from '../lib/linkPlatforms';
import type { Link } from '../schemas/profile.schema';
import { PlatformIcon } from './PlatformIcon';

export type ProfileLinksProps = {
  links: readonly Link[];
  /** Last item of the row, e.g. the «إدارة روابط التواصل» button on `/me`. */
  trailing?: ReactNode;
};

/** The member's links as platform icons (design `ProfileMe` / `ProfilePublic`), each in a new tab. */
export function ProfileLinks({ links, trailing }: ProfileLinksProps) {
  if (links.length === 0 && !trailing) return null;

  return (
    <ul
      aria-label="روابط التواصل"
      className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:justify-start"
    >
      {links.map((link) => {
        const platform = platformOf(link);
        return (
          <li key={link.id}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              title={platform.label}
              aria-label={`${platform.label} — يفتح في تبويب جديد`}
              className="flex size-10 items-center justify-center rounded-full border border-border text-foreground/85 transition-[color,border-color,translate] hover:-translate-y-0.5 hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <PlatformIcon platform={platform} />
            </a>
          </li>
        );
      })}
      {trailing && <li className="relative">{trailing}</li>}
    </ul>
  );
}
