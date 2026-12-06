import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { people, peopleById, toAdminPerson, toUserSummary } from '@/mocks/people';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { mockVerifications } from '@/mocks/verification';
import { AdminVerificationSchema, ReasonRequestSchema } from '../verification.schema';

const base = `${env.API_URL}/admin/verification-requests`;
const reviewer = toUserSummary(people.admin);

function rows() {
  return Object.entries(mockVerifications).flatMap(([userId, requests]) => {
    const user = peopleById.get(userId);
    if (!user) return [];
    return requests.map((entry) => ({ entry, user: toAdminPerson(user) }));
  });
}

function response({ entry, user }: ReturnType<typeof rows>[number]) {
  return AdminVerificationSchema.parse({
    ...entry,
    user,
    reviewedBy: entry.reviewedAt ? reviewer : null,
    revokedBy: entry.revokedAt ? reviewer : null,
  });
}

export const verificationAdminHandlers = [
  http.get(base, async ({ request }) => {
    const scenario = await withScenario(request);
    if (scenario.response) return scenario.response;
    const status = new URL(request.url).searchParams.get('status') ?? 'PENDING';
    const data = scenario.empty
      ? []
      : rows()
          .filter(({ entry }) => entry.status === status)
          .map(response)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return HttpResponse.json(paginate(data, request.url));
  }),
  http.get(`${base}/:id`, async ({ request, params }) => {
    const scenario = await withScenario(request);
    if (scenario.response) return scenario.response;
    const row = rows().find(({ entry }) => entry.id === params.id);
    return row ? HttpResponse.json(response(row)) : apiError('NOT_FOUND', 404);
  }),
  ...(['approve', 'reject'] as const).map((decision) =>
    http.post(`${base}/:id/${decision}`, async ({ request, params }) => {
      const scenario = await withScenario(request);
      if (scenario.response) return scenario.response;
      const row = rows().find(({ entry }) => entry.id === params.id);
      if (!row) return apiError('NOT_FOUND', 404);
      if (row.entry.status !== 'PENDING') return apiError('INVALID_STATE_TRANSITION', 409);
      if (decision === 'reject') {
        const body = ReasonRequestSchema.safeParse(await request.json());
        if (!body.success) return apiError('VALIDATION_ERROR', 400);
        row.entry.reviewReason = body.data.reason;
      }
      row.entry.status = decision === 'approve' ? 'APPROVED' : 'REJECTED';
      row.entry.reviewedAt = new Date().toISOString();
      return HttpResponse.json(response(row));
    }),
  ),
];
