import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import {
  ApproveSuggestionRequestSchema,
  MergeSuggestionRequestSchema,
  type CategorySuggestion,
} from '../schemas/suggestion.schema';
import { mockReviewer, suggestionFixtures } from './suggestions.fixtures';

/** In-memory store: a decision shows up in the following GETs until the page reloads. */
const store = new Map(suggestionFixtures.map((s) => [s.id, structuredClone(s)]));

const base = `${env.API_URL}/admin/category-suggestions`;

const decided = (status: CategorySuggestion['status']) =>
  ({
    status,
    reviewedBy: mockReviewer,
    reviewedAt: new Date().toISOString(),
  }) satisfies Partial<CategorySuggestion>;

export const categorySuggestionsAdminHandlers = [
  http.get(base, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const status = new URL(request.url).searchParams.get('status') ?? 'PENDING';
    const items = empty
      ? []
      : [...store.values()]
          .filter((s) => s.status === status)
          .sort((a, b) => b.requestCount - a.requestCount);
    return HttpResponse.json(paginate(items, request.url));
  }),

  http.post(`${base}/:id/approve`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const suggestion = store.get(String(params.id));
    if (!suggestion) return apiError('NOT_FOUND', 404);
    const body = ApproveSuggestionRequestSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      const details = body.error.issues.map((i) => ({
        field: String(i.path[0] ?? ''),
        message: i.message,
      }));
      return apiError('VALIDATION_ERROR', 400, details);
    }
    if (suggestion.status !== 'PENDING') return apiError('INVALID_STATE_TRANSITION', 409);
    const { nameAr, nameEn, slug, icon } = body.data;
    const taken = [...store.values()].some(
      (s) =>
        s.resultCategory &&
        (s.resultCategory.nameAr === nameAr ||
          s.resultCategory.nameEn === nameEn ||
          s.resultCategory.slug === slug),
    );
    if (taken) return apiError('ALREADY_EXISTS', 409, undefined, 'يوجد تصنيف بهذا الاسم');
    Object.assign(suggestion, decided('APPROVED'), {
      resultCategory: {
        id: crypto.randomUUID(),
        nameAr,
        nameEn,
        slug,
        icon: icon ?? 'general',
        isOther: false,
        sortOrder: store.size,
      },
    });
    return HttpResponse.json(suggestion);
  }),

  http.post(`${base}/:id/merge`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const suggestion = store.get(String(params.id));
    if (!suggestion) return apiError('NOT_FOUND', 404);
    const body = MergeSuggestionRequestSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return apiError('VALIDATION_ERROR', 400, [{ field: 'categoryId', message: 'اختر تصنيفاً' }]);
    }
    if (suggestion.status !== 'PENDING') return apiError('INVALID_STATE_TRANSITION', 409);
    // The categories store belongs to the categories mock: read it through MSW, like the app does.
    const categories = await fetch(`${env.API_URL}/admin/categories`, { headers: request.headers })
      .then(
        (r) => r.json() as Promise<{ data: NonNullable<CategorySuggestion['resultCategory']>[] }>,
      )
      .catch(() => ({ data: [] }));
    const target = categories.data.find((c) => c.id === body.data.categoryId);
    if (!target) return apiError('NOT_FOUND', 404);
    const { id, nameAr, nameEn, slug, icon, isOther, sortOrder } = target;
    Object.assign(suggestion, decided('MERGED'), {
      resultCategory: { id, nameAr, nameEn, slug, icon, isOther, sortOrder },
    });
    return HttpResponse.json(suggestion);
  }),

  http.post(`${base}/:id/reject`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const suggestion = store.get(String(params.id));
    if (!suggestion) return apiError('NOT_FOUND', 404);
    if (suggestion.status !== 'PENDING') return apiError('INVALID_STATE_TRANSITION', 409);
    Object.assign(suggestion, decided('REJECTED'));
    return HttpResponse.json(suggestion);
  }),
];
