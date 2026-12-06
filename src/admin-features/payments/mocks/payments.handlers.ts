import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { peopleById, toAdminPerson } from '@/mocks/people';
import { mockPayments } from '@/mocks/payments';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import { AdminPaymentSchema, AdminPaymentStatusSchema } from '../payment.schema';

const base = `${env.API_URL}/admin/payments`;
function rows() {
  return Object.entries(mockPayments).flatMap(([userId, payments]) => {
    const user = peopleById.get(userId);
    if (!user) return [];
    return payments.flatMap((payment) => {
      if (!AdminPaymentStatusSchema.safeParse(payment.status).success) return [];
      return [
        AdminPaymentSchema.parse({
          ...payment,
          user: toAdminPerson(user),
          gateway: 'mock',
          gatewayReference: payment.id,
          termsAcceptedAt: payment.createdAt,
          gatewayPayload: null,
        }),
      ];
    });
  });
}

export const paymentsAdminHandlers = [
  http.get(base, async ({ request }) => {
    const scenario = await withScenario(request);
    if (scenario.response) return scenario.response;
    const params = new URL(request.url).searchParams;
    const status = params.get('status');
    const userId = params.get('userId');
    const from = params.get('from');
    const to = params.get('to');
    const data = scenario.empty
      ? []
      : rows().filter((row) => {
          const date = row.createdAt.slice(0, 10);
          return (
            (!status || row.status === status) &&
            (!userId || row.user.id === userId) &&
            (!from || date >= from) &&
            (!to || date <= to)
          );
        });
    return HttpResponse.json(
      paginate(
        data.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        request.url,
      ),
    );
  }),
  http.get(`${base}/:id`, async ({ request, params }) => {
    const scenario = await withScenario(request);
    if (scenario.response) return scenario.response;
    const row = rows().find(({ id }) => id === params.id);
    return row ? HttpResponse.json(row) : apiError('NOT_FOUND', 404);
  }),
];
