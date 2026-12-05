import { adminBookings } from '@/mocks/admin-bookings';
import { adminDisputes } from '@/mocks/admin-disputes';
import { categorySuggestions } from '@/mocks/category-suggestions';
import { MOCK_DAY, roster } from '@/mocks/people';
import { isMockServiceVisible, mockServices } from '@/mocks/services';
import { seededTransactions } from '@/mocks/transactions';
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

/** Today's overview, derived from the same fixtures as the admin tables. */
export function buildDashboardFixture(now = Date.now()): AdminDashboard {
  const bookingsByStatus: AdminDashboard['bookingsByStatus'] = {};
  const activeMembers = new Set<string>();
  let newBookings7d = 0;
  for (const { status, createdAt, receiver, provider } of adminBookings) {
    bookingsByStatus[status] = (bookingsByStatus[status] ?? 0) + 1;
    const age = now - Date.parse(createdAt);
    if (age <= 7 * MOCK_DAY) newBookings7d++;
    if (age <= 30 * MOCK_DAY) {
      activeMembers.add(receiver.id);
      activeMembers.add(provider.id);
    }
  }

  const holdings = Object.values(seededTransactions).map((history) => history[0]);
  const pointsHeldTotal = holdings.reduce(
    (sum, transaction) => sum + (transaction?.heldAfter ?? 0),
    0,
  );
  const pointsInCirculation = holdings.reduce(
    (sum, transaction) => sum + (transaction?.availableAfter ?? 0) + (transaction?.heldAfter ?? 0),
    0,
  );
  const activeMembers30d = activeMembers.size;
  const pointsPerActiveMember = activeMembers30d ? pointsInCirculation / activeMembers30d : 0;
  const pointsHeldRatio = pointsInCirculation ? (pointsHeldTotal / pointsInCirculation) * 100 : 0;

  const open = adminDisputes.filter(({ status }) => status === 'OPEN');
  const openDisputes = open.length;
  const oldestOpenDisputeAt = open.map(({ createdAt }) => createdAt).sort()[0] ?? null;
  const openDisputesOver48h = open.filter(
    ({ createdAt }) => now - Date.parse(createdAt) >= 48 * HOUR,
  ).length;
  const completed = bookingsByStatus.COMPLETED ?? 0;
  const finished = completed + (bookingsByStatus.CANCELLED ?? 0) + (bookingsByStatus.RESOLVED ?? 0);
  const completionRate = finished ? Math.round((completed / finished) * 100) : 0;

  return AdminDashboardSchema.parse({
    members: {
      total: roster.length,
      verified: roster.filter(({ emailVerified }) => emailVerified).length,
      suspended: roster.filter(({ suspended }) => suspended).length,
    },
    activeServices: mockServices.filter(isMockServiceVisible).length,
    bookingsByStatus,
    openDisputes,
    pendingSuggestions: categorySuggestions.filter(({ status }) => status === 'PENDING').length,
    pointsInCirculation,
    activeMembers30d,
    pointsPerActiveMember,
    completionRate,
    newBookings7d,
    pointsHeldTotal,
    pointsHeldRatio,
    inflationNote: 'زاد متوسط النقاط بعد شراء باقتين وترحيل أرصدة من برنامج التبادل المحلي.',
    trends: {
      activeMembers30d: buildTrend(now, activeMembers30d, 8, 'good', [11, 0.6, 14]),
      completionRate: buildTrend(now, completionRate, 3, 'good', [37, 0.25, 12]),
      newBookings7d: buildTrend(now, newBookings7d, 12, 'good', [53, 0.5, 22]),
      pointsInCirculation: buildTrend(now, pointsInCirculation, 5, 'neutral', [71, 0.35, 10]),
      pointsPerActiveMember: buildTrend(now, pointsPerActiveMember, 21, 'bad', [89, 0.9, 12]),
      openDisputes: buildTrend(now, openDisputes, -22, 'good', [97, -0.4, 26]),
    },
    openDisputesOver48h,
    oldestOpenDisputeAt,
    alerts: {
      lowCompletion: completionRate < 70,
      inflation: true,
      highHeldRatio: pointsHeldRatio >= 30,
      disputes: openDisputes > 0,
    },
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
