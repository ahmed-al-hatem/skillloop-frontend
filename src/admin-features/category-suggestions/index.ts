// Public API of the admin category-suggestions feature. Other code imports ONLY from
// '@/admin-features/category-suggestions'. Mocks are never exported here.
export { suggestionKeys } from './api/suggestions.keys';
export { categorySuggestionsRoutes } from './routes';
export {
  useApproveSuggestion,
  useRejectSuggestion,
  useSuggestions,
} from './api/suggestions.queries';
export {
  ApproveSuggestionRequestSchema,
  CategorySuggestionSchema,
  SuggestionListParamsSchema,
  SuggestionStatusSchema,
  type ApproveSuggestionRequest,
  type CategorySuggestion,
  type SuggestionListParams,
  type SuggestionStatus,
} from './schemas/suggestion.schema';
