import { Navigate, type RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { env } from '@/config/env';
import { ROUTES } from '@/shared/constants/routes';
import { CheckoutMethodPage } from './pages/CheckoutMethodPage';
import { PaymentResultRedirect } from './pages/PaymentResultRedirect';
import { ShamCashPage } from './pages/ShamCashPage';
import { StripeReviewPage } from './pages/StripeReviewPage';
import { WalletRedirect } from './pages/WalletRedirect';

function ShamCashRoute() {
  return env.USE_MOCKS ? <ShamCashPage /> : <Navigate to={ROUTES.buyPoints} replace />;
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
      { path: ROUTES.checkout, element: <CheckoutMethodPage /> },
      { path: ROUTES.checkoutStripe, element: <StripeReviewPage /> },
      {
        path: ROUTES.checkoutSham(':paymentId'),
        element: <ShamCashRoute />,
      },
      { path: ROUTES.paymentResult(':id'), element: <PaymentResultRedirect /> },
    ],
  },
];
