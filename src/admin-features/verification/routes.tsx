import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

export const verificationRoutes: RouteObject[] = [
  {
    path: ROUTES.admin.verification,
    handle: { crumb: 'طلبات التوثيق' },
    lazy: () =>
      import('./pages/VerificationListPage').then(({ VerificationListPage }) => ({
        Component: VerificationListPage,
      })),
  },
  {
    path: ROUTES.admin.verificationRequest(':id'),
    handle: { crumb: 'تفاصيل طلب التوثيق' },
    lazy: () =>
      import('./pages/VerificationDetailPage').then(({ VerificationDetailPage }) => ({
        Component: VerificationDetailPage,
      })),
  },
];
