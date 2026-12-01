import { http, HttpResponse } from 'msw';
import { z } from 'zod';
import { env } from '@/config/env';
import { apiError, withScenario, type ApiErrorCode } from '@/mocks/utils';
import { UserSummarySchema } from '@/shared/schemas/user-summary.schema';
import {
  mockBookings,
  newPendingBooking,
  OPEN_STATUSES,
  type BookedService,
} from './bookings.data';

/*
 * Fake `POST /bookings`. It follows the contract's checks in the backend's order, using the
 * other features' fake endpoints (`GET /me`, `GET /services/{id}`, `GET /wallet`) instead of
 * importing their mock data, so it always agrees with what the page shows.
 *
 * Force one answer with `?__booking=<case>` on the page URL or `localStorage.__booking`:
 *   insufficient · email · phone · suspended · duplicate · unavailable · own · invalid ·
 *   session · rate · server · network · unexpected
 * Plus the shared `?__mock=slow` (loading state) / `error` / `forbidden`.
 */

const CASES = {
  insufficient: () =>
    apiError('INSUFFICIENT_POINTS', 422, [
      { field: 'pointsNeeded', message: 'تنقصك 110 نقطة', value: 110 },
    ]),
  email: () => apiError('EMAIL_NOT_VERIFIED', 403),
  phone: () => apiError('PHONE_REQUIRED', 403),
  suspended: () => apiError('ACCOUNT_SUSPENDED', 403),
  duplicate: () => apiError('DUPLICATE_OPEN_BOOKING', 409),
  unavailable: () => apiError('SERVICE_NOT_AVAILABLE', 422),
  own: () => apiError('CANNOT_BOOK_OWN_SERVICE', 422),
  invalid: () =>
    apiError('VALIDATION_ERROR', 400, [{ field: 'note', message: 'الملاحظة قصيرة جداً' }]),
  session: () => apiError('UNAUTHENTICATED', 401),
  rate: () => apiError('RATE_LIMITED', 429),
  server: () => apiError('INTERNAL_ERROR', 500),
  network: () => HttpResponse.error(),
  unexpected: () => HttpResponse.json({ ok: true }, { status: 201 }),
} satisfies Record<string, () => Response>;

function forcedCase(): Response | null {
  let value: string | null = new URLSearchParams(window.location.search).get('__booking');
  try {
    value ??= window.localStorage.getItem('__booking');
  } catch {
    // Storage unavailable: no forced case.
  }
  const make = value ? CASES[value as keyof typeof CASES] : undefined;
  return make ? make() : null;
}

/** The subset of `GET /services/{id}` read here. */
const BookedServiceSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(['SESSION', 'DELIVERABLE']),
  category: z.object({ id: z.string() }),
  durationMinutes: z.number().nullable(),
  deliveryDays: z.number().nullable(),
  pricePoints: z.number(),
  status: z.string(),
  provider: UserSummarySchema,
});

const MeSubsetSchema = z.object({
  id: z.string(),
  emailVerified: z.boolean(),
  needsPhone: z.boolean(),
});
const WalletSubsetSchema = z.object({ pointsAvailable: z.number() });

const BodySchema = z.object({ serviceId: z.string().min(1), note: z.string() });

/** Calls another fake endpoint as the same member. `__mock=off`: no extra delay or scenario. */
async function fakeGet(path: string, request: Request) {
  const auth = request.headers.get('Authorization');
  return fetch(`${env.API_URL}${path}?__mock=off`, {
    headers: auth ? { Authorization: auth } : {},
  });
}

/** Forwards another endpoint's error as is (e.g. `GET /me` → 401). */
async function forward(res: Response) {
  return HttpResponse.json(await res.json(), { status: res.status });
}

const fail = (code: ApiErrorCode, status: number) => apiError(code, status);

export const createBookingHandler = http.post(`${env.API_URL}/bookings`, async ({ request }) => {
  const { response } = await withScenario(request);
  if (response) return response;
  const forced = forcedCase();
  if (forced) return forced;

  const meRes = await fakeGet('/me', request);
  if (!meRes.ok) return forward(meRes);
  const me = MeSubsetSchema.parse(await meRes.json());

  const body = BodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return apiError('VALIDATION_ERROR', 400, [{ field: 'serviceId', message: 'مطلوب' }]);
  }
  const note = body.data.note.trim();
  if (note.length < 10 || note.length > 500) {
    return apiError('VALIDATION_ERROR', 400, [
      { field: 'note', message: 'الملاحظة يجب أن تكون من 10 إلى 500 حرف' },
    ]);
  }

  // Backend order (openapi `createBooking`): account, own service, ACTIVE, duplicate, points.
  if (!me.emailVerified) return fail('EMAIL_NOT_VERIFIED', 403);
  if (me.needsPhone) return fail('PHONE_REQUIRED', 403);

  const serviceRes = await fakeGet(`/services/${body.data.serviceId}`, request);
  if (serviceRes.status === 404) return fail('NOT_FOUND', 404);
  if (!serviceRes.ok) return forward(serviceRes);
  const service = BookedServiceSchema.parse(await serviceRes.json());

  if (service.provider.id === me.id) return fail('CANNOT_BOOK_OWN_SERVICE', 422);
  if (service.status !== 'ACTIVE') return fail('SERVICE_NOT_AVAILABLE', 422);
  const open = mockBookings.some(
    (b) =>
      b.serviceId === service.id && b.myRole === 'RECEIVER' && OPEN_STATUSES.includes(b.status),
  );
  if (open) return fail('DUPLICATE_OPEN_BOOKING', 409);

  const walletRes = await fakeGet('/wallet', request);
  if (!walletRes.ok) return forward(walletRes);
  const { pointsAvailable } = WalletSubsetSchema.parse(await walletRes.json());
  if (pointsAvailable < service.pricePoints) {
    const pointsNeeded = service.pricePoints - pointsAvailable;
    return apiError('INSUFFICIENT_POINTS', 422, [
      { field: 'pointsNeeded', message: `تنقصك ${pointsNeeded} نقطة`, value: pointsNeeded },
    ]);
  }

  const booked: BookedService = {
    ...service,
    categoryId: service.category.id,
  };
  const booking = newPendingBooking(booked, note);
  mockBookings.unshift(booking);
  return HttpResponse.json(booking, { status: 201 });
});
