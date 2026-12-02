import { api } from '@/shared/api/client';
import { listSchema } from '@/shared/api/types';
import {
  LinkSchema,
  MyVerificationSchema,
  PublicProfileSchema,
  SkillSchema,
  VerificationRequestSchema,
  type CreateVerificationRequest,
  type Link,
  type LinkInput,
  type LinkUpdate,
  type MyVerification,
  type PublicProfile,
  type Skill,
  type VerificationRequest,
} from '../schemas/profile.schema';
import type { AddSkillRequest } from '../schemas/skill.schema';

/** `GET /me/links` — my links. */
export async function getMyLinks(): Promise<Link[]> {
  const res = await api.get('/me/links');
  return listSchema(LinkSchema).parse(res.data).data;
}

/** `POST /me/links` — adds a link (max `MAX_LINKS`: `LIMIT_REACHED`). */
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

/** `GET /me/skills` — my skills, both kinds. */
export async function getMySkills(): Promise<Skill[]> {
  const res = await api.get('/me/skills');
  return listSchema(SkillSchema).parse(res.data).data;
}

/** `POST /me/skills` — adds a skill. `ALREADY_EXISTS`, `LIMIT_REACHED` (10 per kind). */
export async function addMySkill(body: AddSkillRequest): Promise<Skill> {
  const res = await api.post('/me/skills', body);
  return SkillSchema.parse(res.data);
}

/** `DELETE /me/skills/{id}` (204). */
export async function deleteMySkill(id: string): Promise<void> {
  await api.delete(`/me/skills/${id}`);
}
