import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, withScenario } from '@/mocks/utils';
import { LinkInputSchema, LinkUpdateSchema, MAX_LINKS } from '../schemas/profile.schema';
import { mockLinks, mockPublicProfiles } from './profile.data';

/** Member id from a valid fake access token `mock-access.<userId>.<expiresAtMs>` (see auth mocks). */
function userIdFromRequest(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const [kind, userId, expiresAt] = token.split('.');
  if (kind !== 'mock-access' || Number(expiresAt) < Date.now()) return undefined;
  return userId;
}

/** Zod issues → `VALIDATION_ERROR` details (`field`, `message`), like the API. */
const validationError = (issues: { path: PropertyKey[]; message: string }[]) =>
  apiError(
    'VALIDATION_ERROR',
    400,
    issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
  );

/* Links and public profiles live in memory until the page reloads. */
export const profileHandlers = [
  http.get(`${env.API_URL}/me/links`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    return HttpResponse.json({ data: empty ? [] : (mockLinks[userId] ?? []) });
  }),

  http.post(`${env.API_URL}/me/links`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const parsed = LinkInputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return validationError(parsed.error.issues);
    const links = (mockLinks[userId] ??= []);
    if (links.length >= MAX_LINKS) return apiError('LIMIT_REACHED', 422);
    const link = { id: crypto.randomUUID(), ...parsed.data };
    links.push(link);
    return HttpResponse.json(link, { status: 201 });
  }),

  http.patch(`${env.API_URL}/me/links/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const link = mockLinks[userId]?.find((l) => l.id === params.id);
    if (!link) return apiError('NOT_FOUND', 404);
    const parsed = LinkUpdateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return validationError(parsed.error.issues);
    Object.assign(link, parsed.data);
    return HttpResponse.json(link);
  }),

  http.delete(`${env.API_URL}/me/links/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const links = mockLinks[userId] ?? [];
    const index = links.findIndex((l) => l.id === params.id);
    if (index === -1) return apiError('NOT_FOUND', 404);
    links.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${env.API_URL}/users/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    // Unknown and suspended members both answer 404 (no suspended profile is mirrored here).
    const profile = mockPublicProfiles[String(params.id)];
    if (!profile) return apiError('NOT_FOUND', 404);
    return HttpResponse.json({
      ...profile,
      links: mockLinks[profile.id] ?? [],
    });
  }),
];
