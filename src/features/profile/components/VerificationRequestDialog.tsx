import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { toApiError } from '@/shared/api/client';
import { DiscardChangesDialog } from '@/shared/components/DiscardChangesDialog';
import { Button } from '@/shared/components/ui/Button';
import { CharCounter } from '@/shared/components/ui/CharCounter';
import { Dialog } from '@/shared/components/ui/Dialog';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { Textarea } from '@/shared/components/ui/Textarea';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useToast } from '@/shared/hooks/useToast';
import { useRequestVerification } from '../api/profile.queries';
import {
  CreateVerificationRequestSchema,
  MAX_PROOF_LINKS,
  VERIFICATION_NOTE_MAX,
  type CreateVerificationRequest,
} from '../schemas/profile.schema';
import { ProfileIcon } from './ProfileIcon';

const PLUS = 'M12 5v14M5 12h14';
const TRASH = 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3';

const ERRORS: Record<string, string> = {
  ALREADY_EXISTS: 'لديك طلب قيد المراجعة أو شارة فعّالة.',
  BADGE_REAPPLY_TOO_SOON: 'لم تنتهِ مدة الانتظار بعد. حدّثنا حالة طلبك.',
  EMAIL_NOT_VERIFIED: 'فعّل بريدك أولاً لتطلب الشارة.',
  PHONE_REQUIRED: 'أضف رقم هاتفك أولاً لتطلب الشارة.',
  RATE_LIMITED: 'طلبات كثيرة خلال وقت قصير. حاول بعد قليل.',
};

export type VerificationRequestDialogProps = {
  onClose: () => void;
};

/**
 * «اطلب شارة التوثيق» (design `ProfileMe`, VER-01): 1–5 proof links (name + https URL) and an
 * optional note for the admins. No ID photo in v1. Render it only while open.
 */
export function VerificationRequestDialog({ onClose }: VerificationRequestDialogProps) {
  const toast = useToast();
  const request = useRequestVerification();
  const [formError, setFormError] = useState<string>();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CreateVerificationRequest>({
    resolver: zodResolver(CreateVerificationRequestSchema),
    defaultValues: { links: [{ name: '', url: '' }], note: '' },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'links' });
  const noteLength = useWatch({ control, name: 'note' })?.length ?? 0;

  const onSubmit = (values: CreateVerificationRequest) => {
    setFormError(undefined);
    request.mutate(
      { links: values.links, note: values.note || undefined },
      {
        onSuccess: () => {
          toast.success('أُرسل طلب التوثيق', { description: 'يصلك بريد عند القرار.' });
          onClose();
        },
        // For ALREADY_EXISTS / BADGE_REAPPLY_TOO_SOON the hook also refetches the badge status.
        onError: (cause) => {
          const error = toApiError(cause);
          setFormError(ERRORS[error.code] ?? error.message);
        },
      },
    );
  };

  const guard = useDiscardGuard({ isDirty: isDirty, isBusy: request.isPending, onClose });

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => !open && guard.requestClose()}
        title="اطلب شارة التوثيق"
        description="أرسل من 1 إلى 5 روابط تثبت خبرتك. يراجعها فريق المنصة ويصلك بريد عند القرار."
        dismissible={!request.isPending}
        footer={
          <>
            <Button variant="outline" onClick={guard.requestClose} disabled={request.isPending}>
              إلغاء
            </Button>
            <Button type="submit" form="verification-form" isLoading={request.isPending}>
              أرسل الطلب
            </Button>
          </>
        }
      >
        <form
          id="verification-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
        >
          {formError && (
            <p role="alert" className="rounded-lg bg-danger-muted px-3 py-2 text-sm text-danger">
              {formError}
            </p>
          )}

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-semibold">
              روابط الإثبات{' '}
              <bdi dir="ltr" className="font-latin text-muted-foreground">
                ({fields.length} / {MAX_PROOF_LINKS})
              </bdi>
            </legend>
            {fields.map((field, i) => (
              <div key={field.id} className="flex items-start gap-2">
                <div className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                  <div className="flex flex-col gap-1">
                    <Label htmlFor={`proof-name-${i}`} className="sr-only">
                      اسم الرابط {i + 1}
                    </Label>
                    <Input
                      id={`proof-name-${i}`}
                      placeholder="مثل LinkedIn"
                      {...register(`links.${i}.name`)}
                      error={errors.links?.[i]?.name?.message}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label htmlFor={`proof-url-${i}`} className="sr-only">
                      الرابط {i + 1}
                    </Label>
                    <Input
                      id={`proof-url-${i}`}
                      type="url"
                      dir="ltr"
                      placeholder="https://"
                      {...register(`links.${i}.url`)}
                      error={errors.links?.[i]?.url?.message}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  disabled={fields.length === 1}
                  aria-label={`إزالة الرابط ${i + 1}`}
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-danger-muted hover:text-danger disabled:pointer-events-none disabled:opacity-40"
                >
                  <ProfileIcon d={TRASH} />
                </button>
              </div>
            ))}
            {errors.links?.root?.message && (
              <p className="text-sm text-danger">{errors.links.root.message}</p>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => append({ name: '', url: '' })}
              disabled={fields.length >= MAX_PROOF_LINKS}
              className="self-start text-primary"
            >
              <ProfileIcon d={PLUS} />
              رابط آخر
            </Button>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="verification-note">ملاحظة للإدارة (اختيارية)</Label>
            <Textarea
              id="verification-note"
              rows={3}
              placeholder="أي سياق يساعد الفريق في المراجعة"
              invalid={Boolean(errors.note)}
              aria-describedby="verification-note-counter"
              className="bidi-plaintext"
              {...register('note')}
            />
            <CharCounter
              id="verification-note-counter"
              length={noteLength}
              max={VERIFICATION_NOTE_MAX}
              error={errors.note?.message}
            />
          </div>

          <p className="text-xs text-muted-foreground">لا نطلب صورة هوية في هذه النسخة.</p>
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
