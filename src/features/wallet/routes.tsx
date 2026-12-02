import { Navigate, type RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

/** Rendered inside `MainLayout`. The old `/wallet` link opens the wallet tab of `/me`. */
export const walletRoutes: RouteObject[] = [
  { path: ROUTES.wallet, element: <Navigate to={ROUTES.profileTab('wallet')} replace /> },
];
