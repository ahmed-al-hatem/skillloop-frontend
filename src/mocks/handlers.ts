import type { RequestHandler } from 'msw';
import { bookingsAdminHandlers } from '@/admin-features/bookings/mocks/bookings.handlers';
import { categoriesAdminHandlers } from '@/admin-features/categories/mocks/categories.handlers';
import { categorySuggestionsAdminHandlers } from '@/admin-features/category-suggestions/mocks/suggestions.handlers';
import { disputesAdminHandlers } from '@/admin-features/disputes/mocks/disputes.handlers';
import { membersAdminHandlers } from '@/admin-features/members/mocks/members.handlers';
import { overviewAdminHandlers } from '@/admin-features/overview/mocks/overview.handlers';
import { paymentsAdminHandlers } from '@/admin-features/payments/mocks/payments.handlers';
import { pointPackagesAdminHandlers } from '@/admin-features/point-packages/mocks/point-packages.handlers';
import { servicesAdminHandlers } from '@/admin-features/services/mocks/services.handlers';
import { settingsAdminHandlers } from '@/admin-features/settings/mocks/settings.handlers';
import { verificationAdminHandlers } from '@/admin-features/verification/mocks/verification.handlers';
import { authHandlers } from '@/features/auth/mocks/auth.handlers';
import { bookingsHandlers } from '@/features/bookings/mocks/bookings.handlers';
import { categoriesHandlers } from '@/features/categories/mocks/categories.handlers';
import { profileHandlers } from '@/features/profile/mocks/profile.handlers';
import { notificationsHandlers } from '@/features/notifications/mocks/notifications.handlers';
import { reviewsHandlers } from '@/features/reviews/mocks/reviews.handlers';
import { servicesHandlers } from '@/features/services/mocks/services.handlers';
import { walletHandlers } from '@/features/wallet/mocks/wallet.handlers';

/**
 * Each feature adds ONE import and ONE spread line below, kept alphabetical.
 * Handlers are imported from features/<f>/mocks/ directly (not via index.ts),
 * so mock data never ends up in the production bundle.
 */
export const handlers: RequestHandler[] = [
  ...authHandlers,
  ...bookingsAdminHandlers,
  ...bookingsHandlers,
  ...categoriesAdminHandlers,
  ...categoriesHandlers,
  ...categorySuggestionsAdminHandlers,
  ...disputesAdminHandlers,
  ...membersAdminHandlers,
  ...overviewAdminHandlers,
  ...paymentsAdminHandlers,
  ...pointPackagesAdminHandlers,
  ...notificationsHandlers,
  ...profileHandlers,
  ...reviewsHandlers,
  ...servicesAdminHandlers,
  ...servicesHandlers,
  ...settingsAdminHandlers,
  ...verificationAdminHandlers,
  ...walletHandlers,
];
