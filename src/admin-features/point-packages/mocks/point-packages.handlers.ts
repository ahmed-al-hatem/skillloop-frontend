import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { pointPackages } from '@/mocks/point-packages';
import { apiError, withScenario } from '@/mocks/utils';
import {
  AdminPointPackageSchema,
  PointPackageCreateSchema,
  PointPackageUpdateSchema,
} from '../point-package.schema';

const base = `${env.API_URL}/admin/point-packages`;

function duplicate(code: string, id?: string) {
  return pointPackages.some((row) => row.id !== id && row.code === code);
}

export const pointPackagesAdminHandlers = [
  http.get(base, async ({ request }) => {
    const scenario = await withScenario(request);
    if (scenario.response) return scenario.response;
    return HttpResponse.json({
      data: scenario.empty ? [] : pointPackages.toSorted((a, b) => a.sortOrder - b.sortOrder),
    });
  }),
  http.post(base, async ({ request }) => {
    const scenario = await withScenario(request);
    if (scenario.response) return scenario.response;
    const body = PointPackageCreateSchema.safeParse(await request.json());
    if (!body.success) return apiError('VALIDATION_ERROR', 400);
    if (duplicate(body.data.code)) return apiError('ALREADY_EXISTS', 409);
    const time = new Date().toISOString();
    const row = AdminPointPackageSchema.parse({
      isActive: true,
      sortOrder: 0,
      ...body.data,
      id: crypto.randomUUID(),
      createdAt: time,
      updatedAt: time,
    });
    pointPackages.push(row);
    return HttpResponse.json(row, { status: 201 });
  }),
  http.patch(`${base}/:id`, async ({ request, params }) => {
    const scenario = await withScenario(request);
    if (scenario.response) return scenario.response;
    const index = pointPackages.findIndex(({ id }) => id === params.id);
    if (index < 0) return apiError('NOT_FOUND', 404);
    const body = PointPackageUpdateSchema.safeParse(await request.json());
    if (!body.success) return apiError('VALIDATION_ERROR', 400);
    const current = pointPackages[index];
    if (body.data.code && duplicate(body.data.code, current.id))
      return apiError('ALREADY_EXISTS', 409);
    const row = AdminPointPackageSchema.parse({
      ...current,
      ...body.data,
      updatedAt: new Date().toISOString(),
    });
    pointPackages[index] = row;
    return HttpResponse.json(row);
  }),
];
