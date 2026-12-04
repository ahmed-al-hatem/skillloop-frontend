import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { LogoutConfirmDialog, useLogout } from '@/features/auth';
import { ROUTES } from '@/shared/constants/routes';

export type LogoutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** The Figma logout confirm for admins. Drops every admin query, logs out, then goes to login. */
export function LogoutDialog({ open, onOpenChange }: LogoutDialogProps) {
  const queryClient = useQueryClient();
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <LogoutConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      description="ستحتاج إلى تسجيل الدخول مجدداً للوصول إلى لوحة الإدارة. أي تغييرات غير محفوظة ستضيع."
      onConfirm={async () => {
        queryClient.removeQueries({ queryKey: ['admin'] });
        await logout.mutateAsync();
        void navigate(ROUTES.login, { replace: true });
      }}
    />
  );
}
