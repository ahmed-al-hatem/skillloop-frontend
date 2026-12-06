import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { ROUTES } from '@/shared/constants/routes';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { TRANSACTION_ID_PATTERN, receiptProblem } from '../schemas/proof.schema';
import {
  PaymentStatusSchema,
  PointPackageSchema,
  type Payment,
  type PointPackage,
} from '../schemas/payment.schema';
import { formatPrice } from '../lib/payments';
import { creditPurchase, storeCheckout, storeSettled } from './checkoutStore';
import { mockBuyBlocks, mockCheckouts, mockPayment, mockPayments } from '@/mocks/payments';
import { pointPackages } from '@/mocks/point-packages';
import { userIdFromRequest } from './userId';

/** Applies the fake gateway's confirmation, like `POST /payments/webhook` would. */
function settle(payment: Payment, userId: string) {
  const checkout = mockCheckouts.get(payment.id);
  if (!checkout || (payment.status !== 'PENDING' && payment.status !== 'PENDING_VERIFICATION'))
    return;
  if (checkout.pendingPolls > 0) {
    checkout.pendingPolls -= 1;
    return;
  }
  mockCheckouts.delete(payment.id);
  const now = new Date().toISOString();
  payment.status = checkout.outcome;
  if (checkout.outcome === 'FAILED') {
    payment.failedAt = now;
    payment.failureReason = 'رفضت البوابة البطاقة';
  }
  if (checkout.outcome === 'PAID') {
    payment.paidAt = now;
    creditPurchase(payment, userId);
  }
  if (checkout.outcome === 'REJECTED')
    payment.rejectionReason = `المبلغ في الإشعار لا يطابق قيمة الباقة (${formatPrice(payment.priceCents, payment.currency)} ${payment.currency}).`;
  storeSettled(payment);
}

const OUTCOMES = ['PAID', 'FAILED', 'EXPIRED', 'PENDING'] as const;
const DAY = 24 * 3_600_000;

/**
 * The result the fake gateway will confirm: `localStorage.__mockPayment` = `failed`, `expired` or
 * `pending` (never confirmed), otherwise paid.
 */
function mockOutcome() {
  const wanted = window.localStorage.getItem('__mockPayment')?.toUpperCase();
  return OUTCOMES.find((o) => o === wanted) ?? 'PAID';
}

/**
 * What the fake admin decides about a Sham Cash proof: `localStorage.__mockSham` = `approved` or
 * `rejected`; anything else leaves it «قيد المراجعة».
 */
function mockVerification(): 'PAID' | 'REJECTED' | null {
  const wanted = window.localStorage.getItem('__mockSham')?.toLowerCase();
  return wanted === 'approved' ? 'PAID' : wanted === 'rejected' ? 'REJECTED' : null;
}

/** Demo account of the Sham Cash wallet that receives the transfers (fake). */
const SHAM_ACCOUNT = { accountName: 'SkillLoop', accountNumber: '0796 874 562 157' };

function shamPayment(id: string, pkg: PointPackage, returnTo: string | null): Payment {
  const payment = mockPayment(id, pkg, 'PENDING', new Date().toISOString(), returnTo);
  const reference = `SL-${Math.floor(1000 + Math.random() * 9000)}`;
  return {
    ...payment,
    method: 'SHAM_CASH',
    instructions: { ...SHAM_ACCOUNT, amount: pkg.priceCents, currency: pkg.currency, reference },
  };
}

export const paymentsHandlers = [
  http.get(`${env.API_URL}/point-packages`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const active = pointPackages
      .filter((item) => item.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    return HttpResponse.json({
      data: empty ? [] : active.map((item) => PointPackageSchema.parse(item)),
    });
  }),

  /**
   * Never leaves the app: `checkoutUrl` is our own result page, as if the gateway had sent the
   * member straight back.
   */
  http.post(`${env.API_URL}/payments`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    const block = mockBuyBlocks[userId];
    if (block) return apiError(block, 403);

    const body = (await request.json()) as Record<string, unknown>;
    if (body.acceptTerms !== true)
      return apiError('VALIDATION_ERROR', 400, [
        { field: 'acceptTerms', message: 'يجب الموافقة على الشرط' },
      ]);
    const pkg = pointPackages.find((p) => p.isActive && p.id === body.packageId);
    if (!pkg) return apiError('PACKAGE_NOT_AVAILABLE', 422);

    const recent = (mockPayments[userId] ?? []).filter(
      (p) =>
        (p.status === 'PAID' || p.status === 'PENDING') &&
        Date.now() - Date.parse(p.createdAt) < DAY,
    );
    if (recent.length >= 5) return apiError('LIMIT_REACHED', 422);

    const returnTo = typeof body.returnTo === 'string' ? body.returnTo : null;

    if (body.method === 'SHAM_CASH') {
      const sham = shamPayment(crypto.randomUUID(), pkg, returnTo);
      storeCheckout({ userId, payment: sham, outcome: null, pendingPolls: 0 });
      return HttpResponse.json({ payment: sham, checkoutUrl: null }, { status: 201 });
    }

    const payment = mockPayment(
      crypto.randomUUID(),
      pkg,
      'PENDING',
      new Date().toISOString(),
      returnTo,
    );
    const outcome = mockOutcome();
    storeCheckout({
      userId,
      payment,
      outcome: outcome === 'PENDING' ? null : outcome,
      pendingPolls: 1,
    });

    const checkoutUrl = new URL(returnTo ?? ROUTES.wallet, window.location.origin);
    checkoutUrl.searchParams.set('paymentId', payment.id);
    return HttpResponse.json({ payment, checkoutUrl: checkoutUrl.href }, { status: 201 });
  }),

  http.get(`${env.API_URL}/payments`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;

    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const rawStatus = new URL(request.url).searchParams.get('status');
    const status = rawStatus ? PaymentStatusSchema.safeParse(rawStatus) : null;
    if (status && !status.success)
      return apiError('VALIDATION_ERROR', 400, [{ field: 'status', message: 'حالة غير صالحة' }]);

    const all = empty ? [] : (mockPayments[userId] ?? []);
    const items = status ? all.filter((p) => p.status === status.data) : all;
    return HttpResponse.json(paginate(items, request.url));
  }),

  http.get(`${env.API_URL}/payments/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const owner = Object.keys(mockPayments).find((id) =>
      mockPayments[id]?.some((p) => p.id === params.id),
    );
    if (!owner) return apiError('NOT_FOUND', 404);
    if (owner !== userId) return apiError('FORBIDDEN', 403);

    const payment = mockPayments[owner]?.find((p) => p.id === params.id);
    if (!payment) return apiError('NOT_FOUND', 404);
    settle(payment, userId);
    return HttpResponse.json(payment);
  }),

  /** PROPOSED (not in openapi.yaml): the member sends the receipt and the transaction number. */
  http.post(`${env.API_URL}/payments/:id/proof`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    const payment = mockPayments[userId]?.find((p) => p.id === params.id);
    if (!payment) return apiError('NOT_FOUND', 404);
    if (payment.method !== 'SHAM_CASH' || !['PENDING', 'REJECTED'].includes(payment.status))
      return apiError('INVALID_STATE_TRANSITION', 409);

    const form = await request.formData();
    const transactionId = String(form.get('transactionId') ?? '').trim();
    const receipt = form.get('receipt');
    const errors = [];
    if (!TRANSACTION_ID_PATTERN.test(transactionId))
      errors.push({ field: 'transactionId', message: 'رقم العملية غير صحيح' });
    if (!(receipt instanceof File)) errors.push({ field: 'receipt', message: 'الصورة مطلوبة' });
    else {
      const problem = receiptProblem(receipt);
      if (problem) errors.push({ field: 'receipt', message: problem });
    }
    if (errors.length > 0 || !(receipt instanceof File))
      return apiError('VALIDATION_ERROR', 400, errors);

    payment.status = 'PENDING_VERIFICATION';
    payment.transactionId = transactionId;
    payment.receiptFileName = receipt.name;
    payment.submittedAt = new Date().toISOString();
    payment.rejectionReason = null;
    const decision = mockVerification();
    if (decision) mockCheckouts.set(payment.id, { userId, outcome: decision, pendingPolls: 1 });
    storeSettled(payment, decision);
    return HttpResponse.json(payment);
  }),
];
