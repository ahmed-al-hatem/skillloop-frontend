import type { RouteObject } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { CANCELLATION_CONTENT, HELP_CONTENT, PRIVACY_CONTENT, TERMS_CONTENT } from './content';
import { LegalPage } from './pages/LegalPage';

export const legalRoutes: RouteObject[] = [
  { path: ROUTES.help, element: <LegalPage {...HELP_CONTENT} /> },
  { path: ROUTES.terms, element: <LegalPage {...TERMS_CONTENT} /> },
  { path: ROUTES.privacy, element: <LegalPage {...PRIVACY_CONTENT} /> },
  { path: ROUTES.cancellationPolicy, element: <LegalPage {...CANCELLATION_CONTENT} /> },
];
