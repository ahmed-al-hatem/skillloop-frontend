import { AdminDashboardSchema, type AdminDashboard } from '../schemas/dashboard.schema';

const HOUR = 60 * 60 * 1000;

const TREND_DAYS = 30;

/**
 * The design's sparkline: a seeded random walk with a slope, scaled so that the last day equals
 * today's number. Same seeds as the Home artboard, so the shapes match it.
 */
function buildTrend(
  now: number,
  today: number,
  changePercent: number,
  sentiment: 'good' | 'bad' | 'neutral',
  [seed, slope, volatility]: [number, number, number],
) {
  let state = seed;
  const walk = Array.from({ length: TREND_DAYS }, (_, day) => {
    state = (state * 9301 + 49297) % 233280;
    return 50 + slope * day + (state / 233280 - 0.5) * volatility;
  });
  const last = walk[TREND_DAYS - 1] ?? 1;
  return {
    changePercent,
    sentiment,
    points: walk.map((step, day) => ({
      date: new Date(now - (TREND_DAYS - 1 - day) * 24 * HOUR).toISOString().slice(0, 10),
      value: (today * step) / last,
    })),
  };
}

/**
 * A busy day: numbers match the design (82% completion, 7 open disputes, 3 over 48h, oldest 61h).
 * Parsed with the schema so the fixture can never drift from it.
 */
export function buildDashboardFixture(now = Date.now()): AdminDashboard {
  return AdminDashboardSchema.parse({
    members: { total: 2140, verified: 1010, suspended: 3 },
    activeServices: 860,
    bookingsByStatus: {
      PENDING: 42,
      ACCEPTED: 31,
      RESOLVED: 58,
      DELIVERED: 19,
      COMPLETED: 412,
      DISPUTED: 7,
      CANCELLED: 36,
      DECLINED: 14,
    },
    openDisputes: 7,
    pendingSuggestions: 12,
    pointsInCirculation: 46920,
    activeMembers30d: 1284,
    pointsPerActiveMember: 36.5,
    completionRate: 82,
    newBookings7d: 96,
    pointsHeldTotal: 9380,
    pointsHeldRatio: 20,
    inflationNote: 'حد التنبيه سيتغيّر: المجاني للعضو الجديد 330 بدل 60',
    trends: {
      activeMembers30d: buildTrend(now, 1284, 8, 'good', [11, 0.6, 14]),
      completionRate: buildTrend(now, 82, 3, 'good', [37, 0.25, 12]),
      newBookings7d: buildTrend(now, 96, 12, 'good', [53, 0.5, 22]),
      pointsInCirculation: buildTrend(now, 46920, 5, 'neutral', [71, 0.35, 10]),
      pointsPerActiveMember: buildTrend(now, 36.5, 21, 'bad', [89, 0.9, 12]),
      openDisputes: buildTrend(now, 7, -22, 'good', [97, -0.4, 26]),
    },
    openDisputesOver48h: 3,
    oldestOpenDisputeAt: new Date(now - 61 * HOUR).toISOString(),
    alerts: { lowCompletion: false, inflation: true, highHeldRatio: false, disputes: true },
    generatedAt: new Date(now).toISOString(),
  });
}

/** A brand-new platform (`?__mock=empty`): every count is zero, nothing needs attention. */
export function buildEmptyDashboardFixture(now = Date.now()): AdminDashboard {
  return AdminDashboardSchema.parse({
    members: { total: 0, verified: 0, suspended: 0 },
    activeServices: 0,
    bookingsByStatus: {},
    openDisputes: 0,
    pendingSuggestions: 0,
    pointsInCirculation: 0,
    activeMembers30d: 0,
    pointsPerActiveMember: 0,
    completionRate: 0,
    newBookings7d: 0,
    pointsHeldTotal: 0,
    openDisputesOver48h: 0,
    oldestOpenDisputeAt: null,
    alerts: { lowCompletion: false, inflation: false, highHeldRatio: false, disputes: false },
    generatedAt: new Date(now).toISOString(),
  });
}
