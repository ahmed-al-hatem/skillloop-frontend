import { useEffect, useId, useState } from 'react';
import { Button } from '@/shared/components/ui/Button';
import { formatPoints } from '@/shared/lib/format';
import { formatFileSize, formatPrice } from '../lib/payments';
import type { Payment } from '../schemas/payment.schema';
import { WalletIcon } from './WalletIcon';

const SEND = 'M22 2 11 13M22 2l-7 20-4-9-9-4z';

export type ProofReviewCardProps = {
  payment: Payment;
  transactionId: string;
  receipt: File;
  isSubmitting: boolean;
  /** The last send failed (network or server): the data is still here, try again. */
  failed: boolean;
  onEdit: () => void;
  onSubmit: () => void;
};

/** Step 3, part 3: «راجع الإثبات قبل الإرسال». The member confirms, then sends. */
export function ProofReviewCard({
  payment,
  transactionId,
  receipt,
  isSubmitting,
  failed,
  onEdit,
  onSubmit,
}: ProofReviewCardProps) {
  const confirmId = useId();
  const [confirmed, setConfirmed] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const instructions = payment.instructions;

  useEffect(() => {
    const url = URL.createObjectURL(receipt);
    // The preview URL is an external resource tied to the file, so it lives in state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [receipt]);

  const rows: { label: string; value: string; latin?: boolean }[] = [
    {
      label: 'الباقة',
      value: `${payment.package.nameAr} · ${formatPoints(payment.points)} نقطة`,
    },
    {
      label: 'المبلغ المحوّل',
      value: `${formatPrice(payment.priceCents, payment.currency)} ${payment.currency}`,
      latin: true,
    },
    ...(instructions
      ? [
          {
            label: 'المستفيد',
            value: `${instructions.accountName} · ${instructions.accountNumber}`,
          },
          { label: 'رقم المرجع', value: instructions.reference, latin: true },
        ]
      : []),
    { label: 'رقم العملية', value: transactionId, latin: true },
  ];

  return (
    <section
      aria-labelledby="review-proof-title"
      className="flex flex-col gap-5 rounded-2xl border border-border bg-surface-raised p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-col gap-1">
        <h1 id="review-proof-title" className="text-xl font-extrabold">
          راجع الإثبات قبل الإرسال
        </h1>
        <p className="text-sm text-muted-foreground">سيطابق الفريق هذه البيانات مع التحويل.</p>
      </div>
      <dl className="divide-y divide-border-subtle rounded-xl bg-muted px-4 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-3">
            <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 text-end font-bold break-words">
              {row.latin ? (
                <bdi dir="ltr" className="font-latin">
                  {row.value}
                </bdi>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center gap-3 rounded-xl border border-border p-3">
        {previewUrl && (
          <img
            src={previewUrl}
            alt="صورة إشعار التحويل"
            className="size-20 shrink-0 rounded-lg bg-muted object-cover"
          />
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <b dir="ltr" className="truncate text-start font-latin text-sm">
            {receipt.name}
          </b>
          <span dir="ltr" className="text-start font-latin text-xs text-muted-foreground">
            {formatFileSize(receipt.size)}
          </span>
        </span>
        <Button
          variant="outline"
          size="sm"
          className="h-11"
          disabled={isSubmitting}
          onClick={onEdit}
        >
          تغيير
        </Button>
      </div>
      <label
        htmlFor={confirmId}
        className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-[1.7]"
      >
        <input
          id={confirmId}
          type="checkbox"
          checked={confirmed}
          disabled={isSubmitting}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-1 size-5 shrink-0 accent-primary"
        />
        أؤكد أنني حوّلت المبلغ الصحيح، وأن الإشعار ورقم العملية يخصّان هذا الطلب.
      </label>
      <div className="flex flex-col gap-2.5">
        <Button
          className="h-[52px] w-full rounded-xl text-base font-bold"
          disabled={!confirmed}
          isLoading={isSubmitting}
          aria-busy={isSubmitting}
          onClick={onSubmit}
        >
          {!isSubmitting && <WalletIcon d={SEND} className="size-5" />}
          {isSubmitting
            ? 'جارٍ رفع الإثبات…'
            : failed
              ? 'إعادة محاولة الإرسال'
              : 'إرسال إثبات الدفع'}
        </Button>
        <p
          role={failed ? 'alert' : 'status'}
          className={
            failed
              ? 'text-center text-[13px] font-semibold text-danger'
              : 'text-center text-[13px] text-muted-foreground'
          }
        >
          {isSubmitting
            ? 'لا تغلق الصفحة حتى يكتمل الإرسال'
            : failed
              ? 'تعذّر إرسال الإثبات. بياناتك ما زالت هنا، حاول مرة أخرى.'
              : !confirmed
                ? 'أكّد البيانات لتفعيل الإرسال'
                : ''}
        </p>
        <Button
          variant="ghost"
          className="h-11 font-semibold text-muted-foreground"
          disabled={isSubmitting}
          onClick={onEdit}
        >
          تعديل الإثبات
        </Button>
      </div>
    </section>
  );
}
