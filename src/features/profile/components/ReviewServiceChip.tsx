import { CategoryGlyph } from '@/features/categories';
import { useService } from '@/features/services';
import { Skeleton } from '@/shared/components/ui/Skeleton';

export type ReviewServiceChipProps = {
  serviceId: string;
};

/**
 * The service a review was about, under the review in «التقييمات» (design `ProfileTabsV3`): its
 * category icon and title (`GET /services/{id}`). A short placeholder while it loads, nothing
 * if it can't be read.
 */
export function ReviewServiceChip({ serviceId }: ReviewServiceChipProps) {
  const { data: service, isPending } = useService(serviceId);

  if (isPending) return <Skeleton className="h-7.5 w-44 rounded-[10px]" />;
  if (!service) return null;

  return (
    <span className="inline-flex h-7.5 max-w-full items-center gap-2 self-start rounded-[10px] bg-muted ps-1.5 pe-2.5 text-[12.5px] font-semibold">
      <CategoryGlyph icon={service.category.icon} className="size-5" />
      <span dir="auto" className="truncate">
        {service.title}
      </span>
    </span>
  );
}
