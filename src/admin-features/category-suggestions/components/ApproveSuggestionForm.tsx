import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toApiError } from '@/shared/api/client';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { useToast } from '@/shared/hooks/useToast';
import { suggestionKeys } from '../api/suggestions.keys';
import { useApproveSuggestion } from '../api/suggestions.queries';
import {
  ApproveSuggestionRequestSchema,
  type ApproveSuggestionRequest,
  type CategorySuggestion,
} from '../schemas/suggestion.schema';

export type ApproveSuggestionFormProps = {
  suggestion: CategorySuggestion;
  /** Offline: the form stays editable but cannot be sent. */
  disabled: boolean;
};

type Field = keyof ApproveSuggestionRequest;

const NAME_FIELDS = [
  { name: 'nameAr', label: 'الاسم بالعربية', dir: 'rtl' },
  { name: 'nameEn', label: 'الاسم بالإنجليزية', dir: 'ltr' },
] as const satisfies { name: Field; label: string; dir: string }[];

const POINT_FIELDS = [
  { name: 'baseRate', label: 'نقاط الساعة', hint: 'جلسة، مبتدئ' },
  { name: 'basePoints', label: 'نقاط التسليم', hint: 'عمل بسيط' },
  { name: 'minPoints', label: 'الحد الأدنى', hint: 'لأي خدمة' },
  { name: 'maxPoints', label: 'الحد الأعلى', hint: 'لأي خدمة' },
] as const satisfies { name: Field; label: string; hint: string }[];

const hasArabic = (text: string) => /[؀-ۿ]/.test(text);

/** Approve panel (medium friction): names + pricing for the new category, then a warning confirm. */
export function ApproveSuggestionForm({ suggestion, disabled }: ApproveSuggestionFormProps) {
  const approve = useApproveSuggestion();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [request, setRequest] = useState<ApproveSuggestionRequest | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const arabic = hasArabic(suggestion.name);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ApproveSuggestionRequest>({
    resolver: zodResolver(ApproveSuggestionRequestSchema),
    mode: 'onTouched',
    defaultValues: { nameAr: arabic ? suggestion.name : '', nameEn: arabic ? '' : suggestion.name },
  });
  const id = (field: Field) => `approve-${suggestion.id}-${field}`;

  const confirm = async () => {
    if (!request) return;
    try {
      await approve.mutateAsync({ id: suggestion.id, body: request });
      toast.success(`أُنشئ تصنيف «${request.nameAr}»`, {
        description: 'انتقلت إليه المهارات والخدمات المرتبطة بالاقتراح.',
      });
    } catch (err) {
      const error = toApiError(err);
      const fields = Object.entries(error.fieldErrors);
      if (error.code === 'INVALID_STATE_TRANSITION') {
        // Decided meanwhile by someone else: refresh the list, nothing to retry.
        toast.error('تم البت في هذا الاقتراح بالفعل', { description: error.message });
        void queryClient.invalidateQueries({ queryKey: suggestionKeys.lists() });
        return;
      }
      if (error.code === 'ALREADY_EXISTS') {
        setError('nameAr', { message: error.message }, { shouldFocus: true });
        return;
      }
      if (fields.length > 0) {
        // Close the dialog and show the backend's messages on the fields.
        for (const [field, message] of fields) {
          if (field in ApproveSuggestionRequestSchema.shape) setError(field as Field, { message });
        }
        return;
      }
      toast.error('تعذّر إنشاء التصنيف', { description: error.message });
      throw error;
    }
  };

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          setRequest(values);
          setConfirmOpen(true);
        })}
        className="flex flex-col gap-4 border-t pt-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {NAME_FIELDS.map((f) => (
            <div key={f.name} className="flex flex-col gap-1.5">
              <Label htmlFor={id(f.name)}>{f.label}</Label>
              <Input
                id={id(f.name)}
                dir={f.dir}
                error={errors[f.name]?.message}
                {...register(f.name)}
              />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={id('slug')}>معرّف الرابط</Label>
          <Input id={id('slug')} dir="ltr" error={errors.slug?.message} {...register('slug')} />
          <p className="text-xs text-muted-foreground">
            حروف إنجليزية صغيرة وأرقام وشرطات؛ لا يمكن تغييره لاحقاً.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {POINT_FIELDS.map((f) => (
            <div key={f.name} className="flex flex-col gap-1.5">
              <Label htmlFor={id(f.name)}>
                {f.label}
                <span className="block text-xs font-normal text-muted-foreground">{f.hint}</span>
              </Label>
              <Input
                id={id(f.name)}
                type="number"
                inputMode="numeric"
                min={1}
                dir="ltr"
                error={errors[f.name]?.message}
                {...register(f.name, { valueAsNumber: true })}
              />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-muted-foreground">
            ينشأ تصنيف جديد مفعّل، وتنتقل إليه المهارات والخدمات المرتبطة بالاقتراح.
          </p>
          <Button type="submit" disabled={disabled}>
            إنشاء التصنيف…
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        risk="medium"
        title={
          <>
            إنشاء تصنيف «<bdi>{request?.nameAr}</bdi>»؟
          </>
        }
        effect="سيُنشأ تصنيف جديد مفعّل بالأسماء والتسعير المدخلة، وتنتقل إليه المهارات والخدمات المصنفة «أخرى» بهذا الاقتراح."
        confirmLabel="إنشاء التصنيف"
        pendingLabel="جارٍ الإنشاء…"
        disabledReason={disabled ? 'لا يمكن إنشاء التصنيف دون اتصال بالإنترنت.' : undefined}
        isPending={approve.isPending}
        onConfirm={confirm}
      />
    </>
  );
}
