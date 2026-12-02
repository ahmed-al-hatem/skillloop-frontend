import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { TransactionTypeSchema } from '../schemas/transaction.schema';
import { mockTransactions } from './transactions.data';
import { mockWallets } from './wallet.data';

/** Member id from a valid fake access token `mock-access.<userId>.<expiresAtMs>` (see auth mocks). */
export function userIdFromRequest(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const [kind, userId, expiresAt] = token.split('.');
  if (kind !== 'mock-access' || Number(expiresAt) < Date.now()) return undefined;
  return userId;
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

    const all = empty ? [] : (mockTransactions[userId] ?? []);
    const items = type ? all.filter((t) => t.type === type.data) : all;
    return HttpResponse.json(paginate(items, request.url));
  }),
];
