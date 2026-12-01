import { Link } from 'react-router';
import { CategoryGlyph } from '@/features/categories';
import { Avatar } from '@/shared/components/ui/Avatar';
import { VerifiedBadge } from '@/shared/components/ui/VerifiedBadge';
import { cn } from '@/shared/lib/cn';
import { categoryLabel, priceUnitLabel, SERVICE_TYPE_LABELS } from '../lib/serviceLabels';
import type { ServiceCard as ServiceCardData } from '../schemas/service.schema';
import { PointsPrice } from './PointsPrice';
import { RatingSummary } from './RatingSummary';

export type ServiceCardProps = {
  service: ServiceCardData;
  /** Link that opens the details dialog (`?service=<id>`). */
  href: string;
};

/**
 * A service in the skills grid. Only what decides a click is shown: title, provider
 * (with trust signals), price and the main action; the rest lives in the details dialog.
 * The whole card is clickable through the button's stretched link; it is one tab stop.
 */
export function ServiceCard({ service, href }: ServiceCardProps) {
  const { provider } = service;

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col gap-4 rounded-[20px] border border-border-subtle bg-surface-raised p-5 shadow-service',
        'transition-[translate,box-shadow,border-color] duration-micro motion-reduce:transition-none',
        'hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-service-hover',
        'has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-primary/40',
      )}
    >
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex min-w-0 items-center gap-1.5 font-semibold text-muted-foreground">
          <CategoryGlyph icon={service.category.icon} />
          <span className="truncate">{categoryLabel(service)}</span>
        </span>
        <span className="shrink-0 rounded-[9px] bg-band px-2.5 py-1 text-xs leading-5">
          {SERVICE_TYPE_LABELS[service.type]}
        </span>
      </div>

      <h3 className="line-clamp-2 min-h-14 text-lg leading-7 font-bold" title={service.title}>
        {service.title}
      </h3>

      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={provider.fullName} src={provider.photoUrl} decorative />
          <span className="truncate text-sm font-semibold">{provider.fullName}</span>
          {/* Above the card-wide link overlay, so hovering shows the tooltip. */}
          {provider.hasVerifiedBadge && <VerifiedBadge className="relative z-10" />}
        </div>
        <RatingSummary
          ratingAvg={service.ratingAvg}
          ratingCount={service.ratingCount}
          compact
          className="shrink-0"
        />
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <PointsPrice value={service.pricePoints} className="text-base leading-7" />
          <span className="truncate text-xs text-muted-foreground">{priceUnitLabel(service)}</span>
        </span>
        <Link
          to={href}
          preventScrollReset
          className={cn(
            'inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground',
            'transition-colors duration-micro group-hover:bg-primary/90 focus-visible:outline-none',
            // Stretch the click area over the whole card.
            'after:absolute after:inset-0 after:rounded-[20px]',
          )}
        >
          عرض التفاصيل
          <span className="sr-only">: {service.title}</span>
        </Link>
      </div>
    </article>
  );
}
