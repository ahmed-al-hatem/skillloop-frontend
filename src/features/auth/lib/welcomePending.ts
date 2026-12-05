const KEY = 'skillloop:welcome-pending';
/** The last member who got the gift here, so a second tab can't ask for it again. */
const SEEN_KEY = 'skillloop:welcome-seen';

/**
 * Remembers that a member just got the welcome points, so the home page shows the welcome gift
 * once (with the coins flying to the header balance): after verifying the email, or right after
 * registering when the account starts verified.
 */
export function markWelcomePending(userId: string) {
  try {
    if (window.localStorage.getItem(SEEN_KEY) === userId) return;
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
    const userId = window.localStorage.getItem(KEY);
    if (userId) window.localStorage.setItem(SEEN_KEY, userId);
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
