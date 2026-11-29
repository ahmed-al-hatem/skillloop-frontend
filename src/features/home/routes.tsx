import type { RouteObject } from 'react-router';
import { HomePage } from './pages/HomePage';

/** The home page is the index route of `MainLayout`. */
export const homeRoutes: RouteObject[] = [{ index: true, element: <HomePage /> }];
