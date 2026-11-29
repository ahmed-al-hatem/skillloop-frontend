import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, withScenario, type ApiErrorDetail } from '@/mocks/utils';
import { SettingsUpdateSchema, type Settings } from '../schemas/settings.schema';
import { settingsFixture } from './settings.fixtures';

/** In-memory store: a save shows up in the following GETs until the page reloads. */
let store: Settings = structuredClone(settingsFixture);

const url = `${env.API_URL}/admin/settings`;

/** `?__mock=validation` on the page: PATCH rejects every sent key, to try server field errors. */
const wantsValidationError = () =>
  new URLSearchParams(window.location.search).get('__mock') === 'validation';

export const settingsAdminHandlers = [
  http.get(url, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    // `empty`: the backend sends no known key, so the page shows its empty state.
    return HttpResponse.json(empty ? {} : store);
  }),

  http.patch(url, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const raw: unknown = await request.json().catch(() => null);
    const body = SettingsUpdateSchema.safeParse(raw);
    if (!body.success) {
      const details: ApiErrorDetail[] = body.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return apiError('VALIDATION_ERROR', 400, details, 'بعض الحقول غير صالحة');
    }
    // Keys the store does not have are rejected, like a backend that doesn't know them.
    const sent = raw && typeof raw === 'object' ? Object.keys(raw) : [];
    const rejected = wantsValidationError() ? sent : sent.filter((key) => !(key in store));
    if (rejected.length > 0) {
      const details = rejected.map((field) => ({ field, message: 'القيمة مرفوضة من الخادم' }));
      return apiError('VALIDATION_ERROR', 400, details, 'بعض الحقول غير صالحة');
    }
    store = { ...store, ...body.data };
    return HttpResponse.json(store);
  }),
];
