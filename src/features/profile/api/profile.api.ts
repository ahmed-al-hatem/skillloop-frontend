import { api } from '@/shared/api/client';
import { listSchema } from '@/shared/api/types';
import {
  LinkSchema,
  PublicProfileSchema,
  type Link,
  type LinkInput,
  type LinkUpdate,
  type PublicProfile,
} from '../schemas/profile.schema';

/** `GET /me/links` — my links. */
export async function getMyLinks(): Promise<Link[]> {
  const res = await api.get('/me/links');
  return listSchema(LinkSchema).parse(res.data).data;
}

/** `POST /me/links` — adds a link (max 10: `LIMIT_REACHED`). */
export async function addMyLink(body: LinkInput): Promise<Link> {
  const res = await api.post('/me/links', body);
  return LinkSchema.parse(res.data);
}

/** `PATCH /me/links/{id}` — edits a link (only the fields sent). */
export async function updateMyLink(id: string, body: LinkUpdate): Promise<Link> {
  const res = await api.patch(`/me/links/${id}`, body);
  return LinkSchema.parse(res.data);
}

/** `DELETE /me/links/{id}` (204). */
export async function deleteMyLink(id: string): Promise<void> {
  await api.delete(`/me/links/${id}`);
}

/** `GET /users/{id}` — a member's public profile. Public. Suspended members answer 404. */
export async function getPublicProfile(id: string): Promise<PublicProfile> {
  const res = await api.get(`/users/${id}`);
  return PublicProfileSchema.parse(res.data);
}
