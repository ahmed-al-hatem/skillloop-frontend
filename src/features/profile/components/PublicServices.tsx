import { Link } from 'react-router';
import { CategoryGlyph } from '@/features/categories';
import { categoryLabel, priceUnitLabel, type ServiceCard } from '@/features/services';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { ROUTES } from '@/shared/constants/routes';

export type PublicServicesProps = {
  services: readonly ServiceCard[];
};

/** «الخدمات» on the public profile: the member's active services, each opening its details. */
export function PublicServices({ services }: PublicServicesProps) {
  if (services.length === 0) return null;

  return (
    <section
      aria-labelledby="public-services"
      className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface-raised p-5"
    >
      <h2 id="public-services" className="text-lg font-bold">
        الخدمات
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {services.map((service) => (
          <li key={service.id}>
            <Link
              to={`${ROUTES.skills}?service=${service.id}`}
              className="flex h-full flex-col gap-2 rounded-xl border border-border p-4 transition-colors hover:border-primary/40"
            >
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <CategoryGlyph icon={service.category.icon} />
                {categoryLabel(service)}
              </span>
              <b className="line-clamp-2 text-base leading-6">{service.title}</b>
              <span className="mt-auto flex items-center gap-2 text-sm">
                <PointsAmount value={service.pricePoints} className="font-bold" />
                <span className="text-muted-foreground">{priceUnitLabel(service)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
