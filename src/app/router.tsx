import { createBrowserRouter } from 'react-router';
import { adminRoutes } from '@/admin-features/core';
import { authRoutes } from '@/features/auth';
import { bookingsRoutes } from '@/features/bookings';
import { homeRoutes } from '@/features/home';
import { legalRoutes } from '@/features/legal';
import { notificationsRoutes } from '@/features/notifications';
import { profileRoutes } from '@/features/profile';
import { servicesRoutes } from '@/features/services';
import { walletRoutes } from '@/features/wallet';
import { Spinner } from '@/shared/components/ui/Spinner';
import { AuthLayout } from './layouts/AuthLayout';
import { MainLayout } from './layouts/MainLayout';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouteErrorPage } from './pages/RouteErrorPage';
import { placeholderRoutes } from './placeholderRoutes';

const routeFallback = (
  <div className="grid min-h-dvh place-items-center py-12">
    <Spinner label="جارٍ التحميل" />
  </div>
);

/**
 * Each feature adds ONE import and ONE spread line below — nothing else lives here.
 * Order inside `children` doesn't matter; keep it alphabetical to avoid merge conflicts.
 */
export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: routeFallback,
    children: [...authRoutes],
  },
  { errorElement: <RouteErrorPage />, children: [...adminRoutes] },
  // Any URL no route matches: full screen, without the site header and footer.
  { path: '*', element: <NotFoundPage />, errorElement: <RouteErrorPage /> },
  {
    element: <MainLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        hydrateFallbackElement: routeFallback,
        children: [
          ...bookingsRoutes,
          ...homeRoutes,
          ...legalRoutes,
          ...notificationsRoutes,
          ...profileRoutes,
          ...servicesRoutes,
          ...walletRoutes,
          // Linked pages that aren't built yet (see placeholderRoutes.tsx).
          ...placeholderRoutes,
        ],
      },
    ],
  },
]);
