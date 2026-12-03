import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, withScenario } from '@/mocks/utils';
import { AddProfileCategoryRequestSchema } from '../schemas/profile.schema';
import { mockProfileCategories, profileCategoryOptions } from './profile-categories.data';

const DEFAULT_MAX_PROFILE_CATEGORIES = 10;

/** Member id from a valid fake access token `mock-access.<userId>.<expiresAtMs>` (see auth mocks). */
function userIdFromRequest(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const [kind, userId, expiresAt] = token.split('.');
  if (kind !== 'mock-access' || Number(expiresAt) < Date.now()) return undefined;
  return userId;
}

const fieldError = (field: string, message: string) =>
  apiError('VALIDATION_ERROR', 400, [{ field, message }]);

/** `/me/categories`: one list of active categories, with a name for "Other". */
export const profileCategoriesHandlers = [
  http.get(`${env.API_URL}/me/categories`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    return HttpResponse.json({ data: empty ? [] : (mockProfileCategories[userId] ?? []) });
  }),

  http.post(`${env.API_URL}/me/categories`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const parsed = AddProfileCategoryRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return fieldError(issue.path.join('.'), issue.message);
    }
    const { categoryId } = parsed.data;
    const customName = parsed.data.customName?.replace(/\s+/g, ' ') ?? null;
    const category = profileCategoryOptions.find((item) => item.id === categoryId);
    if (!category) return apiError('NOT_FOUND', 404);
    if (category.isOther && !customName) return fieldError('customName', 'Required for Other');
    if (!category.isOther && customName) return fieldError('customName', 'Only for Other');

    const mine = (mockProfileCategories[userId] ??= []);
    const duplicate = mine.some(
      (item) =>
        item.category.id === categoryId &&
        item.customName?.toLowerCase() === customName?.toLowerCase(),
    );
    if (duplicate) return apiError('ALREADY_EXISTS', 409);
    if (mine.length >= DEFAULT_MAX_PROFILE_CATEGORIES) return apiError('LIMIT_REACHED', 422);

    const item = { id: crypto.randomUUID(), category, customName };
    mine.push(item);
    return HttpResponse.json(item, { status: 201 });
  }),

  http.delete(`${env.API_URL}/me/categories/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const items = mockProfileCategories[userId] ?? [];
    const index = items.findIndex((item) => item.id === params.id);
    if (index === -1) return apiError('NOT_FOUND', 404);
    items.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
