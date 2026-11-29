import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, withScenario } from '@/mocks/utils';
import { mockWallets } from './wallet.data';

/** Member id from a valid fake access token `mock-access.<userId>.<expiresAtMs>` (see auth mocks). */
function userIdFromRequest(request: Request) {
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
];
