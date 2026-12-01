import type { Link } from '../schemas/profile.schema';
import { ProfileIcon } from './ProfileIcon';

const LINK_ICON =
  'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71';

export type ProfileLinksProps = {
  links: readonly Link[];
};

/**
 * The member's links (portfolio, LinkedIn…), opened in a new tab. Plain named chips until the
 * platform icons land with the links editor (plan 1.5).
 */
export function ProfileLinks({ links }: ProfileLinksProps) {
  if (links.length === 0) return null;

  return (
    <ul
      aria-label="روابط التواصل"
      className="mt-1 flex flex-wrap justify-center gap-2 sm:justify-start"
    >
      {links.map((link) => (
        <li key={link.id}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            title={link.url}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm transition-colors hover:border-primary/40 hover:text-primary"
          >
            <ProfileIcon d={LINK_ICON} />
            <span dir="auto">{link.name}</span>
            <span className="sr-only"> (يفتح في نافذة جديدة)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
