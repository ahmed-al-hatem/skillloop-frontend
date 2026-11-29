import { useQueryClient } from '@tanstack/react-query';
import { Navigate, useNavigate } from 'react-router';
import { Button } from '@/shared/components/ui/Button';
import { Ltr } from '@/shared/components/ui/Ltr';
import { ROUTES } from '@/shared/constants/routes';
import { meQueryKey, useCurrentUser, useLogout } from '../api/auth.queries';
import mailBadgeOnDarkUrl from '../assets/icons/badge-mail-on-dark.svg';
import mailBadgeOnLightUrl from '../assets/icons/badge-mail-on-light.svg';
import { authStrings } from '../auth.strings';
import { ResendVerificationButton } from '../components/ResendVerificationButton';

const strings = authStrings.checkEmail;

/**
 * `/check-email` (members, behind `RequireAuth`): replaces the Figma phone-OTP screen, since the
 * contract verifies the email by link. Register lands here; verified members are sent home.
 */
export function CheckEmailPage() {
  const me = useCurrentUser();
  const logout = useLogout();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // `RequireAuth` renders this page only once `me` has loaded.
  if (!me.data) return null;
  if (me.data.emailVerified) return <Navigate replace to={ROUTES.home} />;

  const { id, email, memberSince } = me.data;

  const switchAccount = () =>
    logout.mutate(undefined, {
      onSettled: () => void navigate(ROUTES.register, { replace: true }),
    });

  return (
    <>
      <title>{`${strings.title} · SkillLoop`}</title>
      <div className="flex flex-col items-center gap-6 text-center">
        <img src={mailBadgeOnDarkUrl} alt="" width={80} height={80} className="light:hidden" />
        <img
          src={mailBadgeOnLightUrl}
          alt=""
          width={80}
          height={80}
          className="hidden light:block"
        />

        <header className="flex flex-col gap-3">
          <h1 className="text-2xl font-bold">{strings.title}</h1>
          <p className="leading-relaxed text-muted-foreground">
            {strings.sentTo}
            {/* Own line: a long email in the middle of RTL text wraps badly on phones. */}
            <Ltr className="block font-medium break-all text-foreground">{email}</Ltr>
            {strings.validFor}
          </p>
        </header>

        <section className="flex w-full flex-col gap-3 rounded-lg border border-border p-4">
          <p className="font-medium">{strings.notReceived}</p>
          <p className="text-sm text-muted-foreground">{strings.spamHint}</p>
          <ResendVerificationButton
            userId={id}
            sentAt={memberSince}
            onAlreadyVerified={() => void queryClient.invalidateQueries({ queryKey: meQueryKey })}
          />
        </section>

        <Button variant="ghost" isLoading={logout.isPending} onClick={switchAccount}>
          {strings.otherAccount}
        </Button>
      </div>
    </>
  );
}
