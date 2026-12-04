import { LogoutConfirmDialog, useLogout } from '@/features/auth';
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

/** The Figma logout confirm for a member (header menu, mobile menu and footer). */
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
    <LogoutConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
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
