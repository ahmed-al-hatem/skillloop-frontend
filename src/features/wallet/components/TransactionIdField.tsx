import { useId, useState, type ComponentProps } from 'react';
import { Input } from '@/shared/components/ui/Input';
import { Label } from '@/shared/components/ui/Label';
import { WalletIcon } from './WalletIcon';

export type TransactionIdFieldProps = Omit<ComponentProps<typeof Input>, 'id' | 'error'> & {
  error?: string;
};

/** «رقم العملية» with a short guide to where it is in the Sham Cash app. */
export function TransactionIdField({ error, ...props }: TransactionIdFieldProps) {
  const id = useId();
  const hintId = useId();
  const [tipOpen, setTipOpen] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="font-bold">
        رقم العملية <span aria-hidden="true">*</span>
      </Label>
      <Input
        id={id}
        dir="ltr"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        placeholder="SC-88213097"
        aria-describedby={error ? `${id}-error` : hintId}
        error={error}
        className="h-12 font-latin tracking-wide"
        {...props}
      />
      <p id={hintId} className="text-[13px] leading-[1.7] text-muted-foreground">
        تجده في إشعار التحويل داخل تطبيق شام كاش. أحرف إنجليزية وأرقام وشرطة فقط، من 6 إلى 32.
      </p>
      <button
        type="button"
        aria-expanded={tipOpen}
        onClick={() => setTipOpen((open) => !open)}
        className="inline-flex min-h-11 items-center gap-1.5 self-start text-[13px] font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <WalletIcon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 17h.01" />
        أين أجد رقم العملية؟
      </button>
      {tipOpen && (
        <p className="rounded-xl bg-muted px-3.5 py-3 text-[13px] leading-[1.8]">
          افتح التحويل من سجلّ العمليات في التطبيق، وانسخ القيمة المكتوبة بجانب «رقم العملية» كما هي.
        </p>
      )}
    </div>
  );
}
