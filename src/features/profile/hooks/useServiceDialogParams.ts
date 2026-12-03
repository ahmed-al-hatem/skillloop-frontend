import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

/**
 * The service details dialog on the public profile, kept in the URL like on the skills page:
 * `?service=<id>` opens it and `&book=1` shows the booking step. So a reload, Back and a shared
 * link all reopen the same view, and the visitor stays on the profile.
 */
export function useServiceDialogParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const serviceId = searchParams.get('service') ?? undefined;
  const booking = searchParams.get('book') === '1';

  const update = useCallback(
    (changes: Record<string, string | undefined>, replace: boolean) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(changes)) {
            if (value === undefined) next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace, preventScrollReset: true },
      ),
    [setSearchParams],
  );

  /** A real link (not a click handler), so a service can open in a new tab or be shared. */
  const serviceHref = useCallback(
    (id: string) => {
      const next = new URLSearchParams(searchParams);
      next.set('service', id);
      next.delete('book');
      return `?${next}`;
    },
    [searchParams],
  );
  const close = useCallback(() => update({ service: undefined, book: undefined }, true), [update]);
  // Opening the booking step adds a history entry, so Back returns to the details.
  const openBooking = useCallback(() => update({ book: '1' }, false), [update]);
  const closeBooking = useCallback(() => update({ book: undefined }, true), [update]);

  return { serviceId, booking, serviceHref, close, openBooking, closeBooking };
}
