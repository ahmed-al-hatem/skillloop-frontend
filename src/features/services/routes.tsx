import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { SkillsPage } from './pages/SkillsPage';

/** Public skills & services page, inside `MainLayout`. */
export const servicesRoutes: RouteObject[] = [{ path: ROUTES.skills, element: <SkillsPage /> }];
