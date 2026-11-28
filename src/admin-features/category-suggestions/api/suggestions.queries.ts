import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoryKeys } from '@/admin-features/categories';
import type {
  ApproveSuggestionRequest,
  MergeSuggestionRequest,
  SuggestionListParams,
} from '../schemas/suggestion.schema';
import {
  approveSuggestion,
  getSuggestions,
  mergeSuggestion,
  rejectSuggestion,
} from './suggestions.api';
import { adminDashboardKey, suggestionKeys } from './suggestions.keys';

/** Pending suggestions. Keeps the previous page on screen while the next one loads. */
export function useSuggestions(params: SuggestionListParams) {
  return useQuery({
    queryKey: suggestionKeys.list(params),
    queryFn: () => getSuggestions(params),
    placeholderData: keepPreviousData,
  });
}

/**
 * A decision removes the suggestion from the list and changes the sidebar badge.
 * Approve and merge also change the categories (a new one, or more services in one).
 */
function useInvalidateAfterDecision() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: suggestionKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: adminDashboardKey }),
      queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
    ]);
}

/**
 * Approves a suggestion as a new category.
 * Errors: 400 `VALIDATION_ERROR`, 404, 409 `INVALID_STATE_TRANSITION` (already decided) or
 * `ALREADY_EXISTS` (a category with that name exists).
 */
export function useApproveSuggestion() {
  const invalidate = useInvalidateAfterDecision();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ApproveSuggestionRequest }) =>
      approveSuggestion(id, body),
    onSuccess: invalidate,
  });
}

/** Merges a suggestion into an existing category. Errors: 400, 404, 409 (already decided). */
export function useMergeSuggestion() {
  const invalidate = useInvalidateAfterDecision();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: MergeSuggestionRequest }) =>
      mergeSuggestion(id, body),
    onSuccess: invalidate,
  });
}

/** Rejects a suggestion. Errors: 404, 409 `INVALID_STATE_TRANSITION` (already decided). */
export function useRejectSuggestion() {
  const invalidate = useInvalidateAfterDecision();
  return useMutation({ mutationFn: rejectSuggestion, onSuccess: invalidate });
}
