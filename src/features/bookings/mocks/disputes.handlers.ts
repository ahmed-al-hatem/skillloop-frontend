import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, withScenario } from '@/mocks/utils';
import { mockBookings } from './bookings.data';
import { mockDisputes, mockImageUrl } from './disputes.data';
import { userIdFromRequest } from './userId';

/** Placeholder "screenshot": a soft card with a number, readable in light and dark. */
function placeholderSvg(label: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#ece6f7"/>
  <rect x="80" y="80" width="640" height="440" rx="28" fill="#ffffff" stroke="#cdbff0" stroke-width="4"/>
  <rect x="130" y="140" width="380" height="28" rx="14" fill="#d9ccf7"/>
  <rect x="130" y="200" width="540" height="20" rx="10" fill="#eee9f8"/>
  <rect x="130" y="240" width="480" height="20" rx="10" fill="#eee9f8"/>
  <rect x="130" y="280" width="510" height="20" rx="10" fill="#eee9f8"/>
  <text x="400" y="440" text-anchor="middle" font-family="sans-serif" font-size="56" font-weight="700" fill="#8038ff">${label}</text>
</svg>`;
}

export const disputesHandlers = [
  // Serves `mockImageUrl(...)`: images are loaded by <img>, so no auth and no scenario.
  http.get(`${env.API_URL}/mock-files/:name`, ({ params }) => {
    const label =
      String(params.name)
        .replace(/\.svg$/, '')
        .split('-')
        .pop() ?? '';
    return new HttpResponse(placeholderSvg(label.toUpperCase()), {
      headers: { 'Content-Type': 'image/svg+xml' },
    });
  }),

  http.get(`${env.API_URL}/disputes/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    if (!userIdFromRequest(request)) return apiError('UNAUTHENTICATED', 401);
    const dispute = mockDisputes.find((d) => d.id === params.id);
    return dispute ? HttpResponse.json(dispute) : apiError('NOT_FOUND', 404);
  }),

  http.post(`${env.API_URL}/disputes/:id/response`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    if (!userIdFromRequest(request)) return apiError('UNAUTHENTICATED', 401);
    const index = mockDisputes.findIndex((d) => d.id === params.id);
    if (index === -1) return apiError('NOT_FOUND', 404);
    const dispute = mockDisputes[index];
    const bookingIndex = mockBookings.findIndex((b) => b.id === dispute.bookingId);
    const booking = mockBookings[bookingIndex];
    if (booking?.myRole !== 'PROVIDER') return apiError('FORBIDDEN', 403);
    if (dispute.status !== 'OPEN')
      return apiError('INVALID_STATE_TRANSITION', 409, undefined, 'حُسم هذا النزاع بالفعل');
    if (dispute.providerResponse !== null)
      return apiError('ALREADY_EXISTS', 409, undefined, 'أرسلت ردك على هذا النزاع من قبل');

    const form = await request.formData();
    const text = String(form.get('response') ?? '').trim();
    if (text.length < 1 || text.length > 2000)
      return apiError('VALIDATION_ERROR', 400, [
        { field: 'response', message: 'اكتب بين 1 و2000 حرف' },
      ]);

    const next = {
      ...dispute,
      providerResponse: text,
      providerImages: form
        .getAll('images')
        .slice(0, 5)
        .map((_, i) => mockImageUrl(`${dispute.id.slice(-4)}-new${i + 1}`)),
      providerRespondedAt: new Date().toISOString(),
    };
    mockDisputes[index] = next;
    mockBookings[bookingIndex] = {
      ...booking,
      allowedActions: booking.allowedActions.filter((a) => a !== 'RESPOND_TO_DISPUTE'),
    };
    return HttpResponse.json(next);
  }),
];
