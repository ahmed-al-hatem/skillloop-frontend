import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { ServiceStatusSchema, type Service } from '../schemas/service.schema';
import { mockCategories, mockServices } from './services.data';

/** Member id from a valid fake access token `mock-access.<userId>.<expiresAtMs>` (see auth mocks). */
function userIdFromRequest(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const [kind, userId, expiresAt] = token.split('.');
  if (kind !== 'mock-access' || Number(expiresAt) < Date.now()) return undefined;
  return userId;
}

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

/** `GET /me/services` and `GET /pricing/quote`. */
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
];
