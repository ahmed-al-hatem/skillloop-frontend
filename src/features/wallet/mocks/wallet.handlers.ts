import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { mockEarnings, mockWallets, mockWelcomeBonuses } from '@/mocks/wallet-balances';
import { TransactionTypeSchema, type WalletTransaction } from '../schemas/transaction.schema';
import { paymentsHandlers } from './payments.handlers';
import { mockTransactions } from './transactions.data';
import { userIdFromRequest } from './userId';

/** Adds the welcome points the auth mock gave (accounts made in this browser) as the oldest entry. */
function withWelcomeBonus(userId: string, list: WalletTransaction[]): WalletTransaction[] {
  const bonus = mockWelcomeBonuses[userId];
  if (!bonus || list.some((t) => t.type === 'WELCOME_BONUS')) return list;
  const oldest = list.at(-1);
  return [
    ...list,
    {
      id: `tx-welcome-${userId}`,
      type: 'WELCOME_BONUS',
      availableChange: bonus.points,
      heldChange: 0,
      availableAfter: bonus.points,
      heldAfter: 0,
      bookingId: null,
      paymentId: null,
      note: null,
      createdAt: oldest && oldest.createdAt < bonus.at ? oldest.createdAt : bonus.at,
    },
  ];
}

export const walletHandlers = [
  http.get(`${env.API_URL}/wallet`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    return HttpResponse.json(mockWallets[userId] ?? { pointsAvailable: 0, pointsHeld: 0 });
  }),

  http.get(`${env.API_URL}/wallet/transactions`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;

    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const rawType = new URL(request.url).searchParams.get('type');
    const type = rawType ? TransactionTypeSchema.safeParse(rawType) : null;
    if (type && !type.success)
      return apiError('VALIDATION_ERROR', 400, [{ field: 'type', message: 'نوع غير صالح' }]);

    const history = [...(mockEarnings[userId] ?? []), ...(mockTransactions[userId] ?? [])].sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt),
    );
    const all = empty ? [] : withWelcomeBonus(userId, history);
    const items = type ? all.filter((t) => t.type === type.data) : all;
    return HttpResponse.json(paginate(items, request.url));
  }),

  ...paymentsHandlers,
];
