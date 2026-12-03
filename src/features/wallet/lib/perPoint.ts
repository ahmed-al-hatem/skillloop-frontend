/**
 * Display-only price of one point: "2000, 220, USD" → "0.091". At least the currency's own
 * decimals (2 for USD), at most 3. The backend still computes every real price.
 */
export function formatPerPoint(priceCents: number, points: number, currency: string) {
  if (points <= 0) return undefined;
  const digits =
    new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ?? 2;
  return new Intl.NumberFormat('en', {
    minimumFractionDigits: digits,
    maximumFractionDigits: Math.max(3, digits),
  }).format(priceCents / 10 ** digits / points);
}
