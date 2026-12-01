import type { Me } from '@/features/auth';

/** What the member is missing before they can book (SRS: verified email AND a phone). */
export type MissingActivation = { email: boolean; phone: boolean };

/**
 * Which screen the booking step shows before anything is sent.
 * UX only: the backend checks all of it again on `POST /bookings` and has the final word.
 */
export type BookingEligibility =
  | { kind: 'ready' }
  | { kind: 'own' }
  | { kind: 'inactive'; missing: MissingActivation }
  | { kind: 'insufficient'; pointsAvailable: number; pointsNeeded: number };

export type BookingEligibilityInput = {
  me: Pick<Me, 'id' | 'emailVerified' | 'needsPhone'>;
  /** `GET /wallet` → `pointsAvailable`. */
  pointsAvailable: number;
  /** The service's fixed price. */
  pricePoints: number;
  providerId: string;
};

/** Same order as the backend checks: own service, account, then points. */
export function getBookingEligibility({
  me,
  pointsAvailable,
  pricePoints,
  providerId,
}: BookingEligibilityInput): BookingEligibility {
  if (me.id === providerId) return { kind: 'own' };
  if (!me.emailVerified || me.needsPhone) {
    return { kind: 'inactive', missing: { email: !me.emailVerified, phone: me.needsPhone } };
  }
  if (pointsAvailable < pricePoints) {
    // Display only (approved): the gap between two numbers the server sent.
    return { kind: 'insufficient', pointsAvailable, pointsNeeded: pricePoints - pointsAvailable };
  }
  return { kind: 'ready' };
}
