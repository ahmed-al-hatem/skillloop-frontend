import { useState } from 'react';
import { toApiError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { useResendVerification } from '../api/auth.queries';
import { authStrings, getAuthErrorMessage } from '../auth.strings';
import { useResendCooldown } from '../hooks/useResendCooldown';

const strings = authStrings.checkEmail;

export type ResendVerificationButtonProps = {
  userId: string;
  /** When the sign-up email went out (`me.memberSince`): it starts the first cooldown. */
  sentAt?: string;
  /** 409 `ALREADY_EXISTS`: the email got verified meanwhile (e.g. on another device). */
  onAlreadyVerified: () => void;
};

/**
 * "Send a new link" with the one-a-minute cooldown (AUTH-03). The only place that calls
 * `POST /auth/resend-verification`, so the limits live in one component.
 */
export function ResendVerificationButton({
  userId,
  sentAt,
  onAlreadyVerified,
}: ResendVerificationButtonProps) {
  const resend = useResendVerification();
  const cooldown = useResendCooldown(userId, sentAt);
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const onClick = () => {
    setMessage(null);
    resend.mutate(undefined, {
      onSuccess: () => {
        cooldown.start();
        setMessage({ tone: 'success', text: strings.resent });
      },
      onError: (err) => {
        const error = toApiError(err);
        if (error.code === 'ALREADY_EXISTS') {
          onAlreadyVerified();
          return;
        }
        // The server says wait (once a minute, 5 a day): wait a full minute before trying again.
        if (error.code === 'RATE_LIMITED') cooldown.start();
        setMessage({ tone: 'danger', text: getAuthErrorMessage(error.code, error.message) });
      },
    });
  };

  const waiting = cooldown.secondsLeft > 0;

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        size="lg"
        className="w-full"
        isLoading={resend.isPending}
        disabled={waiting}
        onClick={onClick}
      >
        {waiting ? strings.resendIn(cooldown.secondsLeft) : strings.resend}
      </Button>
      {message && (
        <p
          role={message.tone === 'danger' ? 'alert' : 'status'}
          className={
            message.tone === 'danger'
              ? 'text-center text-sm text-danger'
              : 'text-center text-sm text-success'
          }
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
