/** How many open disputes the overview lists (oldest first). */
export const OLDEST_DISPUTES_COUNT = 3;

/** The oldest open disputes: shared by the list card and the alert (one cached request). */
export const OLDEST_DISPUTES_PARAMS = {
  status: 'OPEN',
  page: 1,
  pageSize: OLDEST_DISPUTES_COUNT,
} as const;

/**
 * Column order of the bookings chart, as the design lays them out. The design's third column is
 * «قيد التنفيذ», which is not a status in the contract; `RESOLVED` takes that place.
 */
export const CHART_STATUS_ORDER = [
  'PENDING',
  'ACCEPTED',
  'RESOLVED',
  'DELIVERED',
  'COMPLETED',
  'DISPUTED',
  'CANCELLED',
  'DECLINED',
] as const;
