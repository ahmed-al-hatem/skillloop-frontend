import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import { useCurrentUser } from '../api/auth.queries';
import { authStrings } from '../auth.strings';

const { banner } = authStrings;

/**
 * Band under the site header while the logged-in member can't create services or book yet
 * (SRS §4.6 item 8): unverified email first, then a missing phone (Google sign-ups).
 * Renders nothing for guests, while `me` loads, or when the account is complete.
 * Not dismissible on purpose: it blocks booking. It only links to the fix pages; the resend
 * button and its cooldown live on the check-email page alone.
 */
export function AccountStatusBanner() {
  const { data: me } = useCurrentUser();
  if (!me) return null;

  const status = !me.emailVerified
    ? ({
        tone: 'warning',
        message: banner.verifyEmail,
        action: banner.verifyEmailAction,
        to: ROUTES.checkEmail,
      } as const)
    : me.needsPhone
      ? ({
          tone: 'info',
          message: banner.addPhone,
          action: banner.addPhoneAction,
          to: ROUTES.addPhone,
        } as const)
      : null;
  if (!status) return null;

  const isWarning = status.tone === 'warning';

  return (
    <div
      role="status"
      className={cn(
        'border-b text-foreground',
        isWarning ? 'border-warning/30 bg-warning-muted' : 'border-info/30 bg-info-muted',
      )}
    >
      <div className="mx-auto flex max-w-[1440px] items-start gap-2.5 px-4 py-2.5 text-sm sm:items-center sm:px-6 lg:px-10 xl:px-[121px]">
        <svg
          aria-hidden="true"
          className={cn('mt-0.5 size-5 shrink-0 sm:mt-0', isWarning ? 'text-warning' : 'text-info')}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isWarning ? (
            <path d="M4 6h16v12H4zM4 7l8 6 8-6" />
          ) : (
            <path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" />
          )}
        </svg>
        <p className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <span>{status.message}</span>
          <Link
            to={status.to}
            className={cn(
              'font-bold underline underline-offset-4 hover:no-underline',
              isWarning ? 'text-warning' : 'text-info',
            )}
          >
            {status.action}
          </Link>
        </p>
      </div>
    </div>
  );
}
