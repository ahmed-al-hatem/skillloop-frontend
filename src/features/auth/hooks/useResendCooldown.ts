import { useCallback, useEffect, useState } from 'react';

/** `POST /auth/resend-verification` allows one email a minute (AUTH-03). */
export const RESEND_COOLDOWN_SECONDS = 60;

const storageKey = (userId: string) => `skillloop.resendUntil.${userId}`;

function readUntil(userId: string) {
  try {
    return Number(window.sessionStorage.getItem(storageKey(userId))) || 0;
  } catch {
    return 0;
  }
}

/**
 * Countdown before the next "send a new link". Kept in `sessionStorage` per member, so a reload
 * doesn't reset it. `startedAt` (e.g. `me.memberSince`) starts it when the sign-up email was
 * sent less than a minute ago, since that email counts toward the limit too.
 */
export function useResendCooldown(userId: string, startedAt?: string) {
  const [until, setUntil] = useState(() => {
    const fromStart = startedAt ? Date.parse(startedAt) + RESEND_COOLDOWN_SECONDS * 1000 : 0;
    return Math.max(readUntil(userId), fromStart);
  });
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = Math.max(0, Math.ceil((until - now) / 1000));

  // Tick once a second only while counting down.
  useEffect(() => {
    if (until <= Date.now()) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= until) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [until]);

  const start = useCallback(() => {
    const current = Date.now();
    const next = current + RESEND_COOLDOWN_SECONDS * 1000;
    try {
      window.sessionStorage.setItem(storageKey(userId), String(next));
    } catch {
      // Storage blocked: the countdown still runs until the next reload.
    }
    setNow(current);
    setUntil(next);
  }, [userId]);

  return { secondsLeft, start };
}
