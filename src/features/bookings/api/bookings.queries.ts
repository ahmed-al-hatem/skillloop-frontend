import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { meQueryKey } from '@/features/auth';
import { reviewsKeys } from '@/features/reviews';
import { walletKeys } from '@/features/wallet';
import { toApiError } from '@/shared/api/client';
import { watchPayout } from '../lib/payoutWatch';
import {
  BookingStatusSchema,
  type BookingListRole,
  type BookingStatus,
  type ListBookingsParams,
} from '../schemas/booking.schema';
import type {
  DisputeForm,
  DisputeResponseForm,
  ReviewForm,
} from '../schemas/review-dispute.schema';
import {
  createBooking,
  getBooking,
  getServiceCategoryIcon,
  listBookings,
  createReview,
  getDispute,
  openDispute,
  respondToDispute,
  runBookingAction,
  type BookingActionRequest,
} from './bookings.api';

export const bookingsKeys = {
  all: ['bookings'] as const,
  lists: () => [...bookingsKeys.all, 'list'] as const,
  list: (params: ListBookingsParams) => [...bookingsKeys.lists(), params] as const,
  details: () => [...bookingsKeys.all, 'detail'] as const,
  detail: (id: string) => [...bookingsKeys.details(), id] as const,
  dispute: (id: string) => [...bookingsKeys.all, 'dispute', id] as const,
  serviceCategory: (serviceId: string) =>
    [...bookingsKeys.all, 'service-category', serviceId] as const,
};

/** One page of `GET /bookings`. Invalidate `bookingsKeys.all` after any booking action. */
export function useBookings(params: ListBookingsParams) {
  return useQuery({
    queryKey: bookingsKeys.list(params),
    queryFn: () => listBookings(params),
    placeholderData: keepPreviousData,
  });
}

/** Category icon key of a booked service, for the row's category tile. Unknown while loading. */
export function useServiceCategoryIcon(serviceId: string) {
  return useQuery({
    queryKey: bookingsKeys.serviceCategory(serviceId),
    queryFn: () => getServiceCategoryIcon(serviceId),
    // A service's category almost never changes; one request per service is enough.
    staleTime: 30 * 60_000,
    retry: false,
  });
}

/** Milliseconds between two checks of a booking I delivered, waiting for the requester's confirm. */
const PAYOUT_POLL_MS = 4_000;

/**
 * `GET /bookings/{id}` of a booking I delivered as the provider, asked again every few seconds
 * while it is still DELIVERED and until `until` (ms timestamp), to notice the requester's confirm.
 */
export function useDeliveredBooking(id: string, until: number) {
  return useQuery({
    queryKey: bookingsKeys.detail(id),
    queryFn: () => getBooking(id),
    refetchInterval: (query) =>
      query.state.data?.status === 'DELIVERED' && Date.now() < until ? PAYOUT_POLL_MS : false,
  });
}

/** `GET /bookings/{id}`. Pass `null` to send nothing (no booking open). */
export function useBooking(id: string | null) {
  return useQuery({
    queryKey: bookingsKeys.detail(id ?? ''),
    queryFn: () => getBooking(id ?? ''),
    enabled: Boolean(id),
  });
}

export type BookingCounts = { total: number | undefined } & Partial<Record<BookingStatus, number>>;

/**
 * How many bookings a side has, in total and per status. The API has no counts endpoint, so this
 * reads `meta.total` of `GET /bookings?role=&status=&pageSize=1` (one tiny request per status).
 */
export function useBookingCounts(role: BookingListRole) {
  const statuses = BookingStatusSchema.options;
  const queries = useQueries({
    queries: [undefined, ...statuses].map((status) => {
      const params: ListBookingsParams = { role, status, pageSize: 1 };
      return { queryKey: bookingsKeys.list(params), queryFn: () => listBookings(params) };
    }),
  });
  const counts: BookingCounts = { total: queries[0].data?.meta.total };
  statuses.forEach((status, i) => {
    const total = queries[i + 1].data?.meta.total;
    if (total !== undefined) counts[status] = total;
  });
  return counts;
}

/** Requests waiting for my answer as a provider (badge on the tab and the role switcher). */
export function usePendingProviderCount() {
  const params: ListBookingsParams = { role: 'provider', status: 'PENDING', pageSize: 1 };
  const query = useQuery({
    queryKey: bookingsKeys.list(params),
    queryFn: () => listBookings(params),
  });
  return query.data?.meta.total;
}

/**
 * `POST /bookings`. On success the new booking seeds its detail cache. After any answer the
 * bookings lists, the wallet and `me` are refetched: the server holds the points, so the
 * balance shown anywhere comes from it again (the UI never subtracts points itself).
 */
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => queryClient.setQueryData(bookingsKeys.detail(booking.id), booking),
    // Not awaited: the result screen shows at once while the balances refresh behind it.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: bookingsKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: walletKeys.all });
      void queryClient.invalidateQueries({ queryKey: meQueryKey });
    },
  });
}

/**
 * Runs one booking action. Refreshes the bookings, the wallet and `me` afterwards (points move on
 * accept/decline/cancel/confirm, and a confirm raises the completed-bookings count in `me`). On `INVALID_STATE_TRANSITION` the data is stale, so it
 * refreshes too and lets the caller show the server message.
 */
export function useBookingAction() {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: bookingsKeys.all }),
      queryClient.invalidateQueries({ queryKey: walletKeys.all }),
      queryClient.invalidateQueries({ queryKey: meQueryKey }),
    ]);
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: BookingActionRequest }) =>
      runBookingAction(id, request),
    onSuccess: (booking, { request }) => {
      queryClient.setQueryData(bookingsKeys.detail(booking.id), booking);
      // Delivered as the provider: watch it, the requester's confirm pays me (`BookingPayoutHost`).
      if (request.action === 'deliver' && booking.myRole === 'PROVIDER') watchPayout(booking.id);
      return refresh();
    },
    onError: (error) => {
      if (toApiError(error).code === 'INVALID_STATE_TRANSITION') void refresh();
    },
  });
}

/**
 * Leave a review on a finished booking. Refreshes the booking (REVIEW disappears), reviews and
 * `me` (its rating stats).
 */
export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ReviewForm }) => createReview(id, body),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingsKeys.all }),
        queryClient.invalidateQueries({ queryKey: reviewsKeys.all }),
        queryClient.invalidateQueries({ queryKey: meQueryKey }),
      ]),
  });
}

/** Open a dispute. Refreshes bookings and the wallet (the held points are frozen). */
export function useOpenDispute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: DisputeForm }) => openDispute(id, body),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingsKeys.all }),
        queryClient.invalidateQueries({ queryKey: walletKeys.all }),
      ]),
  });
}

/** Image links in a `Dispute` are signed for 15 minutes: refetch before they expire. */
const DISPUTE_REFRESH_MS = 10 * 60_000;

/**
 * `GET /disputes/{id}`. Pass `null` to send nothing. A 403/404 is final (not my dispute, or no such
 * dispute), so it isn't retried.
 */
export function useDispute(id: string | null) {
  return useQuery({
    queryKey: bookingsKeys.dispute(id ?? ''),
    queryFn: () => getDispute(id ?? ''),
    enabled: Boolean(id),
    refetchInterval: DISPUTE_REFRESH_MS,
    retry: (failures, error) => {
      const { status } = toApiError(error);
      return failures < 1 && status !== 403 && status !== 404;
    },
  });
}

/**
 * The provider's reply. Seeds the dispute cache with the answer and refreshes the bookings
 * (`RESPOND_TO_DISPUTE` disappears). On a 409 (already answered or resolved) the data is stale,
 * so it refreshes too and lets the caller show the server message.
 */
export function useRespondToDispute() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: bookingsKeys.all });
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: DisputeResponseForm }) =>
      respondToDispute(id, body),
    onSuccess: (dispute) => {
      queryClient.setQueryData(bookingsKeys.dispute(dispute.id), dispute);
      return refresh();
    },
    onError: (error) => {
      const { code } = toApiError(error);
      if (code === 'ALREADY_EXISTS' || code === 'INVALID_STATE_TRANSITION') void refresh();
    },
  });
}
