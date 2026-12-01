import { FEATURED_PROVIDERS } from '../content/home.content';
import { ProviderCard } from './ProviderCard';
import { SectionHeading } from './SectionHeading';

/** "مقدمو المهنة المميزون": fixed, hand-picked providers (see `FEATURED_PROVIDERS`). */
export function FeaturedProvidersSection() {
  return (
    <section aria-labelledby="featured-title" className="px-4 py-8 sm:px-6">
      <SectionHeading id="featured-title" title="مقدمو المهنة المميزون" />
      <ul className="mx-auto mt-4 flex max-w-[1194px] flex-wrap items-stretch justify-center gap-6">
        {FEATURED_PROVIDERS.map((provider) => (
          <li key={provider.id} className="flex w-full max-w-[300px] sm:w-[300px]">
            <ProviderCard provider={provider} />
          </li>
        ))}
      </ul>
    </section>
  );
}
