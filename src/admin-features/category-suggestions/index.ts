// Public API of the admin category-suggestions feature. Other code imports ONLY from
// '@/admin-features/category-suggestions'. Mocks are never exported here.
export { suggestionKeys } from './api/suggestions.keys';
export { categorySuggestionsRoutes } from './routes';
export {
  useApproveSuggestion,
  useMergeSuggestion,
  useRejectSuggestion,
  useSuggestions,
} from './api/suggestions.queries';
export {
  ApproveSuggestionRequestSchema,
  CategorySuggestionSchema,
  MergeSuggestionRequestSchema,
  SuggestionListParamsSchema,
  SuggestionStatusSchema,
  type ApproveSuggestionRequest,
  type CategorySuggestion,
  type MergeSuggestionRequest,
  type SuggestionListParams,
  type SuggestionStatus,
} from './schemas/suggestion.schema';
