import { useSearchParams } from 'react-router';
import { LOOP_LEADERS } from '../content/home.content';
import { LeaderCard } from './LeaderCard';
import { LeaderDetailsDialog } from './LeaderDetailsDialog';
import { SectionHeading } from './SectionHeading';

/**
 * "رواد ال Loop": fixed, hand-picked public figures (see `LOOP_LEADERS`), not members from the API.
 * «عرض التفاصيل» opens their dialog right here (`/?leader=<slug>`, shareable); closing it keeps the
 * visitor on the home page.
 */
export function FeaturedProvidersSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const slug = searchParams.get('leader');
  const leader = LOOP_LEADERS.find((item) => item.slug === slug);

  function close() {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('leader');
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  return (
    <section aria-labelledby="featured-title" className="px-4 py-8 sm:px-6">
      <SectionHeading id="featured-title" title="رواد ال Loop" />
      <ul className="mx-auto mt-4 flex max-w-[1194px] flex-wrap items-stretch justify-center gap-6">
        {LOOP_LEADERS.map((item) => (
          <li key={item.slug} className="flex w-full max-w-[300px] sm:w-[300px]">
            <LeaderCard leader={item} />
          </li>
        ))}
      </ul>

      <LeaderDetailsDialog leader={leader} onClose={close} />
    </section>
  );
}
