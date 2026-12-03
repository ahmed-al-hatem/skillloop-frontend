import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import type { ServiceCard } from '@/features/services';
import { apiError, withScenario } from '@/mocks/utils';
import {
  CreateVerificationRequestSchema,
  LinkInputSchema,
  LinkUpdateSchema,
  type MyVerification,
  type PublicProfile,
} from '../schemas/profile.schema';
import {
  hasBadge,
  mockLinks,
  mockPublicProfiles,
  mockVerifications,
  NOT_ACTIVATED,
  sampleProviderLinks,
} from './profile.data';
import { profileCategoriesHandlers } from './profile-categories.handlers';
import { mockProfileCategories } from './profile-categories.data';

const DEFAULT_MAX_LINKS = 10;

/**
 * Public profile of a provider who only exists in the services mock (the «الملف الشخصي» link of a
 * service). Features can't import each other's mocks, so this asks the mocked `GET /services`
 * (MSW answers it too) and builds the profile from that provider's active services.
 */
async function providerProfileFromServices(id: string): Promise<PublicProfile | undefined> {
  const res = await fetch(`${env.API_URL}/services?pageSize=50`);
  if (!res.ok) return undefined;
  const { data } = (await res.json()) as { data: ServiceCard[] };
  const services = data.filter((service) => service.provider.id === id);
  if (services.length === 0) return undefined;
  const { provider } = services[0];
  return {
    id,
    fullName: provider.fullName,
    photoUrl: provider.photoUrl,
    bio: null,
    city: null,
    ratingAvg: provider.ratingAvg,
    ratingCount: provider.ratingCount,
    completedBookingsCount: services.reduce((sum, service) => sum + service.completedCount, 0),
    memberSince: '2026-09-15T09:00:00Z',
    hasVerifiedBadge: provider.hasVerifiedBadge ?? false,
    categories: [],
    links: mockLinks[id] ?? sampleProviderLinks(id),
    services,
  };
}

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

const REAPPLY_MS = 7 * 24 * 60 * 60 * 1000; // `badge.reapply_days` (VER-06)

function myVerification(userId: string): MyVerification {
  const latest = mockVerifications[userId]?.at(-1) ?? null;
  const closedAt =
    latest?.status === 'REJECTED'
      ? latest.reviewedAt
      : latest?.status === 'REVOKED'
        ? latest.revokedAt
        : null;
  const reopensAt = closedAt ? new Date(new Date(closedAt).getTime() + REAPPLY_MS) : null;
  return {
    hasVerifiedBadge: hasBadge(userId),
    latestRequest: latest,
    canRequestAt: reopensAt && reopensAt.getTime() > Date.now() ? reopensAt.toISOString() : null,
  };
}

/* Links, the badge request and public profiles live in memory until the page reloads. */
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
    if (links.length >= DEFAULT_MAX_LINKS) return apiError('LIMIT_REACHED', 422);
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

  http.get(`${env.API_URL}/me/verification`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    return HttpResponse.json(myVerification(userId));
  }),

  http.post(`${env.API_URL}/me/verification`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    if (NOT_ACTIVATED[userId]) return apiError(NOT_ACTIVATED[userId], 403);

    const parsed = CreateVerificationRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!parsed.success) return validationError(parsed.error.issues);

    // VER-02: one pending request at a time, and none while the badge is active.
    const { latestRequest, canRequestAt } = myVerification(userId);
    if (latestRequest?.status === 'PENDING' || latestRequest?.status === 'APPROVED') {
      return apiError('ALREADY_EXISTS', 409);
    }
    if (canRequestAt) {
      return apiError('BADGE_REAPPLY_TOO_SOON', 422, [
        { field: 'canRequestAt', message: canRequestAt },
      ]);
    }

    const created = {
      id: crypto.randomUUID(),
      status: 'PENDING' as const,
      links: parsed.data.links,
      note: parsed.data.note || null,
      reviewReason: null,
      reviewedAt: null,
      revokedReason: null,
      revokedAt: null,
      createdAt: new Date().toISOString(),
    };
    (mockVerifications[userId] ??= []).push(created);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.get(`${env.API_URL}/users/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    // Unknown and suspended members both answer 404 (no suspended profile is mirrored here).
    const profile = mockPublicProfiles[String(params.id)];
    if (!profile) {
      const provider = await providerProfileFromServices(String(params.id));
      return provider ? HttpResponse.json(provider) : apiError('NOT_FOUND', 404);
    }
    return HttpResponse.json({
      ...profile,
      hasVerifiedBadge: hasBadge(profile.id),
      links: mockLinks[profile.id] ?? [],
      categories: mockProfileCategories[profile.id] ?? [],
    });
  }),

  ...profileCategoriesHandlers,
];
