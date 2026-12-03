import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { toApiError } from '@/shared/api/client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/components/ui/Button';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { ROUTES } from '@/shared/constants/routes';
import { usePayment, useSubmitPaymentProof } from '../api/payments.queries';
import { CheckoutShell } from '../components/CheckoutShell';
import { OrderSummary } from '../components/OrderSummary';
import { OrderSummaryDisclosure } from '../components/OrderSummaryDisclosure';
import { ProofReviewCard } from '../components/ProofReviewCard';
import { ProofUploadField } from '../components/ProofUploadField';
import { ShamTransferCard } from '../components/ShamTransferCard';
import { TransactionIdField } from '../components/TransactionIdField';
import { WalletIcon } from '../components/WalletIcon';
import { useBuyPointsHref } from '../hooks/useBuyPointsHref';
import { useRemainingTime } from '../hooks/useRemainingTime';
import { PaymentProofFormSchema, type PaymentProofForm } from '../schemas/proof.schema';

const draftKey = (id: string) => `__shamDraft:${id}`;

/** The transaction number survives a reload; the receipt file can't, so it is asked again. */
function readDraft(id: string) {
  try {
    return window.sessionStorage.getItem(draftKey(id)) ?? '';
  } catch {
    return '';
  }
}
function writeDraft(id: string, value: string) {
  try {
    window.sessionStorage.setItem(draftKey(id), value);
  } catch {
    // Private mode: the draft is simply not kept.
  }
}

/**
 * `/checkout/sham/:paymentId` — step 3 for Sham Cash: the transfer details, the proof (receipt image
 * + transaction number) and a review before sending. The payment is read from the API, so a
 * reload lands on the same screen. Sending the proof is NOT payment: the payment becomes «قيد
 * المراجعة» and points are added only after an admin verifies it.
 */
export function ShamCashPage() {
  const buyHref = useBuyPointsHref();
  const { paymentId } = useParams();
  const navigate = useNavigate();
  const payment = usePayment(paymentId);
  const submit = useSubmitPaymentProof(paymentId ?? '');
  const [view, setView] = useState<'form' | 'review'>('form');
  const [sendFailed, setSendFailed] = useState(false);

  const form = useForm<PaymentProofForm>({
    resolver: zodResolver(PaymentProofFormSchema),
    mode: 'onTouched',
    defaultValues: { transactionId: readDraft(paymentId ?? '') },
  });
  const { transactionId, receipt } = useWatch({ control: form.control });
  const remaining = useRemainingTime(payment.data?.expiresAt);

  if (payment.isPending)
    return (
      <div className="mx-auto w-full max-w-[640px] px-4 pt-10 pb-16">
        <div aria-busy="true" aria-label="نجهّز طلبك…" className="flex flex-col gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-[320px] rounded-2xl" />
        </div>
      </div>
    );

  if (payment.isError) {
    const { code } = toApiError(payment.error);
    const missing = code === 'NOT_FOUND' || code === 'FORBIDDEN';
    return (
      <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-3 px-4 pt-10 pb-16">
        <ErrorState
          title={missing ? 'لم نجد هذه الدفعة' : 'تعذّر تحميل الدفعة'}
          message={missing ? 'تأكد من الرابط، أو تابع دفعاتك من محفظتك.' : undefined}
          error={payment.error}
          onRetry={missing ? undefined : () => void payment.refetch()}
          isRetrying={payment.isRefetching}
        />
        <Link
          to={ROUTES.profileTab('wallet')}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary"
        >
          اذهب إلى محفظتي
        </Link>
      </div>
    );
  }

  const data = payment.data;
  const awaitingProof = data.status === 'PENDING' || data.status === 'REJECTED';
  // Not a Sham Cash payment, or already past the proof step: its status lives on the result page.
  if (data.method !== 'SHAM_CASH' || !awaitingProof || !data.instructions)
    return <Navigate replace to={ROUTES.paymentResult(data.id)} />;

  const timeUp = data.status === 'PENDING' && remaining === 0;
  const minutesLeft = timeUp ? null : Math.max(1, Math.ceil(remaining / 60_000));
  const retryTo = ROUTES.checkoutPackage(data.package.id, data.returnTo ?? undefined);

  function sendProof(values: PaymentProofForm) {
    setSendFailed(false);
    submit.mutate(values, {
      onSuccess: () => {
        try {
          window.sessionStorage.removeItem(draftKey(data.id));
        } catch {
          // Nothing to clean.
        }
        void navigate(ROUTES.paymentResult(data.id));
      },
      onError: (error) => {
        const { fieldErrors, code } = toApiError(error);
        if (code === 'VALIDATION_ERROR' && Object.keys(fieldErrors).length > 0) {
          if (fieldErrors.transactionId)
            form.setError('transactionId', { message: fieldErrors.transactionId });
          if (fieldErrors.receipt) form.setError('receipt', { message: fieldErrors.receipt });
          setView('form');
          return;
        }
        setSendFailed(true);
      },
    });
  }

  async function goToReview() {
    if (await form.trigger()) setView('review');
  }

  return (
    <>
      <title>التحويل عبر شام كاش · SkillLoop</title>
      <CheckoutShell
        step={3}
        method="SHAM_CASH"
        aside={<OrderSummary pkg={data.package} method="SHAM_CASH" changeTo={buyHref} />}
        summaryBar={<OrderSummaryDisclosure pkg={data.package} />}
      >
        {timeUp ? (
          <section
            role="alert"
            className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface-raised p-8 text-center shadow-sm"
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <WalletIcon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" className="size-7" />
            </span>
            <h1 className="text-lg font-extrabold">انتهت مهلة هذه الدفعة</h1>
            <p className="max-w-[380px] text-sm leading-[1.8] text-muted-foreground">
              لم تُخصم أي مبالغ. إن كنت حوّلت المبلغ بالفعل، تواصل مع الدعم مع رقم المرجع.
            </p>
            <Link
              to={retryTo}
              className="inline-flex h-11 items-center rounded-lg bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90"
            >
              ابدأ دفعة جديدة
            </Link>
          </section>
        ) : view === 'review' && receipt instanceof File ? (
          <ProofReviewCard
            payment={data}
            transactionId={(transactionId ?? '').trim()}
            receipt={receipt}
            isSubmitting={submit.isPending}
            failed={sendFailed}
            onEdit={() => {
              setSendFailed(false);
              setView('form');
            }}
            onSubmit={() => sendProof({ transactionId: (transactionId ?? '').trim(), receipt })}
          />
        ) : (
          <>
            {data.status === 'REJECTED' && (
              <div
                role="alert"
                className="flex flex-col gap-1 rounded-xl bg-danger-muted px-4 py-3"
              >
                <b className="text-sm text-danger">رُفض الإثبات السابق</b>
                <span className="text-sm leading-[1.7]">
                  {data.rejectionReason ?? 'لم نتمكن من مطابقة التحويل.'} أرسل إثباتاً جديداً أدناه.
                </span>
              </div>
            )}
            <ShamTransferCard instructions={data.instructions} minutesLeft={minutesLeft} />
            <form
              noValidate
              aria-labelledby="proof-title"
              onSubmit={(e) => {
                e.preventDefault();
                void goToReview();
              }}
              className="flex flex-col gap-5 rounded-2xl border border-border bg-surface-raised p-5 shadow-sm sm:p-7"
            >
              <div className="flex flex-col gap-1">
                <h2 id="proof-title" className="text-lg font-extrabold">
                  أرسل إثبات التحويل
                </h2>
                <p className="text-sm leading-[1.7] text-muted-foreground">
                  بعد إتمام التحويل في تطبيق شام كاش، أرفق صورة الإشعار وأدخل رقم العملية. الحقلان
                  مطلوبان.
                </p>
              </div>
              <Controller
                control={form.control}
                name="receipt"
                render={({ field, fieldState }) => (
                  <ProofUploadField
                    file={field.value}
                    onChange={(file) => {
                      field.onChange(file);
                      field.onBlur();
                    }}
                    error={fieldState.error?.message}
                  />
                )}
              />
              <TransactionIdField
                error={form.formState.errors.transactionId?.message}
                {...form.register('transactionId', {
                  onChange: (e: { target: { value: string } }) =>
                    writeDraft(data.id, e.target.value),
                })}
              />
              <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-5">
                <Button type="submit" className="h-[52px] w-full rounded-xl text-base font-bold">
                  متابعة لمراجعة الإثبات
                </Button>
                <p className="text-center text-[13px] leading-[1.7] text-muted-foreground">
                  لم تحوّل بعد؟ يمكنك العودة لاحقاً من «دفعاتي» في محفظتك.
                </p>
                <Link
                  to={retryTo}
                  className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-muted-foreground hover:text-foreground"
                >
                  تغيير طريقة الدفع
                </Link>
              </div>
            </form>
          </>
        )}
      </CheckoutShell>
    </>
  );
}
