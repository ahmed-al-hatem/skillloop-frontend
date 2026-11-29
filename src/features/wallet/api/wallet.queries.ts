import { useQuery } from '@tanstack/react-query';
import { getWallet } from './wallet.api';

export const walletKeys = {
  all: ['wallet'] as const,
  balance: () => [...walletKeys.all, 'balance'] as const,
};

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
