import { lazy, Suspense } from 'react';
import { Spinner } from '@/shared/components/ui/Spinner';
import type { ServiceDetailsDialogProps } from './ServiceDetailsDialog';

const ServiceDetailsDialog = lazy(() =>
  import('./ServiceDetailsDialog').then((module) => ({ default: module.ServiceDetailsDialog })),
);

export function DeferredServiceDetailsDialog(props: ServiceDetailsDialogProps) {
  if (!props.serviceId) return null;

  return (
    <Suspense
      fallback={
        <Spinner
          label="جارٍ تحميل تفاصيل الخدمة"
          className="pointer-events-none fixed inset-x-0 bottom-6 z-40 mx-auto"
        />
      }
    >
      <ServiceDetailsDialog {...props} />
    </Suspense>
  );
}
