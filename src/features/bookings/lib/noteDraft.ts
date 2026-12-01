/*
 * The booking note survives going back to the details, a login after an expired session, or
 * a trip to buy points (PAY-09: the member comes back and presses Confirm again).
 * sessionStorage can be unavailable (private mode, blocked storage): then nothing is kept.
 */

const key = (serviceId: string) => `skillloop.bookingNote.${serviceId}`;

export function readNoteDraft(serviceId: string): string {
  try {
    return window.sessionStorage.getItem(key(serviceId)) ?? '';
  } catch {
    return '';
  }
}

export function saveNoteDraft(serviceId: string, note: string) {
  try {
    if (note) window.sessionStorage.setItem(key(serviceId), note);
    else window.sessionStorage.removeItem(key(serviceId));
  } catch {
    // Storage unavailable: the draft just isn't kept.
  }
}

export function clearNoteDraft(serviceId: string) {
  saveNoteDraft(serviceId, '');
}
