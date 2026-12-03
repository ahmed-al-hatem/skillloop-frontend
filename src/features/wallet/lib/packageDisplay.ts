/**
 * Display-only data of the buy dialog that the API does not send yet. Everything in this file is
 * a stand-in taken from the design spec (BuyPoints.dc.html) and is shown, never charged: the
 * backend still decides every real price and balance.
 *
 * TODO(backend): replace this file when `GET /point-packages` returns
 *  - `isPopular`            (instead of POPULAR_PACKAGE_CODE),
 *  - a description          (instead of PACKAGE_DESCRIPTIONS),
 *  - a reference price      (instead of REFERENCE_PRICE_CENTS_PER_POINT, and the bonus %).
 */
import type { PointPackage } from '../schemas/payment.schema';

/** Reference price of one point, in cents (the design shows $0.10). */
export const REFERENCE_PRICE_CENTS_PER_POINT = 10;

/** The package shown as «الأكثر طلباً». */
export const POPULAR_PACKAGE_CODE = 'GROWTH';

/** One-line description under the package name, by `PointPackage.code`. Unknown codes show none. */
const PACKAGE_DESCRIPTIONS: Record<string, string> = {
  STARTER: 'بداية مثالية لتجربة المنصة.',
  GROWTH: 'الخيار الأفضل للمتعلّم النشط.',
  SCALE: 'أعلى قيمة للاستخدام المكثّف.',
};

export const packageDescription = (code: string): string | undefined => PACKAGE_DESCRIPTIONS[code];

export const isPopularPackage = (pkg: Pick<PointPackage, 'code'>) =>
  pkg.code === POPULAR_PACKAGE_CODE;

/** Free points on top of what the price buys at the reference price, in whole percent. Never below 0. */
export function bonusPct(pkg: Pick<PointPackage, 'points' | 'priceCents'>): number {
  if (pkg.priceCents <= 0) return 0;
  const paidPoints = pkg.priceCents / REFERENCE_PRICE_CENTS_PER_POINT;
  return Math.max(0, Math.round((pkg.points / paidPoints - 1) * 100));
}

/** Wallet balance once the purchase is paid (display only). */
export const balanceAfterPurchase = (pointsAvailable: number, pkg: Pick<PointPackage, 'points'>) =>
  pointsAvailable + pkg.points;

/** "$15" for USD (whole amounts without decimals), "15 SYP" style for other currencies. */
export function formatMoney(cents: number, currency: string): string {
  const digits =
    new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ?? 2;
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
    minimumFractionDigits: cents % 10 ** digits === 0 ? 0 : digits,
  }).format(cents / 10 ** digits);
}
