import { api } from '@/shared/api/client';
import { paginatedSchema, type Paginated } from '@/shared/api/types';
import {
  ServiceCardSchema,
  type SearchServicesParams,
  type ServiceCard,
} from '../schemas/service.schema';

/** `GET /services` — search and browse active services. Public; personalised when logged in. */
export async function searchServices(
  params: SearchServicesParams = {},
): Promise<Paginated<ServiceCard>> {
  const res = await api.get('/services', { params });
  return paginatedSchema(ServiceCardSchema).parse(res.data);
}
