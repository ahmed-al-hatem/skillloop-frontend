import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { paginate, withScenario } from '@/mocks/utils';
import { mockReviews } from './reviews.data';

export const reviewsHandlers = [
  http.get(`${env.API_URL}/services/:id/reviews`, async ({ request, params }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    // Newest first, like the real endpoint.
    const items = empty
      ? []
      : mockReviews
          .filter((r) => r.serviceId === params.id)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return HttpResponse.json(paginate(items, request.url));
  }),
];
