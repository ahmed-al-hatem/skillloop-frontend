import { api } from '@/shared/api/client';
import { listSchema } from '@/shared/api/types';
import {
  LinkSchema,
  MyVerificationSchema,
  PublicProfileSchema,
  ProfileCategorySchema,
  type AddProfileCategoryRequest,
  VerificationRequestSchema,
  type CreateVerificationRequest,
  type Link,
  type LinkInput,
  type LinkUpdate,
  type MyVerification,
  type PublicProfile,
  type ProfileCategory,
  type VerificationRequest,
} from '../schemas/profile.schema';

/** `GET /me/links` — my links. */
export async function getMyLinks(): Promise<Link[]> {
  const res = await api.get('/me/links');
  return listSchema(LinkSchema).parse(res.data).data;
}

/** `POST /me/links` — adds a link (`LIMIT_REACHED` at the server's limit). */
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

/** `GET /me/verification` — my verified-badge status and latest request (VER-08). */
export async function getMyVerification(): Promise<MyVerification> {
  const res = await api.get('/me/verification');
  return MyVerificationSchema.parse(res.data);
}

/** `POST /me/verification` — requests the badge (PENDING). Needs a verified email and a phone. */
export async function requestVerification(
  body: CreateVerificationRequest,
): Promise<VerificationRequest> {
  const res = await api.post('/me/verification', body);
  return VerificationRequestSchema.parse(res.data);
}

/** `GET /users/{id}` — a member's public profile. Public. Suspended members answer 404. */
export async function getPublicProfile(id: string): Promise<PublicProfile> {
  const res = await api.get(`/users/${id}`);
  return PublicProfileSchema.parse(res.data);
}

/** `GET /me/categories` — the categories on my profile. */
export async function getMyCategories(): Promise<ProfileCategory[]> {
  const res = await api.get('/me/categories');
  return listSchema(ProfileCategorySchema).parse(res.data).data;
}

/** `POST /me/categories` — adds a category. `ALREADY_EXISTS`, `LIMIT_REACHED`. */
export async function addMyCategory(body: AddProfileCategoryRequest): Promise<ProfileCategory> {
  const res = await api.post('/me/categories', body);
  return ProfileCategorySchema.parse(res.data);
}

/** `DELETE /me/categories/{id}` (204), using the profile row id. */
export async function deleteMyCategory(id: string): Promise<void> {
  await api.delete(`/me/categories/${id}`);
}
