import { Navigate, type RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';
import { CheckoutMethodPage } from './pages/CheckoutMethodPage';
import { PaymentResultPage } from './pages/PaymentResultPage';
import { ShamCashPage } from './pages/ShamCashPage';
import { StripeReviewPage } from './pages/StripeReviewPage';

/**
 * Rendered inside `MainLayout`. The old `/wallet` link opens the wallet tab of `/me`; the payment
 * checkout pages and the payment result (the gateway's return path) are for logged-in members only.
 */
export const walletRoutes: RouteObject[] = [
  { path: ROUTES.wallet, element: <Navigate to={ROUTES.profileTab('wallet')} replace /> },
  {
    element: <RequireAuth />,
    children: [
      { path: ROUTES.checkout, element: <CheckoutMethodPage /> },
      { path: ROUTES.checkoutStripe, element: <StripeReviewPage /> },
      { path: ROUTES.checkoutSham(':paymentId'), element: <ShamCashPage /> },
      { path: ROUTES.paymentResult(':id'), element: <PaymentResultPage /> },
    ],
  },
];
