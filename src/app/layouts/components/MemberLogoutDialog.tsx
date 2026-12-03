import { useLogout } from '@/features/auth';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { ROUTES } from '@/shared/constants/routes';
import { useToast } from '@/shared/hooks/useToast';
import { useLogoutToHome } from '../hooks/useLogoutToHome';

export type MemberLogoutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs after a successful logout (e.g. to close the mobile menu). */
  onLoggedOut?: () => void;
  /**
   * Reload the whole page on the home route instead of navigating in the app. For the footer:
   * components already on screen (like the header) would keep showing the old member.
   */
  fullReload?: boolean;
};

/** Medium-friction confirm before a member logs out (header menu, mobile menu and footer). */
export function MemberLogoutDialog({
  open,
  onOpenChange,
  onLoggedOut,
  fullReload = false,
}: MemberLogoutDialogProps) {
  const logoutToHome = useLogoutToHome();
  const logout = useLogout();
  const toast = useToast();

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      risk="medium"
      title="تسجيل الخروج؟"
      description="ستحتاج إلى تسجيل الدخول مجدداً للوصول إلى حسابك ونقاطك وحجوزاتك."
      confirmLabel="تسجيل الخروج"
      pendingLabel="جارٍ تسجيل الخروج…"
      cancelLabel="البقاء في الحساب"
      onConfirm={async () => {
        try {
          if (fullReload) {
            await logout.mutateAsync();
            window.location.assign(ROUTES.home);
          } else {
            await logoutToHome();
          }
        } catch (error) {
          toast.error('تعذّر تسجيل الخروج', { description: 'حاول مرة أخرى.' });
          throw error;
        }
        onLoggedOut?.();
      }}
    />
  );
}
