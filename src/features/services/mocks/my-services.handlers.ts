import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario, type ApiErrorDetail } from '@/mocks/utils';
import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import {
  CreateServiceRequestSchema,
  MAX_ACTIVE_SERVICES,
  UpdateServiceRequestSchema,
} from '../schemas/service-request.schema';
import { ServiceStatusSchema, type Service, type ServiceStatus } from '../schemas/service.schema';
import { mockCategories, mockServices } from './services.data';

/** Member id from a valid fake access token `mock-access.<userId>.<expiresAtMs>` (see auth mocks). */
function userIdFromRequest(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const [kind, userId, expiresAt] = token.split('.');
  if (kind !== 'mock-access' || Number(expiresAt) < Date.now()) return undefined;
  return userId;
}

/**
 * Seed accounts that can't create or edit services yet (features can't import each other's mocks,
 * so these mirror `features/auth/mocks/auth.data.ts`). Other accounts are treated as activated.
 */
const NOT_ACTIVATED: Record<string, 'EMAIL_NOT_VERIFIED' | 'PHONE_REQUIRED'> = {
  // unverified@skillloop.test
  '5c2e8f1a-7d4b-4a9e-b3c6-8e1f2a3b4c5d': 'EMAIL_NOT_VERIFIED',
  // google@skillloop.test (no phone)
  '7e4a1b9c-2d6f-4c8e-a5b7-1c9d3e5f7a2b': 'PHONE_REQUIRED',
};

/* Pricing (SRS 3.3, 3.4). Every seed category starts with the same factors (SRS 6.4). */
const CATEGORY = { baseRate: 80, basePoints: 120, minPoints: 60, maxPoints: 500 };
const LEVEL = { BEGINNER: 1, INTERMEDIATE: 1.25, EXPERT: 1.5 } as const;
const COMPLEXITY = { SIMPLE: 1, MEDIUM: 1.3, COMPLEX: 1.6 } as const;

type PricingFields = Pick<Service, 'type' | 'durationMinutes' | 'level' | 'complexity'>;

function quote({ type, durationMinutes, level, complexity }: PricingFields) {
  const raw =
    type === 'SESSION'
      ? ((durationMinutes ?? 60) / 60) * CATEGORY.baseRate * LEVEL[level ?? 'BEGINNER']
      : CATEGORY.basePoints * COMPLEXITY[complexity ?? 'SIMPLE'];
  const clamp = (n: number) => Math.min(Math.max(n, CATEGORY.minPoints), CATEGORY.maxPoints);
  const suggested = clamp(Math.round(raw / 5) * 5);
  return {
    suggested,
    minAllowed: Math.max(Math.ceil(suggested * 0.8), CATEGORY.minPoints),
    maxAllowed: Math.min(Math.floor(suggested * 1.2), CATEGORY.maxPoints),
    categoryMin: CATEGORY.minPoints,
    categoryMax: CATEGORY.maxPoints,
  };
}

const ownedBy = (userId: string) => mockServices.filter((s) => s.provider.id === userId);
const activeCount = (userId: string) => ownedBy(userId).filter((s) => s.status === 'ACTIVE').length;

/** Zod issues → `VALIDATION_ERROR` details (`field`, `message`), like the API. */
function validationError(issues: { path: PropertyKey[]; message: string }[]) {
  const details: ApiErrorDetail[] = issues.map((i) => ({
    field: i.path.join('.'),
    message: i.message,
  }));
  return apiError('VALIDATION_ERROR', 400, details);
}

/** Category exists, and 'Other' has `customCategoryName` (only checks the API can do). */
function categoryIssues(service: Pick<Service, 'customCategoryName'> & { categoryId: string }) {
  const category = mockCategories.find((c) => c.id === service.categoryId);
  if (!category) return [{ path: ['categoryId'], message: 'Category not found' }];
  if (category.isOther && !service.customCategoryName) {
    return [{ path: ['customCategoryName'], message: 'Required for the Other category' }];
  }
  return [];
}

function priceInRange(service: PricingFields & { pricePoints: number }) {
  const { minAllowed, maxAllowed } = quote(service);
  return service.pricePoints >= minAllowed && service.pricePoints <= maxAllowed;
}

const PRICING_FIELDS = [
  'categoryId',
  'durationMinutes',
  'level',
  'complexity',
  'pricePoints',
] as const;

/** ACTIVE → PAUSED / ARCHIVED, PAUSED → ACTIVE / ARCHIVED. ARCHIVED is final (openapi). */
const TRANSITIONS: Record<ServiceStatus, ServiceStatus[]> = {
  ACTIVE: ['PAUSED', 'ARCHIVED'],
  PAUSED: ['ACTIVE', 'ARCHIVED'],
  ARCHIVED: [],
};

/** Shown as the provider of a new service when the member owns none yet. */
const fallbackProvider = (id: string): UserSummary => ({
  id,
  fullName: 'عضو SkillLoop',
  photoUrl: null,
  ratingAvg: 0,
  ratingCount: 0,
  hasVerifiedBadge: false,
});

/*
 * Services live in memory: changes last until the page reloads. The first-service gift points
 * (`FIRST_SERVICE_BONUS`) are not added here — the wallet mock belongs to another feature.
 */
export const myServicesHandlers = [
  http.get(`${env.API_URL}/me/services`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const status = ServiceStatusSchema.safeParse(new URL(request.url).searchParams.get('status'));
    const items = empty
      ? []
      : ownedBy(userId)
          .filter((s) => !status.success || s.status === status.data)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return HttpResponse.json(paginate(items, request.url));
  }),

  http.get(`${env.API_URL}/pricing/quote`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    if (!userIdFromRequest(request)) return apiError('UNAUTHENTICATED', 401);

    const params = new URL(request.url).searchParams;
    const type = params.get('type');
    if (!mockCategories.some((c) => c.id === params.get('categoryId'))) {
      return apiError('NOT_FOUND', 404);
    }
    if (type !== 'SESSION' && type !== 'DELIVERABLE') {
      return apiError('VALIDATION_ERROR', 400, [{ field: 'type', message: 'Invalid type' }]);
    }
    return HttpResponse.json(
      quote({
        type,
        durationMinutes: Number(params.get('durationMinutes')) === 120 ? 120 : 60,
        level: (params.get('level') as Service['level']) ?? null,
        complexity: (params.get('complexity') as Service['complexity']) ?? null,
      }),
    );
  }),

  http.post(`${env.API_URL}/services`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    if (NOT_ACTIVATED[userId]) return apiError(NOT_ACTIVATED[userId], 403);

    const parsed = CreateServiceRequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return validationError(parsed.error.issues);
    const body = parsed.data;
    const issues = categoryIssues({ ...body, customCategoryName: body.customCategoryName ?? null });
    if (issues.length) return validationError(issues);

    const fields = {
      type: body.type,
      durationMinutes: body.durationMinutes ?? null,
      level: body.level ?? null,
      mode: body.mode ?? null,
      deliveryDays: body.deliveryDays ?? null,
      complexity: body.complexity ?? null,
    };
    if (!priceInRange({ ...fields, pricePoints: body.pricePoints })) {
      return apiError('PRICE_OUT_OF_RANGE', 422);
    }
    if (activeCount(userId) >= MAX_ACTIVE_SERVICES) return apiError('LIMIT_REACHED', 422);

    const now = new Date().toISOString();
    const service: Service = {
      id: crypto.randomUUID(),
      title: body.title,
      description: body.description,
      category: mockCategories.find((c) => c.id === body.categoryId)!,
      customCategoryName: body.customCategoryName ?? null,
      ...fields,
      pricePoints: body.pricePoints,
      suggestedPoints: quote(fields).suggested,
      ratingAvg: 0,
      ratingCount: 0,
      completedCount: 0,
      provider: ownedBy(userId)[0]?.provider ?? fallbackProvider(userId),
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    };
    // First published service of the member: 80 gift points (`FIRST_SERVICE_BONUS`, once).
    const giftPoints = ownedBy(userId).length === 0 ? 80 : 0;
    mockServices.push(service);
    return HttpResponse.json({ ...service, giftPoints }, { status: 201 });
  }),

  http.patch(`${env.API_URL}/services/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    const service = mockServices.find((s) => s.id === params.id);
    if (!service) return apiError('NOT_FOUND', 404);
    if (service.provider.id !== userId) return apiError('FORBIDDEN', 403);
    if (NOT_ACTIVATED[userId]) return apiError(NOT_ACTIVATED[userId], 403);

    const parsed = UpdateServiceRequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return validationError(parsed.error.issues);
    const body = parsed.data;
    // The other type's fields must stay empty; `type` itself can't change (SRV-05).
    const wrongType =
      service.type === 'SESSION'
        ? (['deliveryDays', 'complexity'] as const)
        : (['durationMinutes', 'level', 'mode'] as const);
    const misplaced = wrongType.filter((field) => body[field] !== undefined);
    if (misplaced.length) {
      return validationError(misplaced.map((f) => ({ path: [f], message: 'Not for this type' })));
    }

    const next = { ...service, ...body, categoryId: body.categoryId ?? service.category.id };
    const issues = categoryIssues(next);
    if (issues.length) return validationError(issues);
    if (PRICING_FIELDS.some((f) => body[f] !== undefined) && !priceInRange(next)) {
      return apiError('PRICE_OUT_OF_RANGE', 422);
    }

    const { categoryId, ...rest } = next;
    Object.assign(service, rest, {
      category: mockCategories.find((c) => c.id === categoryId)!,
      suggestedPoints: quote(next).suggested,
      updatedAt: new Date().toISOString(),
    });
    return HttpResponse.json(service);
  }),

  http.patch(`${env.API_URL}/services/:id/status`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    const service = mockServices.find((s) => s.id === params.id);
    if (!service) return apiError('NOT_FOUND', 404);
    if (service.provider.id !== userId) return apiError('FORBIDDEN', 403);

    const body = (await request.json().catch(() => null)) as { status?: unknown } | null;
    const status = ServiceStatusSchema.safeParse(body?.status);
    if (!status.success) {
      return apiError('VALIDATION_ERROR', 400, [{ field: 'status', message: 'Invalid status' }]);
    }
    if (!TRANSITIONS[service.status].includes(status.data)) {
      return apiError('INVALID_STATE_TRANSITION', 409);
    }
    if (status.data === 'ACTIVE' && activeCount(userId) >= MAX_ACTIVE_SERVICES) {
      return apiError('LIMIT_REACHED', 422);
    }

    Object.assign(service, { status: status.data, updatedAt: new Date().toISOString() });
    return HttpResponse.json(service);
  }),
];
