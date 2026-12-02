import { createBrowserRouter } from 'react-router';
import { adminRoutes } from '@/admin-features/core';
import { authRoutes } from '@/features/auth';
import { homeRoutes } from '@/features/home';
import { profileRoutes } from '@/features/profile';
import { servicesRoutes } from '@/features/services';
import { walletRoutes } from '@/features/wallet';
import { AuthLayout } from './layouts/AuthLayout';
import { MainLayout } from './layouts/MainLayout';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { placeholderRoutes } from './placeholderRoutes';

/**
 * Each feature adds ONE import and ONE spread line below — nothing else lives here.
 * Order inside `children` doesn't matter; keep it alphabetical to avoid merge conflicts.
 */
export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [...authRoutes],
  },
  ...adminRoutes,
  {
    element: <MainLayout />,
    children: [
      ...homeRoutes,
      ...profileRoutes,
      ...servicesRoutes,
      ...walletRoutes,
      // Linked pages that aren't built yet (see placeholderRoutes.tsx).
      ...placeholderRoutes,
      { path: '*', element: <PlaceholderPage title="الصفحة غير موجودة" description="404" /> },
    ],
  },
]);
