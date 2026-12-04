import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { TransactionType } from '../schemas/transaction.schema';
import { getWallet, listWalletTransactions } from './wallet.api';

export const walletKeys = {
  all: ['wallet'] as const,
  balance: () => [...walletKeys.all, 'balance'] as const,
  transactions: (type: TransactionType | null, pageSize: number) =>
    [...walletKeys.all, 'transactions', type, pageSize] as const,
};

/** Transactions per «حمّل المزيد» page in the wallet tab. */
export const TRANSACTIONS_PAGE_SIZE = 10;

/**
 * The logged-in member's balance (`GET /wallet`).
 * Pass `enabled: false` when nobody is logged in, so no request is sent.
 * Invalidate `walletKeys.all` after anything that moves points (booking, confirm, cancel…).
 */
export function useWallet({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: walletKeys.balance(),
    queryFn: getWallet,
    enabled,
  });
}

/**
 * My transactions, newest first, `pageSize` at a time («حمّل المزيد»). `null` = all types.
 * Pass `enabled: false` when nobody is logged in, so no request is sent.
 */
export function useWalletTransactions(
  type: TransactionType | null,
  pageSize = TRANSACTIONS_PAGE_SIZE,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useInfiniteQuery({
    enabled,
    queryKey: walletKeys.transactions(type, pageSize),
    queryFn: ({ pageParam }) =>
      listWalletTransactions({ type: type ?? undefined, page: pageParam, pageSize }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page * meta.pageSize < meta.total ? meta.page + 1 : undefined,
  });
}
