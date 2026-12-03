import { lazy, Suspense } from 'react';
import { Navigate, Outlet, type RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { env } from '@/config/env';
import { Spinner } from '@/shared/components/ui/Spinner';
import { ROUTES } from '@/shared/constants/routes';
import { PaymentResultRedirect } from './pages/PaymentResultRedirect';
import { WalletRedirect } from './pages/WalletRedirect';

const ShamCashPage = lazy(() =>
  import('./pages/ShamCashPage').then((m) => ({ default: m.ShamCashPage })),
);

function ShamCashRoute() {
  if (!env.USE_MOCKS) return <Navigate to={ROUTES.buyPoints} replace />;

  return (
    <Suspense fallback={<Spinner label="جارٍ التحميل" className="mx-auto my-12 block" />}>
      <ShamCashPage />
    </Suspense>
  );
}

/**
 * Rendered inside `MainLayout`. The old `/wallet` link opens the wallet tab of `/me`; the payment
 * checkout pages and the payment result (the gateway's return path) are for logged-in members only.
 */
export const walletRoutes: RouteObject[] = [
  {
    // Keep the same minimum as /me while an alias waits for auth or its destination route.
    element: (
      <div className="min-h-svh bg-results-band">
        <Outlet />
      </div>
    ),
    children: [
      { path: ROUTES.wallet, element: <WalletRedirect /> },
      {
        element: <RequireAuth />,
        children: [{ path: ROUTES.paymentResult(':id'), element: <PaymentResultRedirect /> }],
      },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: ROUTES.checkout,
        lazy: () =>
          import('./pages/CheckoutMethodPage').then((m) => ({ Component: m.CheckoutMethodPage })),
      },
      {
        path: ROUTES.checkoutStripe,
        lazy: () =>
          import('./pages/StripeReviewPage').then((m) => ({ Component: m.StripeReviewPage })),
      },
      {
        path: ROUTES.checkoutSham(':paymentId'),
        element: <ShamCashRoute />,
      },
    ],
  },
];
