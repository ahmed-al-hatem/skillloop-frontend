import { ServiceListCard, type ServiceCard } from '@/features/services';
import { Reveal } from '@/shared/components/Reveal';

export type PublicServicesProps = {
  services: readonly ServiceCard[];
  /** Link that opens a service's details over this page (`?service=<id>`). */
  serviceHref: (id: string) => string;
};

/**
 * «الخدمات» on the public profile: the member's active services, laid out like «خدماتي» on `/me`
 * (cards straight on the grey band, 3 per row) with the skills-page card, minus the provider row
 * (it is this page's member). Each card opens its details in a dialog over the profile.
 */
export function PublicServices({ services, serviceHref }: PublicServicesProps) {
  return (
    <section aria-labelledby="public-services" className="flex flex-col gap-4">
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
        <p className="rounded-[14px] border border-border bg-surface-raised p-5 text-sm text-muted-foreground">
          لا خدمات متاحة للحجز الآن.
        </p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <Reveal as="li" key={service.id} index={i % 3}>
              <ServiceListCard
                service={service}
                href={serviceHref(service.id)}
                showProvider={false}
              />
            </Reveal>
          ))}
        </ul>
      )}
    </section>
  );
}
