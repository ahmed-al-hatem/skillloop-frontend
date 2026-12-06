import { matchPath, Outlet, useLocation } from 'react-router';
import { AccountStatusBanner } from '@/features/auth';
import { BookingPayoutHost } from '@/features/bookings';
import { BuyPointsHost, PaymentResultHost, PointsCelebrationHost } from '@/features/wallet';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { usePageFade } from '@/shared/hooks/usePageFade';
import { useScrollToTop } from '@/shared/hooks/useScrollToTop';
import { ROUTES } from '@/shared/constants/routes';

/** Pages with the lavender wash at the top (Figma). */
const WASHED_PAGES = [
  ROUTES.home,
  ROUTES.profile,
  ROUTES.user(':id'),
  ROUTES.dispute(':id'),
  ROUTES.notifications,
  ROUTES.skills,
  ROUTES.help,
  ROUTES.terms,
  ROUTES.privacy,
  ROUTES.cancellationPolicy,
  ROUTES.checkout,
  ROUTES.checkoutStripe,
  ROUTES.checkoutSham(':paymentId'),
  ROUTES.newService,
];

/**
 * Layout of every public page: shared header + footer around the page.
 * Follows the site-wide theme (light by default, toggle in the header; see `useTheme`).
 * Pages set their own width, so full-width bands (like the home page sections) are possible.
 */
export function MainLayout() {
  useScrollToTop();
  const pageRef = usePageFade<HTMLElement>();
  const { pathname } = useLocation();
  const washed = WASHED_PAGES.some((path) => matchPath(path, pathname));
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip bg-surface text-foreground">
      {washed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-page-wash"
        />
      )}
      <SiteHeader />
      <AccountStatusBanner />
      <main ref={pageRef} className="flex-1">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <SiteFooter />
      <BuyPointsHost />
      <PaymentResultHost />
      <BookingPayoutHost />
      <PointsCelebrationHost />
    </div>
  );
}
