import { lazy, Suspense } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { env } from '@/config/env';
import { Spinner } from '@/shared/components/ui/Spinner';
import { ROUTES } from '@/shared/constants/routes';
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
  { path: ROUTES.wallet, element: <WalletRedirect /> },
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
      {
        path: ROUTES.paymentResult(':id'),
        lazy: () =>
          import('./pages/PaymentResultRedirect').then((m) => ({
            Component: m.PaymentResultRedirect,
          })),
      },
    ],
  },
];
