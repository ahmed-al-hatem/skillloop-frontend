import type { Payment } from '../schemas/payment.schema';

const KEY = 'skillloop:celebrated-payments';
/** Only a purchase paid this recently gets its coins (not an old one opened from the history). */
const FRESH_MS = 15 * 60_000;
/** How many celebrated payments are remembered. */
const KEEP = 20;

function read(): string[] {
  try {
    const list: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Whether this paid purchase should get its coins now, and if so marks it as done: once per
 * payment (across reloads), and only right after it was paid.
 */
export function claimPaidCelebration(payment: Payment): boolean {
  if (payment.status !== 'PAID' || !payment.paidAt) return false;
  if (Date.now() - Date.parse(payment.paidAt) > FRESH_MS) return false;
  const done = read();
  if (done.includes(payment.id)) return false;
  try {
    window.localStorage.setItem(KEY, JSON.stringify([payment.id, ...done].slice(0, KEEP)));
  } catch {
    // Storage blocked: the coins may show again on a reload, nothing worse.
  }
  return true;
}
