import { useSyncExternalStore } from 'react';

/**
 * Bookings I delivered as the provider, watched for a while in case the requester confirms soon:
 * the points then arrive in my balance, and `BookingPayoutHost` sends the coins. Kept in memory
 * only; after the watch ends (or a reload) the payout simply shows in the wallet.
 */
const WATCH_MS = 3 * 60_000;

let watched = new Map<string, number>();
let ids: string[] = [];
const listeners = new Set<() => void>();

function emit() {
  ids = [...watched.keys()];
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Starts watching a booking I just delivered. */
export function watchPayout(bookingId: string) {
  watched = new Map(watched).set(bookingId, Date.now() + WATCH_MS);
  emit();
}

export function stopPayoutWatch(bookingId: string) {
  if (!watched.has(bookingId)) return;
  watched = new Map(watched);
  watched.delete(bookingId);
  emit();
}

/** Stops every watch: the member signed out, so their deliveries are no longer theirs to poll. */
export function stopAllPayoutWatches() {
  if (watched.size === 0) return;
  watched = new Map();
  emit();
}

/** When the watch of this booking ends (ms timestamp), or 0 if it isn't watched. */
export function payoutWatchEnd(bookingId: string) {
  return watched.get(bookingId) ?? 0;
}

/** The watched booking ids. */
export function usePayoutWatches() {
  return useSyncExternalStore(subscribe, () => ids);
}
