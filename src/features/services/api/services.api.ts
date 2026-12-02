import { api } from '@/shared/api/client';
import { paginatedSchema, type PageParams, type Paginated } from '@/shared/api/types';
import {
  PriceQuoteSchema,
  type CreateServiceRequest,
  type PriceQuote,
  type PriceQuoteParams,
  type UpdateServiceRequest,
} from '../schemas/service-request.schema';
import {
  CreateServiceResponseSchema,
  ServiceCardSchema,
  ServiceSchema,
  type CreateServiceResponse,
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

/** `POST /services` — creates an ACTIVE service. Needs a verified email and a phone. */
export async function createService(body: CreateServiceRequest): Promise<CreateServiceResponse> {
  const res = await api.post('/services', body);
  return CreateServiceResponseSchema.parse(res.data);
}

/** `PATCH /services/{id}` — edits my service (only the fields sent). */
export async function updateService(id: string, body: UpdateServiceRequest): Promise<Service> {
  const res = await api.patch(`/services/${id}`, body);
  return ServiceSchema.parse(res.data);
}

/** `PATCH /services/{id}/status` — pause, activate or archive my service. ARCHIVED is final. */
export async function changeServiceStatus(id: string, status: ServiceStatus): Promise<Service> {
  const res = await api.patch(`/services/${id}/status`, { status });
  return ServiceSchema.parse(res.data);
}
