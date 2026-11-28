import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

/** Admin settings page. Spread into the admin layout's children in `core/routes.tsx`. */
export const settingsRoutes: RouteObject[] = [
  {
    path: ROUTES.admin.settings,
    handle: { crumb: 'الإعدادات' },
    lazy: () => import('./pages/SettingsPage').then((m) => ({ Component: m.SettingsPage })),
  },
];
