import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { mockEarnings, mockWallets } from '@/mocks/wallet-balances';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import type { BookingAction, BookingDetails, BookingStatus } from '../schemas/booking.schema';
import { DisputeReasonSchema, type Dispute } from '../schemas/review-dispute.schema';
import { allowedFor, mockBookings, toListItem, withContact } from './bookings.data';
import { createBookingHandler } from './create-booking.handler';
import { mockDisputes, mockImageUrl } from './disputes.data';
import { disputesHandlers } from './disputes.handlers';
import { userIdFromRequest } from './userId';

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

/** Seconds the fake requester takes to confirm a delivery (see `confirmLater`). */
const CONFIRM_AFTER_MS = 8_000;

/**
 * The member delivered as the provider: the fake requester confirms a few seconds later, and the
 * provider gets the points (`BOOKING_EARNING`), so the payout can be seen without a second account.
 */
function confirmLater(bookingId: string, providerId: string) {
  if (import.meta.env.MODE === 'test') return;
  window.setTimeout(() => {
    const index = mockBookings.findIndex((b) => b.id === bookingId);
    const booking = mockBookings[index];
    if (!booking || booking.status !== 'DELIVERED') return;
    const done = apply({ ...booking, myRole: 'RECEIVER' }, 'confirm', {});
    if (done instanceof Response) return;
    mockBookings[index] = withContact({
      ...done,
      myRole: booking.myRole,
      allowedActions: allowedFor(done.status, booking.myRole, booking.serviceType),
    });

    const wallet = (mockWallets[providerId] ??= { pointsAvailable: 0, pointsHeld: 0 });
    wallet.pointsAvailable += booking.pricePoints;
    (mockEarnings[providerId] ??= []).unshift({
      id: `tx-earning-${booking.id}`,
      type: 'BOOKING_EARNING',
      availableChange: booking.pricePoints,
      heldChange: 0,
      availableAfter: wallet.pointsAvailable,
      heldAfter: wallet.pointsHeld,
      bookingId: booking.id,
      paymentId: null,
      note: booking.serviceTitle,
      createdAt: new Date().toISOString(),
    });
  }, CONFIRM_AFTER_MS);
}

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

export const bookingsHandlers = [
  createBookingHandler,
  ...disputesHandlers,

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
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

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
    if (action === 'deliver' && booking.myRole === 'PROVIDER') confirmLater(booking.id, userId);
    return HttpResponse.json(result);
  }),

  http.post(`${env.API_URL}/bookings/:id/review`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    const index = mockBookings.findIndex((b) => b.id === params.id);
    if (index === -1) return apiError('NOT_FOUND', 404);
    const b = mockBookings[index];
    if (b.myReviewSubmitted)
      return apiError('ALREADY_REVIEWED', 409, undefined, 'قيّمت هذا الحجز من قبل');
    if (!b.allowedActions.includes('REVIEW')) return apiError('INVALID_STATE_TRANSITION', 409);
    const finishedAt = Date.parse(b.completedAt ?? b.updatedAt);
    if (Date.now() - finishedAt > 2 * 86_400_000)
      return apiError('REVIEW_WINDOW_CLOSED', 422, undefined, 'انتهت مهلة التقييم (يومان)');

    const body = (await request.json().catch(() => ({}))) as {
      rating?: unknown;
      comment?: unknown;
    };
    const rating = Number(body.rating);
    const comment = typeof body.comment === 'string' ? body.comment.trim() : '';
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length > 500)
      return apiError('VALIDATION_ERROR', 400, [
        { field: 'rating', message: 'التقييم من 1 إلى 5' },
      ]);

    mockBookings[index] = {
      ...b,
      myReviewSubmitted: true,
      allowedActions: b.allowedActions.filter((a) => a !== 'REVIEW'),
    };
    return HttpResponse.json(
      {
        id: crypto.randomUUID(),
        bookingId: b.id,
        serviceId: b.serviceId,
        reviewerRole: b.myRole,
        reviewer: { id: userId, fullName: 'أنا', photoUrl: null, ratingAvg: 0, ratingCount: 0 },
        rating,
        comment: comment || null,
        createdAt: new Date().toISOString(),
      },
      { status: 201 },
    );
  }),

  http.post(`${env.API_URL}/bookings/:id/dispute`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    if (!userIdFromRequest(request)) return apiError('UNAUTHENTICATED', 401);
    const index = mockBookings.findIndex((b) => b.id === params.id);
    if (index === -1) return apiError('NOT_FOUND', 404);
    const b = mockBookings[index];
    if (b.disputeId) return apiError('DISPUTE_EXISTS', 409);
    if (!b.allowedActions.includes('DISPUTE')) return apiError('INVALID_STATE_TRANSITION', 409);

    const form = await request.formData();
    const reason = String(form.get('reason') ?? '');
    const description = String(form.get('description') ?? '').trim();
    if (description.length < 20 || description.length > 2000)
      return apiError('VALIDATION_ERROR', 400, [
        { field: 'description', message: 'اكتب بين 20 و2000 حرف' },
      ]);

    const now = new Date().toISOString();
    const disputeId = crypto.randomUUID();
    mockBookings[index] = withContact({
      ...b,
      status: 'DISPUTED',
      disputeId,
      autoCompleteAt: null,
      updatedAt: now,
      allowedActions: [],
      events: [
        ...b.events,
        {
          id: `${b.id}-e${b.events.length}`,
          action: 'DISPUTED',
          fromStatus: b.status,
          toStatus: 'DISPUTED',
          actorRole: 'RECEIVER',
          actor: null,
          note: null,
          createdAt: now,
        },
      ],
    });
    const dispute: Dispute = {
      id: disputeId,
      bookingId: b.id,
      status: 'OPEN',
      reason: DisputeReasonSchema.catch('OTHER').parse(reason),
      description,
      receiverImages: form
        .getAll('images')
        .slice(0, 5)
        .map((_, i) => mockImageUrl(`${disputeId.slice(-4)}-r${i + 1}`)),
      providerResponse: null,
      providerImages: [],
      providerRespondedAt: null,
      decision: null,
      receiverPercent: null,
      adminNote: null,
      resolvedAt: null,
      createdAt: now,
    };
    mockDisputes.push(dispute);
    return HttpResponse.json(dispute, { status: 201 });
  }),
];
