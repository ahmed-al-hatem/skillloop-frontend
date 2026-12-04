import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ApiRequestError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Spinner } from '@/shared/components/ui/Spinner';
import { ROUTES } from '@/shared/constants/routes';
import { withNext } from '@/shared/lib/next';
import { tokenStorage } from '@/shared/lib/token-storage';
import { useCurrentUser, useVerifyEmail } from '../api/auth.queries';
import { authStrings, getAuthErrorMessage } from '../auth.strings';
import { WelcomePointsDialog } from '../components/WelcomePointsDialog';
import { markWelcomePending } from '../lib/welcomePending';
import type { VerifyEmailResponse } from '../schemas/auth.schema';

const strings = authStrings.verifyEmail;

type VerifyResult =
  | { status: 'pending' }
  | { status: 'success'; data: VerifyEmailResponse }
  | { status: 'error'; error: unknown };

const linkButtonClass =
  'inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * `/verify-email?token=ve_…` from the email link (`local-docs/api/email-links.md`, page 1).
 * Opens signed in or signed out. The token is read once, kept only in memory, removed from the
 * address bar and sent exactly once: it is single use, and StrictMode runs effects twice.
 */
export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [token] = useState(() => params.get('token') ?? '');
  const signedIn = Boolean(tokenStorage.get());
  const me = useCurrentUser();
  const { mutateAsync } = useVerifyEmail();
  const navigate = useNavigate();
  const [result, setResult] = useState<VerifyResult>({ status: 'pending' });
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const sent = useRef(false);

  // `mutateAsync` + local state, not the mutation's own state: StrictMode's unmount/remount
  // detaches the mutation observer, so a request started in the first effect run never
  // reports back through `useMutation`.
  const send = () => {
    setResult({ status: 'pending' });
    mutateAsync(token).then(
      (data) => {
        // Signed in to the verified account: the welcome gift opens on the home page, where the
        // coins can fly to the header balance. Otherwise it opens here.
        if (data.welcomePointsGranted !== null && signedIn && me.data?.id === data.user.id) {
          markWelcomePending(data.user.id);
          void navigate(ROUTES.home, { replace: true });
          return;
        }
        setResult({ status: 'success', data });
        setWelcomeOpen(data.welcomePointsGranted !== null);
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

  useEffect(() => {
    // Keeps the token out of browser history, screenshots and the Referer header.
    if (window.location.search) {
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
    if (!token || sent.current) return;
    sent.current = true;
    send();
    // Runs once on mount: the token never changes and must not be sent twice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
  } else if (result.status === 'success' || alreadyVerified) {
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
      <meta name="referrer" content="no-referrer" />
      {content}
      {result.status === 'success' && result.data.welcomePointsGranted !== null && (
        <WelcomePointsDialog
          open={welcomeOpen}
          onOpenChange={setWelcomeOpen}
          points={result.data.welcomePointsGranted}
        />
      )}
    </>
  );
}
