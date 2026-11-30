import { api } from '@/shared/api/client';
import { paginatedSchema, type PageParams, type Paginated } from '@/shared/api/types';
import {
  PriceQuoteSchema,
  type PriceQuote,
  type PriceQuoteParams,
} from '../schemas/service-request.schema';
import {
  ServiceCardSchema,
  ServiceSchema,
  type SearchServicesParams,
  type Service,
  type ServiceCard,
  type ServiceStatus,
} from '../schemas/service.schema';

/** `GET /services` — search and browse active services. Public; personalised when logged in. */
export async function searchServices(
  params: SearchServicesParams = {},
): Promise<Paginated<ServiceCard>> {
  const res = await api.get('/services', { params });
  return paginatedSchema(ServiceCardSchema).parse(res.data);
}

/** `GET /services/{id}` — full service details. Public. Paused / archived services too. */
export async function getService(id: string): Promise<Service> {
  const res = await api.get(`/services/${id}`);
  return ServiceSchema.parse(res.data);
}

/** Query of `GET /me/services`. */
export type MyServicesParams = PageParams & { status?: ServiceStatus };

/** `GET /me/services` — the logged-in member's services, all statuses. */
export async function getMyServices(params: MyServicesParams = {}): Promise<Paginated<Service>> {
  const res = await api.get('/me/services', { params });
  return paginatedSchema(ServiceSchema).parse(res.data);
}

/** `GET /pricing/quote` — suggested price and allowed range for the service form (`SRV-03`). */
export async function getPriceQuote(params: PriceQuoteParams): Promise<PriceQuote> {
  const res = await api.get('/pricing/quote', { params });
  return PriceQuoteSchema.parse(res.data);
}
