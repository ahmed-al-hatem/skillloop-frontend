import { hashKey, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiRequestError } from '@/shared/api/client';
import { QUERY_RETRY } from '@/shared/constants/query';
import type { PointsAdjustmentRequest, SuspendRequest } from '../schemas/member-forms.schema';
import type { MemberListParams } from '../schemas/member.schema';
import {
  adjustMemberPoints,
  getMember,
  getMembers,
  suspendMember,
  unsuspendMember,
} from './members.api';
import { adminDashboardKey, memberKeys } from './members.keys';

/** Members list. Keeps the previous page on screen while the next one loads. */
export function useMembers(params: MemberListParams) {
  return useQuery({
    queryKey: memberKeys.list(params),
    queryFn: () => getMembers(params),
    placeholderData: (previous, query) => {
      const oldParams = query?.queryKey[3];
      if (
        oldParams &&
        hashKey(memberKeys.list({ ...oldParams, page: params.page, pageSize: params.pageSize })) ===
          hashKey(memberKeys.list(params))
      ) {
        return previous;
      }
    },
  });
}

/** One member with wallet counters and the last 20 transactions. A 404 is final (no retry). */
export function useMember(id: string | undefined) {
  return useQuery({
    queryKey: memberKeys.detail(id ?? ''),
    queryFn: () => getMember(id ?? ''),
    enabled: Boolean(id),
    retry: (failureCount, error) =>
      !(error instanceof ApiRequestError && error.status === 404) && failureCount < QUERY_RETRY,
  });
}

/** Refreshes everything a member mutation can change: detail, lists and dashboard counters. */
function useInvalidateMember() {
  const queryClient = useQueryClient();
  return (id: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: memberKeys.detail(id) }),
      queryClient.invalidateQueries({ queryKey: memberKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: adminDashboardKey }),
    ]);
}

export function useSuspendMember(id: string) {
  const invalidate = useInvalidateMember();
  return useMutation({
    mutationFn: (body: SuspendRequest) => suspendMember(id, body),
    onSuccess: () => invalidate(id),
  });
}

export function useUnsuspendMember(id: string) {
  const invalidate = useInvalidateMember();
  return useMutation({
    mutationFn: () => unsuspendMember(id),
    onSuccess: () => invalidate(id),
  });
}

/** Errors: 422 `INSUFFICIENT_POINTS` when the balance would go below 0 (show its message). */
export function useAdjustPoints(id: string) {
  const invalidate = useInvalidateMember();
  return useMutation({
    mutationFn: (body: PointsAdjustmentRequest) => adjustMemberPoints(id, body),
    onSuccess: () => invalidate(id),
  });
}
