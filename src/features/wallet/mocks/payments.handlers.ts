import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { PaymentStatusSchema, type Payment } from '../schemas/payment.schema';
import { mockCheckouts, mockPayments } from './payments.data';
import { mockTransactions } from './transactions.data';
import { userIdFromRequest } from './userId';
import { mockWallets } from './wallet.data';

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
  if (checkout.outcome !== 'PAID') return;

  payment.paidAt = now;
  const wallet = (mockWallets[userId] ??= { pointsAvailable: 0, pointsHeld: 0 });
  wallet.pointsAvailable += payment.points;
  (mockTransactions[userId] ??= []).unshift({
    id: crypto.randomUUID(),
    type: 'PURCHASE',
    availableChange: payment.points,
    heldChange: 0,
    availableAfter: wallet.pointsAvailable,
    heldAfter: wallet.pointsHeld,
    bookingId: null,
    paymentId: payment.id,
    note: payment.package.nameAr,
    createdAt: now,
  });
}

export const paymentsHandlers = [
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
