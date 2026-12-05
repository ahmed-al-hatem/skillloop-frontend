import { categorySuggestions } from '@/mocks/category-suggestions';
import { CategorySuggestionSchema } from '../schemas/suggestion.schema';

export { mockReviewer } from '@/mocks/category-suggestions';
export const suggestionFixtures = categorySuggestions.map((suggestion) =>
  CategorySuggestionSchema.parse(suggestion),
);
