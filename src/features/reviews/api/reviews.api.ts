import { api } from '@/shared/api/client';
import { paginatedSchema, type PageParams, type Paginated } from '@/shared/api/types';
import { ReviewSchema, type Review } from '../schemas/review.schema';

/** `GET /services/{id}/reviews` — receivers' reviews of a service, newest first. Public. */
export async function listServiceReviews(
  serviceId: string,
  params: PageParams = {},
): Promise<Paginated<Review>> {
  const res = await api.get(`/services/${serviceId}/reviews`, { params });
  return paginatedSchema(ReviewSchema).parse(res.data);
}

/** `GET /users/{id}/reviews` — reviews a member received (hidden ones excluded), newest first. Public. */
export async function listUserReviews(
  userId: string,
  params: PageParams = {},
): Promise<Paginated<Review>> {
  const res = await api.get(`/users/${userId}/reviews`, { params });
  return paginatedSchema(ReviewSchema).parse(res.data);
}
