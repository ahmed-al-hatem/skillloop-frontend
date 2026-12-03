import { Link } from 'react-router';
import { useResendVerification } from '@/features/auth';
import { Button } from '@/shared/components/ui/Button';
import { ROUTES } from '@/shared/constants/routes';
import { useToast } from '@/shared/hooks/useToast';

export type AccountIncompleteNoticeProps = {
  needEmail: boolean;
  needPhone: boolean;
};

/** Buying needs a verified email and a phone (`EMAIL_NOT_VERIFIED` / `PHONE_REQUIRED`). */
export function AccountIncompleteNotice({ needEmail, needPhone }: AccountIncompleteNoticeProps) {
  const resend = useResendVerification();
  const toast = useToast();

  function sendLink() {
    resend.mutate(undefined, {
      onSuccess: () =>
        toast.success('أرسلنا رابط التفعيل إلى بريدك', {
          description: 'افتحه ثم ارجع لإكمال الشراء.',
        }),
      onError: () => toast.error('تعذّر إرسال رابط التفعيل، حاول مرة أخرى.'),
    });
  }

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/30 bg-warning-muted px-5 py-4"
    >
      <span className="flex flex-col gap-0.5">
        <b className="text-sm">أكمل حسابك لتتمكن من الشراء</b>
        <span className="text-[13px] text-foreground/80">
          {needEmail && needPhone
            ? 'نحتاج بريداً مفعّلاً ورقم هاتف.'
            : needEmail
              ? 'نحتاج بريداً مفعّلاً.'
              : 'نحتاج رقم هاتف.'}
        </span>
      </span>
      <span className="flex flex-wrap gap-2">
        {needEmail && (
          <Button size="sm" variant="outline" isLoading={resend.isPending} onClick={sendLink}>
            فعّل بريدك
          </Button>
        )}
        {needPhone && (
          <Link
            to={ROUTES.addPhone}
            className="inline-flex h-9 items-center rounded-lg border border-input bg-background px-4 text-sm font-medium hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            أضف رقمك
          </Link>
        )}
      </span>
    </div>
  );
}
