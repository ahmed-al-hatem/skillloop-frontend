import type { Service } from '@/features/services';

/* Pricing (SRS 3.3, 3.4). Every seed category starts with the same factors (SRS 6.4). */
export const CATEGORY_PRICING = { baseRate: 80, basePoints: 120, minPoints: 60, maxPoints: 500 };
const LEVEL = { BEGINNER: 1, INTERMEDIATE: 1.25, EXPERT: 1.5 } as const;
const COMPLEXITY = { SIMPLE: 1, MEDIUM: 1.3, COMPLEX: 1.6 } as const;

export type PricingFields = Pick<Service, 'type' | 'durationMinutes' | 'level' | 'complexity'>;

export function mockPriceQuote({ type, durationMinutes, level, complexity }: PricingFields) {
  const raw =
    type === 'SESSION'
      ? ((durationMinutes ?? 60) / 60) * CATEGORY_PRICING.baseRate * LEVEL[level ?? 'BEGINNER']
      : CATEGORY_PRICING.basePoints * COMPLEXITY[complexity ?? 'SIMPLE'];
  const clamp = (n: number) =>
    Math.min(Math.max(n, CATEGORY_PRICING.minPoints), CATEGORY_PRICING.maxPoints);
  const suggested = clamp(Math.round(raw / 5) * 5);
  return {
    suggested,
    minAllowed: Math.max(Math.ceil(suggested * 0.8), CATEGORY_PRICING.minPoints),
    maxAllowed: Math.min(Math.floor(suggested * 1.2), CATEGORY_PRICING.maxPoints),
    categoryMin: CATEGORY_PRICING.minPoints,
    categoryMax: CATEGORY_PRICING.maxPoints,
  };
}
