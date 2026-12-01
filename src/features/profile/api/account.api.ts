import { MeSchema, type Me } from '@/features/auth';
import { api } from '@/shared/api/client';
import type { ChangePasswordRequest, UpdateMeRequest } from '../schemas/account.schema';

/** `PATCH /me` — edits my profile (only the fields sent). `PHONE_TAKEN` if the phone is used. */
export async function updateMe(body: UpdateMeRequest): Promise<Me> {
  const res = await api.patch('/me', body);
  return MeSchema.parse(res.data);
}

/** `PUT /me/photo` — uploads or replaces my photo (multipart `photo`, already cropped square). */
export async function uploadMyPhoto(photo: Blob): Promise<Me> {
  const form = new FormData();
  form.append('photo', photo, photo instanceof File ? photo.name : 'photo.webp');
  // The client defaults to JSON, which would turn FormData into JSON.
  const res = await api.put('/me/photo', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return MeSchema.parse(res.data);
}

/** `DELETE /me/photo` (204) — removes my photo. */
export async function deleteMyPhoto(): Promise<void> {
  await api.delete('/me/photo');
}

/** `POST /me/change-password` (204). A wrong current password answers 401 `INVALID_CREDENTIALS`. */
export async function changePassword(body: ChangePasswordRequest): Promise<void> {
  await api.post('/me/change-password', body);
}
