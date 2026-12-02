import { useState } from 'react';
import { toApiError } from '@/shared/api/client';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import { useResendVerification } from '../api/auth.queries';
import { authStrings, getAuthErrorMessage } from '../auth.strings';
import { useResendCooldown } from '../hooks/useResendCooldown';

const strings = authStrings.resendHelp;

export type ResendVerificationPanelProps = {
  userId: string;
  /** When the sign-up email went out (`me.memberSince`): it starts the first cooldown. */
  sentAt?: string;
  /** 409 `ALREADY_EXISTS`: the email got verified meanwhile (e.g. on another device). */
  onAlreadyVerified: () => void;
  /** «تعديل»: start over with another email (logs out, then register). */
  onEdit: () => void;
  editPending?: boolean;
};

/**
 * The Figma resend box: countdown, «تعديل» and «إعادة إرسال الرابط», with the one-a-minute
 * cooldown (AUTH-03). The only place that calls `POST /auth/resend-verification`, so the limits
 * live in one component.
 */
export function ResendVerificationPanel({
  userId,
  sentAt,
  onAlreadyVerified,
  onEdit,
  editPending,
}: ResendVerificationPanelProps) {
  const resend = useResendVerification();
  const cooldown = useResendCooldown(userId, sentAt);
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const onClick = () => {
    setMessage(null);
    resend.mutate(undefined, {
      onSuccess: () => {
        cooldown.start();
        setMessage({ tone: 'success', text: authStrings.checkEmail.resent });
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
    <div className="flex w-full flex-col gap-2 rounded-xl bg-band p-3">
      <p className="text-lg leading-6" aria-live="polite">
        {waiting ? strings.resendIn(cooldown.secondsLeft) : strings.ready}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="lg"
          className="w-[142px] shrink-0 rounded-[14px] border-primary bg-transparent font-bold text-primary"
          isLoading={editPending}
          onClick={onEdit}
        >
          {strings.edit}
        </Button>
        <Button
          size="lg"
          className="flex-1 rounded-[14px] font-bold"
          isLoading={resend.isPending}
          disabled={waiting}
          onClick={onClick}
        >
          {strings.resend}
        </Button>
      </div>
      {message ? (
        <p
          role={message.tone === 'danger' ? 'alert' : 'status'}
          className={cn('text-sm', message.tone === 'danger' ? 'text-danger' : 'text-success')}
        >
          {message.text}
        </p>
      ) : (
        <p className="text-muted-foreground">{strings.timerHint}</p>
      )}
    </div>
  );
}
