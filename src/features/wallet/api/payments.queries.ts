import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Payment, PaymentStatus, SubmitPaymentProofRequest } from '../schemas/payment.schema';
import {
  createPayment,
  getPayment,
  listPayments,
  listPointPackages,
  submitPaymentProof,
} from './payments.api';

export const paymentsKeys = {
  all: ['payments'] as const,
  list: (status: PaymentStatus | null, pageSize: number) =>
    [...paymentsKeys.all, 'list', status, pageSize] as const,
  detail: (id: string) => [...paymentsKeys.all, 'detail', id] as const,
  packages: () => [...paymentsKeys.all, 'packages'] as const,
};

/** Payments per «حمّل المزيد» page in «دفعاتي». */
export const PAYMENTS_PAGE_SIZE = 10;

/** While a payment is PENDING, ask again every few seconds, a few times (`GET /payments/{id}`). */
export const PAYMENT_POLL_MS = 2500;
export const PAYMENT_POLL_MAX = 8;

/** My payments, newest first, `pageSize` at a time. `null` = all statuses. */
export function usePayments(status: PaymentStatus | null, pageSize = PAYMENTS_PAGE_SIZE) {
  return useInfiniteQuery({
    queryKey: paymentsKeys.list(status, pageSize),
    queryFn: ({ pageParam }) =>
      listPayments({ status: status ?? undefined, page: pageParam, pageSize }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page * meta.pageSize < meta.total ? meta.page + 1 : undefined,
  });
}

/**
 * One payment. With `pollWhilePending`, refetches while it is still PENDING (the gateway may not
 * have confirmed yet), at most `PAYMENT_POLL_MAX` times.
 */
export function usePayment(id: string | undefined, { pollWhilePending = false } = {}) {
  return useQuery({
    queryKey: paymentsKeys.detail(id ?? ''),
    queryFn: () => getPayment(id ?? ''),
    enabled: Boolean(id),
    refetchInterval: (query) =>
      pollWhilePending &&
      query.state.data?.status === 'PENDING' &&
      query.state.dataUpdateCount <= PAYMENT_POLL_MAX
        ? PAYMENT_POLL_MS
        : false,
  });
}

/** Points packages for sale (`GET /point-packages`). Only fetched while `enabled`. */
export function usePointPackages({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: paymentsKeys.packages(), queryFn: listPointPackages, enabled });
}

/** Starts a purchase (`POST /payments`). The caller redirects to `checkoutUrl`. */
export function useCreatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPayment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paymentsKeys.all }),
  });
}

/** Sends the Sham Cash proof of one payment. On success the payment cache holds the new status. */
export function useSubmitPaymentProof(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SubmitPaymentProofRequest) => submitPaymentProof(id, body),
    onSuccess: (payment: Payment) => {
      queryClient.setQueryData(paymentsKeys.detail(id), payment);
      void queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
    },
  });
}
