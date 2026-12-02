import { Navigate, type RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';
import { PaymentResultPage } from './pages/PaymentResultPage';

/**
 * Rendered inside `MainLayout`. The old `/wallet` link opens the wallet tab of `/me`; the payment
 * result (the gateway's return path) is for logged-in members only.
 */
export const walletRoutes: RouteObject[] = [
  { path: ROUTES.wallet, element: <Navigate to={ROUTES.profileTab('wallet')} replace /> },
  {
    element: <RequireAuth />,
    children: [{ path: ROUTES.paymentResult(':id'), element: <PaymentResultPage /> }],
  },
];
