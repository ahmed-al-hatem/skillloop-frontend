import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import { PROOF_RULES, formatFileSize } from '../lib/payments';
import { receiptProblem } from '../schemas/proof.schema';
import { WalletIcon } from './WalletIcon';

const UPLOAD = 'M12 16V4M7 9l5-5 5 5M4 20h16';
const CHECK = 'M20 6 9 17l-5-5';
const CROSS = 'M18 6 6 18M6 6l12 12';

export type ProofUploadFieldProps = {
  file: File | undefined;
  onChange: (file: File | undefined) => void;
  /** Message from the form (missing file, rejected by the server…). */
  error?: string;
  disabled?: boolean;
};

/** Drop zone for the receipt image: drag, browse, preview, replace, remove. Shows why a file can't be sent. */
export function ProofUploadField({ file, onChange, error, disabled }: ProofUploadFieldProps) {
  const inputId = useId();
  const errorId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>();

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // The preview URL is an external resource tied to the file, so it lives in state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const problem = file ? receiptProblem(file) : null;
  const message = problem ?? error;

  function pick(next: File | undefined) {
    if (next) onChange(next);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) pick(event.dataTransfer.files[0]);
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-bold">
        صورة إشعار التحويل <span aria-hidden="true">*</span>
      </label>
      <input
        ref={input}
        id={inputId}
        type="file"
        accept={PROOF_RULES.accept}
        disabled={disabled}
        aria-invalid={message ? true : undefined}
        aria-describedby={message ? errorId : undefined}
        className="sr-only"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {file ? (
        <div
          className={cn(
            'flex items-center gap-3 rounded-xl p-3',
            problem
              ? 'border-[1.5px] border-danger bg-danger-muted'
              : 'border border-border bg-surface-raised',
          )}
        >
          <span
            className={cn(
              'flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted',
              problem && 'opacity-55 grayscale',
            )}
          >
            {previewUrl && file.type.startsWith('image/') ? (
              <img src={previewUrl} alt="معاينة إشعار التحويل" className="size-full object-cover" />
            ) : (
              <WalletIcon d={UPLOAD} className="size-6" />
            )}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <b dir="ltr" className="truncate text-start font-latin text-sm">
              {file.name}
            </b>
            <span dir="ltr" className="text-start font-latin text-xs text-muted-foreground">
              {formatFileSize(file.size)}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1 text-xs font-semibold',
                problem ? 'text-danger' : 'text-success',
              )}
            >
              <WalletIcon d={problem ? CROSS : CHECK} className="size-3" />
              {problem ? 'لا يمكن إرسال هذا الملف' : 'جاهزة للإرسال'}
            </span>
          </span>
          <span className="flex shrink-0 flex-col gap-1 sm:flex-row">
            <Button
              variant="outline"
              size="sm"
              className="h-11 sm:h-9"
              disabled={disabled}
              onClick={() => input.current?.click()}
            >
              استبدال
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-11 text-danger sm:h-9"
              disabled={disabled}
              onClick={() => onChange(undefined)}
            >
              إزالة
            </Button>
          </span>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex flex-col items-center gap-2 rounded-[14px] border-2 px-4 py-7 text-center transition-colors',
            dragging
              ? 'border-solid border-primary bg-accent'
              : error
                ? 'border-dashed border-danger bg-danger-muted'
                : 'border-dashed border-input bg-muted',
          )}
        >
          <span
            className={cn(
              'flex size-11 items-center justify-center rounded-full',
              dragging ? 'bg-primary text-primary-foreground' : 'bg-surface-raised text-primary',
            )}
          >
            <WalletIcon d={UPLOAD} className="size-5" />
          </span>
          <b className="text-sm">
            {dragging ? 'أفلت الصورة لرفعها' : 'اسحب صورة الإشعار وأفلتها هنا'}
          </b>
          <span className="text-[13px] text-muted-foreground">أو</span>
          <Button
            variant="outline"
            className="h-11 rounded-lg font-semibold"
            disabled={disabled}
            onClick={() => input.current?.click()}
          >
            تصفّح الملفات
          </Button>
          <span className="text-xs text-muted-foreground">
            {PROOF_RULES.typesLabel} · حتى <bdi className="font-latin">{PROOF_RULES.maxMb} MB</bdi>
          </span>
        </div>
      )}
      {message && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
