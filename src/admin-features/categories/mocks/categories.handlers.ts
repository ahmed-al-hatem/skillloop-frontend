import { http, HttpResponse, type DefaultBodyType } from 'msw';
import type { z } from 'zod';
import { env } from '@/config/env';
import { apiError, withScenario } from '@/mocks/utils';
import {
  CategoryCreateSchema,
  CategoryUpdateSchema,
  type Category,
} from '../schemas/category.schema';
import { categoryFixtures } from './categories.fixtures';

/** In-memory store: creates and edits show up in the following GETs until the page reloads. */
const store = new Map(categoryFixtures.map((c) => [c.id, structuredClone(c)]));

const base = `${env.API_URL}/admin/categories`;

const sorted = () => [...store.values()].sort((a, b) => a.sortOrder - b.sortOrder);

function validationError(error: z.ZodError) {
  const details = error.issues.map((i) => ({ field: String(i.path[0] ?? ''), message: i.message }));
  return apiError('VALIDATION_ERROR', 400, details);
}

/** Names are unique (case-insensitive) in either language. */
function nameTaken(body: { nameAr?: string; nameEn?: string }, exceptId?: string) {
  const same = (a: string, b?: string) => b !== undefined && a.toLowerCase() === b.toLowerCase();
  return sorted().some(
    (c) => c.id !== exceptId && (same(c.nameAr, body.nameAr) || same(c.nameEn, body.nameEn)),
  );
}

async function readJson(request: Request): Promise<DefaultBodyType> {
  return request.json().catch(() => null);
}

export const categoriesAdminHandlers = [
  http.get(base, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    return HttpResponse.json({ data: empty ? [] : sorted() });
  }),

  http.post(base, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const body = CategoryCreateSchema.safeParse(await readJson(request));
    if (!body.success) return validationError(body.error);
    if (nameTaken(body.data) || sorted().some((c) => c.slug === body.data.slug)) {
      return apiError('ALREADY_EXISTS', 409);
    }
    const now = new Date().toISOString();
    // New categories go before «أخرى», which always stays last.
    const lastNormal = Math.max(
      0,
      ...sorted()
        .filter((c) => !c.isOther)
        .map((c) => c.sortOrder),
    );
    const category: Category = {
      id: crypto.randomUUID(),
      icon: 'general',
      isActive: true,
      sortOrder: lastNormal + 1,
      ...body.data,
      isOther: false,
      createdAt: now,
      updatedAt: now,
      servicesCount: 0,
    };
    store.set(category.id, category);
    return HttpResponse.json(category, { status: 201 });
  }),

  http.patch(`${base}/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const category = store.get(String(params.id));
    if (!category) return apiError('NOT_FOUND', 404);
    const body = CategoryUpdateSchema.safeParse(await readJson(request));
    if (!body.success) return validationError(body.error);
    const next = { ...category, ...body.data };
    if (next.maxPoints < next.minPoints) {
      return apiError('VALIDATION_ERROR', 400, [
        { field: 'maxPoints', message: 'Must be >= minPoints' },
      ]);
    }
    if (category.isOther && body.data.isActive === false) {
      return apiError('VALIDATION_ERROR', 400, [
        { field: 'isActive', message: "The 'Other' category cannot be deactivated" },
      ]);
    }
    if (nameTaken(body.data, category.id)) return apiError('ALREADY_EXISTS', 409);
    Object.assign(category, body.data, { updatedAt: new Date().toISOString() });
    return HttpResponse.json(category);
  }),
];
