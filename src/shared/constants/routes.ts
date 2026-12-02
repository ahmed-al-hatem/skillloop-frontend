type Id = string | number;

const ADMIN = '/admin';

/**
 * Every URL in the app. Use these instead of hard-coded strings in links and navigate().
 * Detail pages are builders: `ROUTES.admin.dispute(id)` for links, `ROUTES.admin.dispute(':id')`
 * for the route definition.
 */
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  /** `?token=` from the email link. Must match the link the backend sends. */
  resetPassword: '/reset-password',
  /** `?token=` from the email link. Must match the link the backend sends. */
  verifyEmail: '/verify-email',
  /** "Check your email" after sign-up, with resend. */
  checkEmail: '/check-email',
  /** Google members without a phone (`needsPhone`). */
  addPhone: '/add-phone',
  /** Home page sections, for links like `{ pathname: ROUTES.home, hash: ROUTES.homeSections.faq }`. */
  homeSections: { howItWorks: 'how-it-works', faq: 'faq' },
  /**
   * Browse skills (`GET /services`). Filters go in the query string: `?q=…&categoryId=…`.
   * Footer links preselect a category by slug: `?category=<slug>` (see `SKILL_CATEGORIES`).
   */
  skills: '/skills',
  user: (id: Id) => `/users/${id}`,
  profile: '/me',
  /** A tab of the profile page: `profile`, `bookings`, `wallet` or `reviews`. */
  profileTab: (tab: string) => `/me?tab=${tab}`,
  /** Wallet tab with the buy-points dialog open. */
  buyPoints: '/me?tab=wallet&buy=1',
  newService: '/me/services/new',
  /**
   * Payment result after the gateway (`GET /payments/{id}`). Must match the return link the backend
   * gives the gateway (plan §2.1).
   */
  paymentResult: (id: Id) => `/me/payments/${id}`,
  /** Redirects to the wallet tab (`profileTab('wallet')`), kept so existing links work. */
  wallet: '/wallet',
  notifications: '/notifications',
  help: '/help',
  privacy: '/privacy',
  terms: '/terms',
  cancellationPolicy: '/cancellation-policy',
  admin: {
    root: ADMIN,
    sessionExpired: `${ADMIN}/session-expired`,
    disputes: `${ADMIN}/disputes`,
    dispute: (id: Id) => `${ADMIN}/disputes/${id}`,
    members: `${ADMIN}/members`,
    member: (id: Id) => `${ADMIN}/members/${id}`,
    bookings: `${ADMIN}/bookings`,
    booking: (id: Id) => `${ADMIN}/bookings/${id}`,
    services: `${ADMIN}/services`,
    categories: `${ADMIN}/categories`,
    categorySuggestions: `${ADMIN}/category-suggestions`,
    settings: `${ADMIN}/settings`,
  },
} as const;
