import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import type { BookingAction, BookingDetails, BookingStatus } from '../schemas/booking.schema';
import { allowedFor, mockBookings, toListItem, withContact } from './bookings.data';
import { createBookingHandler } from './create-booking.handler';

const ACTIONS: Record<string, { needs: BookingAction; event: string }> = {
  accept: { needs: 'ACCEPT', event: 'ACCEPTED' },
  decline: { needs: 'DECLINE', event: 'DECLINED' },
  cancel: { needs: 'CANCEL', event: 'CANCELLED' },
  schedule: { needs: 'SET_SCHEDULE', event: 'SCHEDULE_SET' },
  deliver: { needs: 'DELIVER', event: 'DELIVERED' },
  'request-changes': { needs: 'REQUEST_CHANGES', event: 'CHANGES_REQUESTED' },
  confirm: { needs: 'CONFIRM', event: 'CONFIRMED' },
};

const NEXT: Record<string, BookingStatus | null> = {
  accept: 'ACCEPTED',
  decline: 'DECLINED',
  cancel: 'CANCELLED',
  schedule: null,
  deliver: 'DELIVERED',
  'request-changes': 'ACCEPTED',
  confirm: 'COMPLETED',
};

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Applies an action like the backend would. Returns an error response or the new booking. */
function apply(b: BookingDetails, action: string, body: Record<string, unknown>) {
  const now = new Date().toISOString();
  const patch: Partial<BookingDetails> = {};
  if (action === 'schedule') {
    const at = str(body.scheduledAt);
    if (!at || Number.isNaN(Date.parse(at)) || Date.parse(at) <= Date.now())
      return apiError('VALIDATION_ERROR', 400, [
        { field: 'scheduledAt', message: 'اختر موعداً في المستقبل' },
      ]);
    patch.scheduledAt = new Date(at).toISOString();
  }
  if (action === 'request-changes') {
    const note = str(body.note);
    if (note.length < 10 || note.length > 1000)
      return apiError('VALIDATION_ERROR', 400, [
        { field: 'note', message: 'اكتب بين 10 و1000 حرف' },
      ]);
    if (b.changeRequestsCount >= 2) return apiError('LIMIT_REACHED', 422);
    Object.assign(patch, {
      changeRequestsCount: b.changeRequestsCount + 1,
      lastChangeRequestNote: note,
      autoCompleteAt: null,
    });
  }
  if (action === 'accept') {
    patch.acceptedAt = now;
    patch.expiresAt = null;
    if (b.deliveryDays)
      patch.dueAt = new Date(Date.now() + b.deliveryDays * 86_400_000).toISOString();
  }
  if (action === 'decline')
    Object.assign(patch, { declineReason: str(body.reason) || null, expiresAt: null });
  if (action === 'cancel')
    Object.assign(patch, {
      cancelledBy: b.myRole,
      cancelReason: str(body.reason) || null,
      cancelledAt: now,
      expiresAt: null,
    });
  if (action === 'deliver')
    Object.assign(patch, {
      deliveredAt: now,
      deliveryNote: str(body.note) || null,
      autoCompleteAt: new Date(Date.now() + 72 * 3_600_000).toISOString(),
    });
  if (action === 'confirm') Object.assign(patch, { completedAt: now, autoCompleteAt: null });

  const status = NEXT[action] ?? b.status;
  const next: BookingDetails = withContact({
    ...b,
    ...patch,
    status,
    updatedAt: now,
    allowedActions: allowedFor(status, b.myRole, b.serviceType),
    events: [
      ...b.events,
      {
        id: `${b.id}-e${b.events.length}`,
        action: ACTIONS[action].event,
        fromStatus: b.status,
        toStatus: status,
        actorRole: b.myRole,
        actor: null,
        note: str(body.note) || str(body.reason) || null,
        createdAt: now,
      },
    ],
  });
  return next;
}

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

  http.post(`${env.API_URL}/bookings/:id/:action`, async ({ request, params }) => {
    const action = String(params.action);
    if (!ACTIONS[action]) return undefined; // review / dispute are handled elsewhere
    const { response } = await withScenario(request);
    if (response) return response;
    if (!userIdFromRequest(request)) return apiError('UNAUTHENTICATED', 401);

    const index = mockBookings.findIndex((b) => b.id === params.id);
    if (index === -1) return apiError('NOT_FOUND', 404);
    const booking = mockBookings[index];
    if (!booking.allowedActions.includes(ACTIONS[action].needs))
      return apiError(
        'INVALID_STATE_TRANSITION',
        409,
        undefined,
        'لم يعد هذا الإجراء متاحاً على الحجز',
      );

    const body: unknown = await request.json().catch(() => ({}));
    const result = apply(
      booking,
      action,
      body && typeof body === 'object' ? (body as Record<string, unknown>) : {},
    );
    if (result instanceof Response) return result;
    mockBookings[index] = result;
    return HttpResponse.json(result);
  }),
];
