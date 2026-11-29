import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { withScenario } from '@/mocks/utils';
import { mockCategories } from './categories.data';

export const categoriesHandlers = [
  http.get(`${env.API_URL}/categories`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const data = empty ? [] : [...mockCategories].sort((a, b) => a.sortOrder - b.sortOrder);
    return HttpResponse.json({ data });
  }),
];
