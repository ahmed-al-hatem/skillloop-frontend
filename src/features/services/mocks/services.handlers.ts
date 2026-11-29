import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { paginate, withScenario } from '@/mocks/utils';
import type { ServiceCard } from '../schemas/service.schema';
import { mockServices } from './services.data';

function matches(s: ServiceCard, params: URLSearchParams) {
  const q = params.get('q')?.trim().toLowerCase();
  const categoryId = params.get('categoryId');
  const type = params.get('type');
  if (categoryId && s.category.id !== categoryId) return false;
  if (type && s.type !== type) return false;
  if (!q) return true;
  return [s.title, s.category.nameAr, s.provider.fullName].some((v) => v.toLowerCase().includes(q));
}

const sorters: Record<string, (a: ServiceCard, b: ServiceCard) => number> = {
  rating: (a, b) => b.ratingAvg - a.ratingAvg || b.completedCount - a.completedCount,
  newest: () => 0,
  price_asc: (a, b) => a.pricePoints - b.pricePoints,
  price_desc: (a, b) => b.pricePoints - a.pricePoints,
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
];
