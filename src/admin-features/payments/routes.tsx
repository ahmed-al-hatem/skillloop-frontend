import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

export const paymentsRoutes: RouteObject[] = [
  {
    path: ROUTES.admin.payments,
    handle: { crumb: 'المشتريات' },
    lazy: () =>
      import('./pages/PaymentsPage').then(({ PaymentsPage }) => ({ Component: PaymentsPage })),
    children: [
      {
        path: ROUTES.admin.payment(':id'),
        handle: { crumb: 'تفاصيل الدفعة' },
        lazy: () =>
          import('./components/PaymentDetailDrawer').then(({ PaymentDetailDrawer }) => ({
            Component: PaymentDetailDrawer,
          })),
      },
    ],
  },
];
