import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { ApiRequestError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Spinner } from '@/shared/components/ui/Spinner';
import { ROUTES } from '@/shared/constants/routes';
import { withNext } from '@/shared/lib/next';
import { tokenStorage } from '@/shared/lib/token-storage';
import { getMe } from '../api/auth.api';
import { meQueryKey, useCurrentUser, useVerifyEmail } from '../api/auth.queries';
import { authStrings, getAuthErrorMessage } from '../auth.strings';
import { useEnterVerifiedHome } from '../hooks/useEnterVerifiedHome';
import { markWelcomePending } from '../lib/welcomePending';

const strings = authStrings.verifyEmail;

type VerifyResult =
  { status: 'pending' } | { status: 'success' } | { status: 'error'; error: unknown };

const linkButtonClass =
  'inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * `/verify-email?token=ve_…` from the email link (`local-docs/api/email-links.md`, page 1).
 * Opens signed in or signed out. The token is read once, kept only in memory, removed from the
 * address bar and sent exactly once: it is single use, and StrictMode runs effects twice.
 * Signed in to the verified account, it goes straight home. The welcome gift opens there, never
 * here; opened signed out, it waits for the member's next visit to the home page.
 */
export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [token] = useState(() => params.get('token') ?? '');
  const signedIn = Boolean(tokenStorage.get());
  const me = useCurrentUser();
  const { mutateAsync } = useVerifyEmail();
  const queryClient = useQueryClient();
  const enterHome = useEnterVerifiedHome();
  const [result, setResult] = useState<VerifyResult>({ status: 'pending' });
  const sent = useRef(false);

  // `mutateAsync` + local state, not the mutation's own state: StrictMode's unmount/remount
  // detaches the mutation observer, so a request started in the first effect run never
  // reports back through `useMutation`.
  const send = () => {
    setResult({ status: 'pending' });
    mutateAsync(token).then(
      async (data) => {
        const welcome = data.welcomePointsGranted !== null;
        // Asked now, not read from `me`: on a fresh page load it hasn't arrived yet when this
        // callback is created.
        const current = signedIn
          ? await queryClient
              .ensureQueryData({ queryKey: meQueryKey, queryFn: getMe })
              .catch(() => undefined)
          : undefined;
        if (current?.id === data.user.id) {
          enterHome(data.user, { welcome });
          return;
        }
        if (welcome) markWelcomePending(data.user.id);
        setResult({ status: 'success' });
      },
      (error: unknown) => {
        setResult({ status: 'error', error });
        // The link may have been used in another tab: re-read `me` before deciding.
        if (signedIn && error instanceof ApiRequestError && error.code === 'INVALID_TOKEN') {
          void me.refetch();
        }
      },
    );
  };

  const verifyOnce = useEffectEvent(() => {
    // Keeps the token out of browser history, screenshots and the Referer header.
    if (window.location.search) {
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
    if (!token || sent.current) return;
    sent.current = true;
    send();
  });
  // Runs once on mount: the token never changes and must not be sent twice.
  useEffect(() => verifyOnce(), []);

  const apiError =
    result.status === 'error' && result.error instanceof ApiRequestError ? result.error : undefined;
  const linkUsed = apiError?.code === 'INVALID_TOKEN';
  const malformed = apiError?.status === 400 || Boolean(apiError?.fieldErrors.token);
  // Opening the link twice while signed in to the verified account counts as success.
  const alreadyVerified = linkUsed && signedIn && me.data?.emailVerified === true;

  let content;
  if (!token || malformed) {
    content = (
      <section className="flex flex-col items-center gap-4">
        <h1 className="sr-only">{strings.missingTitle}</h1>
        <ErrorState title={strings.missingTitle} message={strings.missingToken} className="p-0" />
        <Link
          to={signedIn ? ROUTES.checkEmail : withNext(ROUTES.login, ROUTES.checkEmail)}
          className={linkButtonClass}
        >
          {signedIn ? strings.requestNewLink : strings.login}
        </Link>
      </section>
    );
  } else if (result.status === 'pending' || (linkUsed && me.isFetching)) {
    content = (
      <section className="flex flex-col items-center gap-4 py-8 text-center">
        <Spinner className="size-10 text-primary" label={strings.verifying} />
        <h1 className="text-lg font-semibold">{strings.verifying}</h1>
      </section>
    );
  } else if (alreadyVerified) {
    content = <Navigate replace to={ROUTES.home} />;
  } else if (result.status === 'success') {
    content = (
      <section className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-success-muted text-success">
          <svg
            aria-hidden="true"
            className="size-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 5 5 9-10" />
          </svg>
        </span>
        <h1 role="status" className="text-2xl font-bold">
          {strings.successTitle}
        </h1>
        <p className="text-muted-foreground">
          {signedIn ? strings.successSignedIn : strings.successGuest}
        </p>
        <Link to={signedIn ? ROUTES.home : ROUTES.login} className={linkButtonClass}>
          {signedIn ? strings.continue : strings.login}
        </Link>
      </section>
    );
  } else if (linkUsed) {
    content = (
      <section className="flex flex-col items-center gap-4">
        <h1 className="sr-only">{strings.invalidTitle}</h1>
        <ErrorState
          title={strings.invalidTitle}
          message={signedIn ? strings.invalidSignedIn : strings.invalidGuest}
          className="p-0"
        />
        <Link
          to={signedIn ? ROUTES.checkEmail : withNext(ROUTES.login, ROUTES.checkEmail)}
          className={linkButtonClass}
        >
          {signedIn ? strings.requestNewLink : strings.login}
        </Link>
      </section>
    );
  } else {
    // Network or server error: the token was not spent, so trying again is safe.
    content = (
      <section className="flex flex-col items-center">
        <h1 className="sr-only">{strings.failedTitle}</h1>
        <ErrorState
          title={strings.failedTitle}
          message={getAuthErrorMessage(apiError?.code ?? '')}
          onRetry={send}
          className="p-0"
        />
      </section>
    );
  }

  return (
    <>
      <title>{`${strings.pageTitle} · SkillLoop`}</title>
      <meta name="referrer" content="no-referrer" />
      {content}
    </>
  );
}
