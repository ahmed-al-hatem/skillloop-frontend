import { Button } from '@/shared/components/ui/Button';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/lib/cn';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { formatPrice } from '../lib/payments';
import type { ShamCashInstructions } from '../schemas/payment.schema';
import { CopyRow } from './CopyRow';
import { MethodIcon } from './MethodIcon';
import { WalletIcon } from './WalletIcon';

const STEPS = [
  'افتح تطبيق شام كاش واختر «تحويل».',
  'الصق رقم المحفظة والمبلغ كما هما، واكتب رقم المرجع في الملاحظة.',
  'بعد نجاح التحويل، احفظ صورة الإشعار وعُد إلى هنا.',
];

export type ShamTransferCardProps = {
  instructions: ShamCashInstructions;
  /** Whole minutes left to finish, or `null` once the time is up. */
  minutesLeft: number | null;
};

/** Step 3, part 1: where and how much to transfer. Copy buttons for the three values. */
export function ShamTransferCard({ instructions, minutesLeft }: ShamTransferCardProps) {
  const { copied, copy } = useCopyToClipboard();
  const toast = useToast();
  const amount = formatPrice(instructions.amount, instructions.currency);

  async function copyValue(key: string, value: string) {
    const ok = await copy(key, value);
    if (!ok) toast.error('تعذّر النسخ، انسخ القيمة يدوياً.');
  }

  return (
    <section
      aria-labelledby="transfer-title"
      className="flex flex-col gap-5 rounded-2xl border border-border bg-surface-raised p-5 shadow-sm sm:p-7"
    >
      <div className="flex items-center gap-3.5">
        <MethodIcon method="SHAM_CASH" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 id="transfer-title" className="text-lg font-extrabold sm:text-[22px]">
            حوّل المبلغ من تطبيق شام كاش
          </h1>
          {minutesLeft !== null && (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-info">
              <WalletIcon
                d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2"
                className="size-3.5"
              />
              أكمل خلال <bdi className="font-latin">{minutesLeft}</bdi> دقيقة
            </span>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-border">
        <div className="flex items-center justify-between gap-3 bg-band p-4 sm:px-5">
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] text-muted-foreground">المبلغ · حوّله بالضبط</span>
            <span
              dir="ltr"
              className="flex items-baseline gap-1.5 text-start font-latin text-primary"
            >
              <b className="text-[28px] font-extrabold sm:text-3xl">{amount}</b>
              <b className="text-sm text-muted-foreground">{instructions.currency}</b>
            </span>
          </div>
          <Button
            variant="ghost"
            aria-label="نسخ المبلغ"
            onClick={() => void copyValue('amount', amount)}
            className={cn(
              'size-11 shrink-0 rounded-[10px] px-0 text-[13px] sm:w-auto sm:px-3.5',
              copied === 'amount'
                ? 'bg-success-muted text-success'
                : 'bg-surface-raised text-primary',
            )}
          >
            <WalletIcon
              d={copied === 'amount' ? 'M20 6 9 17l-5-5' : 'M9 9h12v12H9zM5 15V5a2 2 0 0 1 2-2h10'}
            />
            <span className="hidden sm:inline">{copied === 'amount' ? 'تم النسخ' : 'نسخ'}</span>
            <span role="status" className="sr-only">
              {copied === 'amount' ? 'تم النسخ' : ''}
            </span>
          </Button>
        </div>
        <dl className="divide-y divide-border-subtle px-4 sm:px-5">
          <CopyRow label="اسم المستفيد">{instructions.accountName}</CopyRow>
          <CopyRow
            label="رقم محفظة الاستقبال"
            copyLabel="نسخ رقم المحفظة"
            copied={copied === 'account'}
            onCopy={() => void copyValue('account', instructions.accountNumber.replace(/\s/g, ''))}
          >
            <bdi dir="ltr" className="font-latin tracking-wide">
              {instructions.accountNumber}
            </bdi>
          </CopyRow>
          <CopyRow
            label="رقم المرجع · يُكتب في الملاحظة"
            copyLabel="نسخ رقم المرجع"
            copied={copied === 'ref'}
            onCopy={() => void copyValue('ref', instructions.reference)}
          >
            <bdi dir="ltr" className="font-latin tracking-wide">
              {instructions.reference}
            </bdi>
          </CopyRow>
        </dl>
      </div>

      <div className="flex flex-col gap-2.5">
        <b className="text-sm">طريقة التحويل</b>
        <ol className="flex flex-col gap-2.5">
          {STEPS.map((text, i) => (
            <li key={text} className="flex items-start gap-3 text-sm leading-[1.7]">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted font-latin text-xs font-bold"
              >
                {i + 1}
              </span>
              {text}
            </li>
          ))}
        </ol>
      </div>

      <p className="flex items-start gap-2.5 rounded-xl bg-warning-muted px-3.5 py-3 text-[13px] leading-[1.7] text-warning">
        <WalletIcon d="M12 3 2 20h20zM12 10v4M12 17h.01" className="mt-1 size-4" />
        أي اختلاف في المبلغ أو المستفيد قد يؤدي إلى رفض الإثبات.
      </p>
    </section>
  );
}
