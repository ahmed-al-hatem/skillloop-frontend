import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import type { Me } from '@/features/auth';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Drawer } from '@/shared/components/ui/Drawer';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { PhoneInput } from '@/shared/components/ui/PhoneInput';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useToast } from '@/shared/hooks/useToast';
import { useUpdateMe } from '../api/account.queries';
import { ChangePasswordDialog } from './ChangePasswordDialog';
import { BIO_MAX, type UpdateMeRequest } from '../schemas/account.schema';
import { editProfileFormSchema, type EditProfileValues } from '../schemas/edit-profile.schema';

const FIELDS = ['fullName', 'city', 'bio', 'phone'] as const;

const toValues = (user: Me): EditProfileValues => ({
  fullName: user.fullName,
  city: user.city ?? '',
  bio: user.bio ?? '',
  phone: user.phone ?? '',
});

export type EditProfileDrawerProps = {
  user: Me;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * «تعديل المعلومات» (design `ProfileMe`): name, city, bio and phone, saved with `PATCH /me`
 * (only the changed fields). Closing with unsaved changes asks «تجاهل التغييرات؟».
 * Render it only while open, so each opening starts from the current profile.
 */
export function EditProfileDrawer({ user, open, onOpenChange }: EditProfileDrawerProps) {
  const toast = useToast();
  const updateMe = useUpdateMe();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [formError, setFormError] = useState<string>();
  const initial = toValues(user);
  const {
    register,
    control,
    handleSubmit,
    setError,

    formState: { errors, isDirty },
  } = useForm<EditProfileValues>({
    resolver: zodResolver(editProfileFormSchema(Boolean(user.phone) || user.hasPassword)),
    defaultValues: initial,
  });
  const bioLength = useWatch({ control, name: 'bio' }).length;

  const requestClose = () => {
    if (updateMe.isPending) return;
    if (isDirty) setConfirmDiscard(true);
    else onOpenChange(false);
  };

  const onSubmit = (values: EditProfileValues) => {
    setFormError(undefined);
    const body: UpdateMeRequest = {};
    if (values.fullName !== initial.fullName.trim()) body.fullName = values.fullName;
    if (values.city !== initial.city.trim()) body.city = values.city || null;
    if (values.bio !== initial.bio.trim()) body.bio = values.bio || null;
    if (values.phone && values.phone !== initial.phone) body.phone = values.phone;
    if (Object.keys(body).length === 0) {
      onOpenChange(false);
      return;
    }

    updateMe.mutate(body, {
      onSuccess: () => {
        toast.success('حُفظت التغييرات', { description: 'يظهر ملفك الآن بالمعلومات الجديدة.' });
        onOpenChange(false);
      },
      onError: (cause) => {
        const error = toApiError(cause);
        const invalid = FIELDS.filter((field) => error.fieldErrors[field]);
        if (error.code === 'PHONE_TAKEN' && !invalid.includes('phone')) invalid.push('phone');
        if (invalid.length === 0) {
          setFormError(error.message || 'تعذّر حفظ التغييرات. حاول مرة أخرى.');
          return;
        }
        invalid.forEach((field, i) => {
          const message =
            error.fieldErrors[field] ??
            (field === 'phone' ? 'هذا الرقم مسجّل لعضو آخر' : error.message);
          setError(field, { type: 'server', message }, { shouldFocus: i === 0 });
        });
      },
    });
  };

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}
        title="تعديل المعلومات"
        dismissible={!updateMe.isPending}
        footer={
          <>
            <Button variant="outline" onClick={requestClose} disabled={updateMe.isPending}>
              إلغاء
            </Button>
            <Button type="submit" form="edit-profile-form" isLoading={updateMe.isPending}>
              {updateMe.isPending ? 'جارٍ الحفظ…' : 'احفظ التغييرات'}
            </Button>
          </>
        }
      >
        <form
          id="edit-profile-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
        >
          {formError && (
            <p role="alert" className="rounded-lg bg-danger-muted px-3 py-2 text-sm text-danger">
              {formError}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-full-name">
              الاسم الكامل <span className="text-danger">*</span>
            </Label>
            <Input
              id="edit-full-name"
              autoComplete="name"
              className="bidi-plaintext"
              {...register('fullName')}
              error={errors.fullName?.message}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-email">
              البريد الإلكتروني
              {!user.emailVerified && (
                <span className="ms-2 rounded-full bg-warning-muted px-2 py-0.5 text-xs font-normal text-warning">
                  غير مفعّل
                </span>
              )}
            </Label>
            <Input
              id="edit-email"
              type="email"
              dir="ltr"
              value={user.email}
              readOnly
              disabled
              className="font-latin"
            />
            <p className="text-xs text-muted-foreground">لا يظهر لأحد غيرك.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-phone">
              رقم الهاتف
              {(user.phone || user.hasPassword) && <span className="text-danger"> *</span>}
            </Label>
            <Controller
              control={control}
              name="phone"
              render={({ field, fieldState }) => (
                <PhoneInput
                  {...field}
                  id="edit-phone"
                  aria-describedby="edit-phone-hint"
                  error={fieldState.error?.message}
                />
              )}
            />
            <p id="edit-phone-hint" className="text-xs text-muted-foreground">
              لا يظهر في ملفك العام. يراه فقط من تقبل حجزه.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-city">المدينة</Label>
            <Input
              id="edit-city"
              placeholder="مثل: عمّان"
              autoComplete="address-level2"
              className="bidi-plaintext"
              {...register('city')}
              error={errors.city?.message}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-bio">نبذة عنك</Label>
            <Textarea
              id="edit-bio"
              rows={4}
              invalid={Boolean(errors.bio)}
              aria-describedby="edit-bio-counter"
              className="bidi-plaintext"
              {...register('bio')}
            />
            <CharCounter
              id="edit-bio-counter"
              length={bioLength}
              max={BIO_MAX}
              hint="أول ما يقرؤه من يزور ملفك."
              error={errors.bio?.message}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">كلمة المرور</span>
            {user.hasPassword ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setChangingPassword(true)}
                disabled={updateMe.isPending}
                className="self-start"
              >
                تغيير كلمة المرور
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">تسجّل الدخول بحساب Google.</p>
            )}
          </div>
        </form>
      </Drawer>

      {changingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}

      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        risk="medium"
        iconTone="danger"
        confirmVariant="destructive"
        title="تجاهل التغييرات؟"
        description="لم تحفظ ما عدّلته. إن أغلقت الآن فلن يتغير ملفك."
        confirmLabel="تجاهل التغييرات"
        cancelLabel="متابعة التعديل"
        onConfirm={() => onOpenChange(false)}
      />
    </>
  );
}
