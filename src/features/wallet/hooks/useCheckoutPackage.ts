import { useSearchParams } from 'react-router';
import { usePointPackages } from '../api/payments.queries';
import { safeReturnTo } from '../lib/buyErrors';
import type { PointPackage } from '../schemas/payment.schema';

export type CheckoutPackage =
  | { state: 'missing' }
  | { state: 'loading' }
  | { state: 'error'; error: unknown; retry: () => void; isRetrying: boolean }
  | { state: 'unavailable' }
  | { state: 'ready'; pkg: PointPackage; returnTo: string | undefined };

/**
 * The package of a checkout page, read from `?package=<id>` (so a reload keeps it) and matched
 * against `GET /point-packages`. `missing` = no id in the URL, `unavailable` = the id is not an
 * active package any more.
 */
export function useCheckoutPackage(): CheckoutPackage {
  const [params] = useSearchParams();
  const packageId = params.get('package');
  const packages = usePointPackages({ enabled: Boolean(packageId) });

  if (!packageId) return { state: 'missing' };
  if (packages.isPending) return { state: 'loading' };
  if (packages.isError)
    return {
      state: 'error',
      error: packages.error,
      retry: () => void packages.refetch(),
      isRetrying: packages.isRefetching,
    };
  const pkg = packages.data.find((p) => p.id === packageId);
  if (!pkg) return { state: 'unavailable' };
  return { state: 'ready', pkg, returnTo: safeReturnTo(params.get('returnTo')) };
}
