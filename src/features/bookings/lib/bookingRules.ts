/**
 * SRS setting `booking.pending_expiry_hours` (BOOK-04): the provider has this long to answer,
 * otherwise the booking is cancelled and the points return. Copy only; the real deadline of a
 * booking is its `expiresAt`.
 */
export const PROVIDER_ANSWER_HOURS = 48;
