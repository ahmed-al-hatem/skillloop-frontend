import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { mockBookings, toListItem } from './bookings.data';
import { createBookingHandler } from './create-booking.handler';

/** Member id from a valid fake access token `mock-access.<userId>.<expiresAtMs>` (see auth mocks). */
export function userIdFromRequest(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const [kind, userId, expiresAt] = token.split('.');
  if (kind !== 'mock-access' || Number(expiresAt) < Date.now()) return undefined;
  return userId;
}

export const bookingsHandlers = [
  createBookingHandler,

  http.get(`${env.API_URL}/bookings`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    if (!userIdFromRequest(request)) return apiError('UNAUTHENTICATED', 401);

    const params = new URL(request.url).searchParams;
    const role = params.get('role')?.toUpperCase();
    const status = params.get('status');
    const items = empty
      ? []
      : mockBookings
          .filter((b) => !role || b.myRole === role)
          .filter((b) => !status || b.status === status)
          .map(toListItem);
    return HttpResponse.json(paginate(items, request.url));
  }),

  http.get(`${env.API_URL}/bookings/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    if (!userIdFromRequest(request)) return apiError('UNAUTHENTICATED', 401);

    const booking = mockBookings.find((b) => b.id === params.id);
    return booking ? HttpResponse.json(booking) : apiError('NOT_FOUND', 404);
  }),
];
