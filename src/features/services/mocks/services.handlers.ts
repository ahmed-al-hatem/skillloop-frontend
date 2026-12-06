import { isMockServiceVisible } from '@/mocks/services';
import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, paginate, withScenario } from '@/mocks/utils';
import type { Service } from '../schemas/service.schema';
import { myServicesHandlers } from './my-services.handlers';
import { mockServices } from './services.data';

/** Same filters as `GET /services` in openapi.yaml (`q` searches title and description). */
function matches(s: Service, params: URLSearchParams) {
  const q = params.get('q')?.trim().toLowerCase();
  const number = (key: string) => {
    const value = params.get(key);
    return value === null || value === '' ? undefined : Number(value);
  };
  const minPrice = number('minPrice');
  const maxPrice = number('maxPrice');
  const equals = (key: 'categoryId' | 'type' | 'level' | 'complexity' | 'mode') => {
    const value = params.get(key);
    if (!value) return true;
    return key === 'categoryId' ? s.category.id === value : s[key] === value;
  };

  if (!isMockServiceVisible(s)) return false;
  if (!(['categoryId', 'type', 'level', 'complexity', 'mode'] as const).every(equals)) return false;
  if (minPrice !== undefined && s.pricePoints < minPrice) return false;
  if (maxPrice !== undefined && s.pricePoints > maxPrice) return false;
  if (!q) return true;
  return [s.title, s.description].some((v) => v.toLowerCase().includes(q));
}

type Sorter = (a: Service, b: Service) => number;

/** Like the backend: `id` breaks every tie, so equal services keep one order across pages. */
const byId: Sorter = (a, b) => a.id.localeCompare(b.id);

const sorters: Record<string, Sorter> = {
  rating: (a, b) => b.ratingAvg - a.ratingAvg || b.completedCount - a.completedCount || byId(a, b),
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt) || byId(a, b),
  price_asc: (a, b) => a.pricePoints - b.pricePoints || byId(a, b),
  price_desc: (a, b) => b.pricePoints - a.pricePoints || byId(a, b),
};

export const servicesHandlers = [
  http.get(`${env.API_URL}/services`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const params = new URL(request.url).searchParams;
    const sort = sorters[params.get('sort') ?? 'rating'] ?? sorters.rating;
    const items = empty ? [] : mockServices.filter((s) => matches(s, params)).sort(sort);
    return HttpResponse.json(paginate(items, request.url));
  }),

  http.get(`${env.API_URL}/services/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const service = mockServices.find((s) => s.id === params.id);
    return service ? HttpResponse.json(service) : apiError('NOT_FOUND', 404);
  }),

  ...myServicesHandlers,
];
