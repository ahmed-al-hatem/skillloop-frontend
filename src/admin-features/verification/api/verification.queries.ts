import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { memberKeys } from '@/admin-features/members';
import type { VerificationParams } from '../verification.schema';
import {
  decideVerificationRequest,
  getVerificationRequest,
  listVerificationRequests,
  revokeVerifiedBadge,
} from './verification.api';

const key = ['admin', 'verification'] as const;

export function useVerificationRequests(params: VerificationParams) {
  return useQuery({
    queryKey: [...key, 'list', params],
    queryFn: () => listVerificationRequests(params),
  });
}

export function useVerificationRequest(id: string) {
  return useQuery({
    queryKey: [...key, 'detail', id],
    queryFn: () => getVerificationRequest(id),
    enabled: Boolean(id),
  });
}

type Action = { id: string; userId: string } & (
  { action: 'approve' } | { action: 'reject' | 'revoke'; reason: string }
);

export function useVerificationAction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: Action) => {
      if (input.action === 'revoke') {
        await revokeVerifiedBadge(input.userId, input.reason);
        return;
      }
      await decideVerificationRequest(
        input.id,
        input.action,
        'reason' in input ? input.reason : undefined,
      );
    },
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: key }),
        client.invalidateQueries({ queryKey: memberKeys.all }),
      ]);
    },
  });
}
