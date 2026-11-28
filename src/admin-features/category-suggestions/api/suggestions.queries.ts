import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApproveSuggestionRequest, SuggestionListParams } from '../schemas/suggestion.schema';
import { approveSuggestion, getSuggestions, rejectSuggestion } from './suggestions.api';
import { adminDashboardKey, suggestionKeys } from './suggestions.keys';

/** Pending suggestions. Keeps the previous page on screen while the next one loads. */
export function useSuggestions(params: SuggestionListParams) {
  return useQuery({
    queryKey: suggestionKeys.list(params),
    queryFn: () => getSuggestions(params),
    placeholderData: keepPreviousData,
  });
}

/** A decision removes the suggestion from the list and changes the sidebar badge. */
function useInvalidateAfterDecision() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: suggestionKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: adminDashboardKey }),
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

/** Rejects a suggestion. Errors: 404, 409 `INVALID_STATE_TRANSITION` (already decided). */
export function useRejectSuggestion() {
  const invalidate = useInvalidateAfterDecision();
  return useMutation({ mutationFn: rejectSuggestion, onSuccess: invalidate });
}
