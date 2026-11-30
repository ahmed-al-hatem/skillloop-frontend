import { api } from '@/shared/api/client';
import { paginatedSchema, type Paginated } from '@/shared/api/types';
import {
  ServiceCardSchema,
  ServiceSchema,
  type SearchServicesParams,
  type Service,
  type ServiceCard,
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
