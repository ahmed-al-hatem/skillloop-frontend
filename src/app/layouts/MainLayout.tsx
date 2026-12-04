import { Outlet } from 'react-router';
import { AccountStatusBanner } from '@/features/auth';
import { BookingPayoutHost } from '@/features/bookings';
import { BuyPointsHost, PaymentResultHost, PointsCelebrationHost } from '@/features/wallet';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { usePageFade } from '@/shared/hooks/usePageFade';
import { useScrollToTop } from '@/shared/hooks/useScrollToTop';

/**
 * Layout of every public page: shared header + footer around the page.
 * Follows the site-wide theme (light by default, toggle in the header; see `useTheme`).
 * Pages set their own width, so full-width bands (like the home page sections) are possible.
 */
export function MainLayout() {
  useScrollToTop();
  const pageRef = usePageFade<HTMLElement>();
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-surface text-foreground">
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
