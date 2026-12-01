import { Link } from 'react-router';
import { CategoryGlyph } from '@/features/categories';
import { Avatar } from '@/shared/components/ui/Avatar';
import { VerifiedBadge } from '@/shared/components/ui/VerifiedBadge';
import { ROUTES } from '@/shared/constants/routes';
import { categoryLabel, completedCount, SERVICE_TYPE_LABELS } from '../lib/serviceLabels';
import type { Service } from '../schemas/service.schema';
import { RatingSummary } from './RatingSummary';
import { ServiceFacts } from './ServiceFacts';
import { ServiceReviews } from './ServiceReviews';

export type ServiceDetailsContentProps = {
  service: Service;
  titleId: string;
};

/** Scrollable part of the details dialog. Every value comes from `GET /services/{id}`. */
export function ServiceDetailsContent({ service, titleId }: ServiceDetailsContentProps) {
  const { provider } = service;

  return (
    <>
      <header className="relative overflow-hidden bg-band px-5 pt-5 pb-6 sm:px-6">
        {/* Large faded category icon: decoration only. */}
        <CategoryGlyph
          icon={service.category.icon}
          className="pointer-events-none absolute end-4 -bottom-6 size-32 -rotate-12 opacity-15"
        />
        <div className="relative flex flex-wrap items-center gap-2 pe-12">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface ps-2 pe-3 text-sm font-bold">
            <CategoryGlyph icon={service.category.icon} className="size-5" />
            {categoryLabel(service)}
          </span>
          <span className="inline-flex h-8 items-center rounded-full bg-surface/70 px-3 text-sm">
            {SERVICE_TYPE_LABELS[service.type]}
          </span>
        </div>
        <h2
          id={titleId}
          className="relative mt-3 text-xl leading-snug font-bold text-balance sm:text-2xl"
        >
          {service.title}
        </h2>
        <div className="relative mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <RatingSummary ratingAvg={service.ratingAvg} ratingCount={service.ratingCount} />
          {service.completedCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{completedCount(service.completedCount)}</span>
            </>
          )}
        </div>
      </header>

      <div className="flex flex-col gap-6 px-5 py-5 sm:px-6">
        <section
          aria-label="مقدّم الخدمة"
          className="flex items-center gap-3 rounded-2xl border border-border-subtle p-3"
        >
          <Avatar
            name={provider.fullName}
            src={provider.photoUrl}
            decorative
            className="size-14 text-xl"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-center gap-1.5">
              <span className="truncate font-bold">{provider.fullName}</span>
              {provider.hasVerifiedBadge && <VerifiedBadge />}
            </span>
            <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
              مقدّم الخدمة
              {provider.ratingCount > 0 && (
                <RatingSummary
                  ratingAvg={provider.ratingAvg}
                  ratingCount={provider.ratingCount}
                  className="text-xs"
                />
              )}
            </span>
          </div>
          <Link
            to={ROUTES.user(provider.id)}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-bold text-primary transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            الملف الشخصي
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-4 ltr:rotate-180"
            >
              <path d="m15 6-6 6 6 6" />
            </svg>
          </Link>
        </section>

        <ServiceFacts service={service} />

        <section aria-labelledby="service-about-title" className="flex flex-col gap-2">
          <h3 id="service-about-title" className="text-base font-bold">
            عن الخدمة
          </h3>
          <p className="text-[15px] leading-8 whitespace-pre-line text-foreground/85">
            {service.description}
          </p>
        </section>

        <ServiceReviews serviceId={service.id} ratingCount={service.ratingCount} />
      </div>
    </>
  );
}
