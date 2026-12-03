import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toApiError } from '@/shared/api/client';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Label } from '@/shared/components/ui/Label';
import { PasswordInput } from '@/shared/components/ui/PasswordInput';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useToast } from '@/shared/hooks/useToast';
import { useChangePassword } from '../api/account.queries';
import { ChangePasswordRequestSchema, type ChangePasswordRequest } from '../schemas/account.schema';

const FIELDS = ['currentPassword', 'newPassword', 'newPasswordConfirmation'] as const;

export type ChangePasswordDialogProps = {
  onClose: () => void;
};

/**
 * «تغيير كلمة المرور» (design `ProfileMe`): current, new (8–64, a letter and a number) and
 * repeat. A wrong current password (401 `INVALID_CREDENTIALS`) shows under its field and keeps
 * the member signed in. Render it only while open.
 */
export function ChangePasswordDialog({ onClose }: ChangePasswordDialogProps) {
  const toast = useToast();
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ChangePasswordRequest>({
    resolver: zodResolver(ChangePasswordRequestSchema),
    defaultValues: { currentPassword: '', newPassword: '', newPasswordConfirmation: '' },
  });

  const onSubmit = (values: ChangePasswordRequest) =>
    changePassword.mutate(values, {
      onSuccess: () => {
        toast.success('تغيّرت كلمة المرور', {
          description: 'استخدمها في المرة القادمة التي تسجّل فيها الدخول.',
        });
        onClose();
      },
      onError: (cause) => {
        const error = toApiError(cause);
        if (error.code === 'INVALID_CREDENTIALS') {
          setError(
            'currentPassword',
            { type: 'server', message: 'كلمة المرور الحالية غير صحيحة' },
            { shouldFocus: true },
          );
          return;
        }
        const invalid = FIELDS.filter((field) => error.fieldErrors[field]);
        if (invalid.length === 0) {
          toast.error('لم تتغير كلمة المرور', { description: error.message });
          return;
        }
        invalid.forEach((field, i) =>
          setError(
            field,
            { type: 'server', message: error.fieldErrors[field] },
            { shouldFocus: i === 0 },
          ),
        );
      },
    });

  const guard = useDiscardGuard({ isDirty: isDirty, isBusy: changePassword.isPending, onClose });

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => !open && guard.requestClose()}
        title="تغيير كلمة المرور"
        dismissible={!changePassword.isPending}
        footer={
          <>
            <Button
              variant="outline"
              onClick={guard.requestClose}
              disabled={changePassword.isPending}
            >
              إلغاء
            </Button>
            <Button type="submit" form="change-password-form" isLoading={changePassword.isPending}>
              غيّر كلمة المرور
            </Button>
          </>
        }
      >
        <form
          id="change-password-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pw-current">
              كلمة المرور الحالية <span className="text-danger">*</span>
            </Label>
            <PasswordInput
              id="pw-current"
              autoComplete="current-password"
              {...register('currentPassword')}
              error={errors.currentPassword?.message}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pw-new">
              كلمة المرور الجديدة <span className="text-danger">*</span>
            </Label>
            <PasswordInput
              id="pw-new"
              autoComplete="new-password"
              hint="8–64 حرفاً، فيها حرف لاتيني ورقم على الأقل."
              {...register('newPassword')}
              error={errors.newPassword?.message}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pw-repeat">
              أعد كتابة كلمة المرور الجديدة <span className="text-danger">*</span>
            </Label>
            <PasswordInput
              id="pw-repeat"
              autoComplete="new-password"
              {...register('newPasswordConfirmation')}
              error={errors.newPasswordConfirmation?.message}
            />
          </div>
        </form>
      </Dialog>
      <DiscardChangesDialog
        open={guard.confirmOpen}
        onOpenChange={guard.setConfirmOpen}
        onDiscard={guard.discard}
      />
    </>
  );
}
