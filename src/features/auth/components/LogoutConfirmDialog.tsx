import { useRef, useState, type ReactNode } from 'react';
import { Spinner } from '@/shared/components/ui/Spinner';
import { cn } from '@/shared/lib/cn';
import badgeOnDarkUrl from '../assets/icons/badge-logout-on-dark.svg';
import badgeOnLightUrl from '../assets/icons/badge-logout-on-light.svg';
import { authStrings } from '../auth.strings';
import { AuthModal } from './AuthModal';

const t = authStrings.logout;

const buttonClass =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-[12px] px-4 text-base font-bold transition-colors sm:flex-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50';

export type LogoutConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Defaults to the member text (account, points and bookings). */
  description?: ReactNode;
  /** Logs out. The dialog closes when it resolves and stays open for a retry when it rejects. */
  onConfirm: () => Promise<void>;
};

/**
 * The «تسجيل الخروج ؟» confirm (the Figma modal, at the smaller `confirm` size), for members
 * and admins. Focus starts on «إلغاء» (the filled
 * button), so Enter never logs out by accident. While logging out it cannot be closed.
 */
export function LogoutConfirmDialog({
  open,
  onOpenChange,
  description = t.description,
  onConfirm,
}: LogoutConfirmDialogProps) {
  const [pending, setPending] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  async function confirm() {
    setPending(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch {
      // The caller reports the error; the dialog stays open for a retry.
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthModal
      open={open}
      onOpenChange={onOpenChange}
      dismissible={!pending}
      initialFocusRef={cancelRef}
      variant="confirm"
      badge={{ light: badgeOnLightUrl, dark: badgeOnDarkUrl, width: 64, height: 59 }}
      title={t.title}
      description={<p>{description}</p>}
    >
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <button
          ref={cancelRef}
          type="button"
          disabled={pending}
          onClick={() => onOpenChange(false)}
          className={cn(buttonClass, 'bg-primary text-primary-foreground hover:bg-primary/90')}
        >
          {t.cancel}
        </button>
        <button
          type="button"
          disabled={pending}
          aria-busy={pending}
          onClick={() => void confirm()}
          className={cn(buttonClass, 'border border-primary text-primary hover:bg-primary/10')}
        >
          {pending && <Spinner className="size-4" />}
          {pending ? t.pending : t.confirm}
        </button>
      </div>
    </AuthModal>
  );
}
