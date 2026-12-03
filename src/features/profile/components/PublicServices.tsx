import { Link } from 'react-router';
import { CategoryGlyph } from '@/features/categories';
import { categoryLabel, priceUnitLabel, type ServiceCard } from '@/features/services';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';

export type PublicServicesProps = {
  services: readonly ServiceCard[];
  /** Link that opens a service's details over this page (`?service=<id>`). */
  serviceHref: (id: string) => string;
};

/**
 * «الخدمات» on the public profile: the member's active services. Each one opens its details in
 * a dialog over the profile, so the visitor can book without leaving it.
 */
export function PublicServices({ services, serviceHref }: PublicServicesProps) {
  return (
    <section
      aria-labelledby="public-services"
      className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="public-services" className="text-lg font-bold">
          الخدمات
        </h2>
        {services.length > 0 && (
          <span className="text-sm text-muted-foreground">
            <bdi className="font-latin">{services.length}</bdi>{' '}
            {services.length === 1 ? 'خدمة' : 'خدمات'}
          </span>
        )}
      </div>

      {services.length === 0 ? (
        <p className="text-sm text-muted-foreground">لا خدمات متاحة للحجز الآن.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <li key={service.id}>
              <Link
                to={serviceHref(service.id)}
                preventScrollReset
                className="flex h-full flex-col gap-2 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CategoryGlyph icon={service.category.icon} />
                  {categoryLabel(service)}
                </span>
                <b dir="auto" className="line-clamp-2 text-base leading-6">
                  {service.title}
                </b>
                <span className="mt-auto flex items-center gap-2 text-sm">
                  <PointsAmount value={service.pricePoints} className="font-bold" />
                  <span className="text-muted-foreground">{priceUnitLabel(service)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
