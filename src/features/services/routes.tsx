import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';

/** Public skills & services page, inside `MainLayout`. */
export const servicesRoutes: RouteObject[] = [
  {
    path: ROUTES.skills,
    lazy: () => import('./pages/SkillsPage').then((m) => ({ Component: m.SkillsPage })),
  },
];
