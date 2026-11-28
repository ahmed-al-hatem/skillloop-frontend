import { api } from '@/shared/api/client';
import { paginatedSchema, type Paginated } from '@/shared/api/types';
import {
  CategorySuggestionSchema,
  type ApproveSuggestionRequest,
  type CategorySuggestion,
  type MergeSuggestionRequest,
  type SuggestionListParams,
} from '../schemas/suggestion.schema';

const SuggestionsPageSchema = paginatedSchema(CategorySuggestionSchema);
const base = '/admin/category-suggestions';

/** `GET /admin/category-suggestions` — pending by default, most requested first. */
export async function getSuggestions(
  params: SuggestionListParams,
): Promise<Paginated<CategorySuggestion>> {
  const res = await api.get(base, { params });
  return SuggestionsPageSchema.parse(res.data);
}

/** `POST …/{id}/approve` — creates the category and moves the linked skills and services into it. */
export async function approveSuggestion(
  id: string,
  body: ApproveSuggestionRequest,
): Promise<CategorySuggestion> {
  const res = await api.post(`${base}/${id}/approve`, body);
  return CategorySuggestionSchema.parse(res.data);
}

/** `POST …/{id}/merge` — moves the linked skills and services into an existing category. */
export async function mergeSuggestion(
  id: string,
  body: MergeSuggestionRequest,
): Promise<CategorySuggestion> {
  const res = await api.post(`${base}/${id}/merge`, body);
  return CategorySuggestionSchema.parse(res.data);
}

/** `POST …/{id}/reject` — no body. Skills and services stay under «أخرى» with their custom name. */
export async function rejectSuggestion(id: string): Promise<CategorySuggestion> {
  const res = await api.post(`${base}/${id}/reject`);
  return CategorySuggestionSchema.parse(res.data);
}
