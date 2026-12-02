import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { ROUTES } from '@/shared/constants/routes';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { PaymentStatusSchema, type Payment } from '../schemas/payment.schema';
import { creditPurchase, storeCheckout, storeSettled } from './checkoutStore';
import {
  mockBuyBlocks,
  mockCheckouts,
  mockPackages,
  mockPayment,
  mockPayments,
} from './payments.data';
import { userIdFromRequest } from './userId';

/** Applies the fake gateway's confirmation, like `POST /payments/webhook` would. */
function settle(payment: Payment, userId: string) {
  const checkout = mockCheckouts.get(payment.id);
  if (!checkout || payment.status !== 'PENDING') return;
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

export const paymentsHandlers = [
  http.get(`${env.API_URL}/point-packages`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    return HttpResponse.json({ data: empty ? [] : mockPackages });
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
    const pkg = mockPackages.find((p) => p.id === body.packageId);
    if (!pkg) return apiError('PACKAGE_NOT_AVAILABLE', 422);

    const recent = (mockPayments[userId] ?? []).filter(
      (p) =>
        (p.status === 'PAID' || p.status === 'PENDING') &&
        Date.now() - Date.parse(p.createdAt) < DAY,
    );
    if (recent.length >= 5) return apiError('LIMIT_REACHED', 422);

    const returnTo = typeof body.returnTo === 'string' ? body.returnTo : null;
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

    const checkoutUrl = `${window.location.origin}${ROUTES.paymentResult(payment.id)}`;
    return HttpResponse.json({ payment, checkoutUrl }, { status: 201 });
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
];
