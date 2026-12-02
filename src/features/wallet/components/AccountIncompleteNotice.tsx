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
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warning-muted px-4 py-3"
    >
      <b className="text-sm">أكمل حسابك لتتمكن من الشراء</b>
      <span className="flex flex-wrap gap-2">
        {needEmail && (
          <Button size="sm" variant="outline" isLoading={resend.isPending} onClick={sendLink}>
            فعّل بريدك
          </Button>
        )}
        {needPhone && (
          <Link
            to={ROUTES.addPhone}
            className="inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-accent"
          >
            أضف رقمك
          </Link>
        )}
      </span>
    </div>
  );
}
