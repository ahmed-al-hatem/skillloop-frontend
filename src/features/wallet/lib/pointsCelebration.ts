import { useSyncExternalStore } from 'react';

/** Coins flying from `source` (a rectangle on screen) to the header balance. */
export type PointsFlight = {
  id: number;
  source: DOMRect;
  /** Balance shown before the first coin lands. */
  from: number;
  /** Balance once every coin has landed (the backend's number). */
  to: number;
};

type State = {
  /** Balance the header shows instead of the real one, or `null` to show the real one. */
  shown: number | null;
  flight: PointsFlight | null;
};

let state: State = { shown: null, flight: null };
let nextId = 1;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Keeps the header on `value` (e.g. the balance before a gift) until a flight lands. */
export function holdShownPoints(value: number) {
  if (state.shown !== value) set({ shown: value });
}

/** Shows `value` in the header while coins land; `null` goes back to the real balance. */
export function setShownPoints(value: number | null) {
  if (state.shown !== value) set({ shown: value });
}

/** Coins in one flight, and seconds between two of them (shared with `CoinFlight`). */
export const FLIGHT_COINS = 12;
export const FLIGHT_STAGGER = 0.06;
/** Seconds a coin takes to get clear of its source. */
const LEAVE_SOURCE = 0.35;

/**
 * Sends coins from `source` to the header balance, counting it up from `from` to `to`.
 * Needs `PointsCelebrationHost` on the page (it is in `MainLayout`).
 * Returns the milliseconds until the last coin has left `source` (0 with reduced motion), so the
 * caller can keep the source on screen until then.
 */
export function celebratePoints({ source, from, to }: Omit<PointsFlight, 'id'>): number {
  set({ shown: from, flight: { id: nextId++, source, from, to } });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  return Math.round((FLIGHT_STAGGER * (FLIGHT_COINS - 1) + LEAVE_SOURCE) * 1000);
}

/** Called by the host when the last coin has landed. */
export function endPointsFlight() {
  set({ shown: null, flight: null });
}

/**
 * The running flight, or `null`. Re-renders only when a flight starts or ends, never while the
 * balance counts up: the flying coins must not re-render on every frame.
 */
export function usePointsFlight() {
  return useSyncExternalStore(subscribe, () => state.flight);
}

/**
 * The balance to display: the celebration's number while one runs, else the real one.
 * Re-renders only when that number changes.
 */
export function useShownPoints(actual: number) {
  return useSyncExternalStore(subscribe, () => state.shown) ?? actual;
}

/** Marks the element coins fly to (the header balance). */
export const POINTS_TARGET_ATTR = 'data-points-target';

/** Marks where coins land when the balance is hidden (the mobile menu button that shows it). */
export const POINTS_FALLBACK_ATTR = 'data-points-fallback';
