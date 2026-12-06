import { useId, useState, type ReactNode, type Ref } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import { ConfirmReasonField } from './ConfirmReasonField';
import { ConfirmWarningIcon } from './ConfirmWarningIcon';
import { ConfirmWordField } from './ConfirmWordField';
import {
  buildConfirmSchema,
  DEFAULT_REASON_MAX,
  DEFAULT_REASON_MIN,
  type ConfirmFormValues,
  type ConfirmReasonOptions,
} from './confirmDialogSchema';

export type ConfirmDialogPayload = {
  /** The trimmed reason, when the dialog asks for one. */
  reason?: string;
};

export type ConfirmDialogFormProps = {
  risk: 'medium' | 'high';
  /** What happens, in a tinted callout (e.g. "<b>لا يمكن التراجع.</b> تختفي الخدمة…"). */
  effect?: ReactNode;
  /** Ask for a required reason (with min/max and a counter). It is passed to `onConfirm`. */
  reason?: ConfirmReasonOptions;
  /** Word the user must type to enable confirm, e.g. "أرشفة" or the member's name. */
  confirmWord?: string;
  /** Text before the word. Defaults to "للتأكيد اكتب كلمة". */
  confirmWordLabel?: ReactNode;
  /** Label of a checkbox the user must tick, e.g. "أفهم أن هذا القرار نهائي…". */
  acknowledge?: ReactNode;
  confirmLabel: ReactNode;
  /** Shown on the confirm button while pending, e.g. "جارٍ الأرشفة…". */
  pendingLabel?: ReactNode;
  cancelLabel: ReactNode;
  /** Ref to the cancel button, so the dialog can focus it first (never the confirm button). */
  cancelRef?: Ref<HTMLButtonElement>;
  confirmVariant: 'primary' | 'destructive';
  isPending: boolean;
  /** Disables confirm and shows this text, e.g. "لا يمكن الأرشفة دون اتصال بالإنترنت." */
  disabledReason?: ReactNode;
  onCancel: () => void;
  onConfirm: (payload: ConfirmDialogPayload) => Promise<unknown> | void;
};

/** The body of `ConfirmDialog`. Mounted each time the dialog opens, so it starts empty. */
export function ConfirmDialogForm({
  risk,
  effect,
  reason,
  confirmWord,
  confirmWordLabel,
  acknowledge,
  confirmLabel,
  pendingLabel,
  cancelLabel,
  cancelRef,
  confirmVariant,
  isPending: pending,
  disabledReason,
  onCancel,
  onConfirm,
}: ConfirmDialogFormProps) {
  const id = useId();
  const reasonMin = reason?.min ?? DEFAULT_REASON_MIN;
  const reasonMax = reason?.max ?? DEFAULT_REASON_MAX;
  const [schema] = useState(() =>
    buildConfirmSchema({ reason, confirmWord, acknowledge: Boolean(acknowledge) }),
  );
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ConfirmFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { reason: '', confirmWord: '', acknowledged: false },
  });
  const [reasonValue, wordValue, acknowledged] = useWatch({
    control,
    name: ['reason', 'confirmWord', 'acknowledged'],
  });
  const blockedId = `${id}-blocked`;

  const submit = handleSubmit(async (values) => {
    try {
      await onConfirm(reason ? { reason: values.reason.trim() } : {});
    } catch {
      // The caller shows the error (toast); the dialog stays open so the user can retry.
    }
  });

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4 text-start">
      {effect && (
        <div
          className={cn(
            'flex items-start gap-2.5 rounded-xl border p-3 text-[13px] leading-[1.8]',
            risk === 'high'
              ? 'border-danger/40 bg-danger-muted text-danger'
              : 'border-warning/40 bg-warning-muted text-warning',
          )}
        >
          <ConfirmWarningIcon className="mt-[3px] size-[18px]" />
          <div>{effect}</div>
        </div>
      )}
      {reason && (
        <ConfirmReasonField
          {...register('reason')}
          id={`${id}-reason`}
          label={reason.label}
          note={reason.note}
          placeholder={reason.placeholder}
          min={reasonMin}
          max={reasonMax}
          length={reasonValue.trim().length}
          error={errors.reason?.message}
          disabled={pending}
        />
      )}
      {confirmWord && (
        <ConfirmWordField
          id={`${id}-word`}
          word={confirmWord}
          label={confirmWordLabel}
          matches={wordValue.trim() === confirmWord}
          disabled={pending}
          {...register('confirmWord')}
        />
      )}
      {acknowledge && (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-background p-3 text-[13px] leading-[1.7] has-checked:border-primary has-checked:bg-accent">
          <input
            type="checkbox"
            disabled={pending}
            className="mt-[3px] size-[18px] shrink-0 accent-primary"
            {...register('acknowledged')}
          />
          <span>{acknowledge}</span>
        </label>
      )}
      {disabledReason && (
        <p id={blockedId} className="text-xs text-warning">
          {disabledReason}
        </p>
      )}
      <div className="flex gap-2.5">
        <Button
          type="submit"
          variant={confirmVariant}
          isLoading={pending}
          disabled={
            pending ||
            Boolean(disabledReason) ||
            Boolean(confirmWord && wordValue.trim() !== confirmWord) ||
            Boolean(acknowledge && !acknowledged)
          }
          aria-describedby={disabledReason ? blockedId : undefined}
          className={cn(
            'h-12 min-w-0 flex-1 rounded-[14px] text-[15px] font-extrabold',
            confirmVariant === 'destructive'
              ? 'bg-danger text-danger-foreground shadow-md shadow-danger/25 hover:bg-danger/90'
              : 'shadow-lg shadow-primary/35',
          )}
        >
          {pending && pendingLabel ? pendingLabel : confirmLabel}
        </Button>
        <Button
          ref={cancelRef}
          variant="outline"
          onClick={onCancel}
          disabled={pending}
          className="h-12 shrink-0 rounded-[14px] border-border bg-surface px-5 text-[15px] font-bold"
        >
          {cancelLabel}
        </Button>
      </div>
    </form>
  );
}
