type Id = string | number;

const ADMIN = '/admin';

/** `?package=<id>[&returnTo=<path>]`: the package (and where to come back to) travel in the URL, so a reload keeps them. */
function checkoutQuery(packageId: Id, returnTo?: string) {
  const params = new URLSearchParams({ package: String(packageId) });
  if (returnTo) params.set('returnTo', returnTo);
  return `?${params.toString()}`;
}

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
  /** «حجوزاتي» tab with one booking's details drawer open (links from notifications). */
  booking: (id: Id) => `/me?tab=bookings&booking=${id}`,
  /** Wallet tab with the buy-points dialog open. */
  buyPoints: '/me?tab=wallet&buy=1',
  newService: '/me/services/new',
  /** «خدماتي» on the profile tab, where the add-service card is (scrolled to by its id). */
  myServices: '/me#my-services',
  /**
   * Payment result after the gateway (`GET /payments/{id}`). Must match the return link the backend
   * gives the gateway (plan §2.1).
   */
  paymentResult: (id: Id) => `/me/payments/${id}`,
  /** A booking's dispute, for either side (`GET /disputes/{id}`). */
  dispute: (id: Id) => `/disputes/${id}`,
  /** The same page with the provider's reply dialog open. */
  disputeRespond: (id: Id) => `/disputes/${id}?respond=1`,
  /** Checkout, step 2 (choose how to pay). Route definition; link with `checkoutPackage()`. */
  checkout: '/checkout',
  checkoutPackage: (packageId: Id, returnTo?: string) =>
    `/checkout${checkoutQuery(packageId, returnTo)}`,
  /** Checkout, step 3 for a card payment: review, then the gateway. */
  checkoutStripe: '/checkout/stripe',
  checkoutStripeFor: (packageId: Id, returnTo?: string) =>
    `/checkout/stripe${checkoutQuery(packageId, returnTo)}`,
  /** Checkout, step 3 for Sham Cash: transfer details and proof of one payment. */
  checkoutSham: (paymentId: Id) => `/checkout/sham/${paymentId}`,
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
    pointPackages: `${ADMIN}/point-packages`,
    settings: `${ADMIN}/settings`,
    payments: `${ADMIN}/payments`,
    payment: (id: Id) => `${ADMIN}/payments/${id}`,
    verification: `${ADMIN}/verification-requests`,
    verificationRequest: (id: Id) => `${ADMIN}/verification-requests/${id}`,
  },
} as const;
