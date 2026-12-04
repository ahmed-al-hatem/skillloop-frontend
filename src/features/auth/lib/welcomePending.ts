const KEY = 'skillloop:welcome-pending';

/**
 * Remembers that a member just got the welcome points, so the home page shows the welcome gift
 * once (with the coins flying to the header balance). Today: right after registering, while the
 * backend skips email verification. Later: right after verifying the email.
 */
export function markWelcomePending(userId: string) {
  try {
    window.localStorage.setItem(KEY, userId);
  } catch {
    // Storage blocked: the gift is simply not shown.
  }
}

/** The member id waiting for the welcome gift, if any. */
export function readWelcomePending(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearWelcomePending() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
