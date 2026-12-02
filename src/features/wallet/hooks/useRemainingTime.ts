import { useEffect, useState } from 'react';

/** Milliseconds left until `expiresAt`, ticking every second. 0 once it has passed. */
export function useRemainingTime(expiresAt: string | undefined) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!expiresAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  return expiresAt ? Math.max(0, Date.parse(expiresAt) - now) : 0;
}
