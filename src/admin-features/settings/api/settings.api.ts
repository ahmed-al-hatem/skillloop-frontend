import { api } from '@/shared/api/client';
import { SettingsSchema, type Settings, type SettingsUpdate } from '../schemas/settings.schema';

/** `GET /admin/settings` — every platform setting as one key/value object. */
export async function getSettings(): Promise<Settings> {
  const res = await api.get('/admin/settings');
  return SettingsSchema.parse(res.data);
}

/** `PATCH /admin/settings` — only the changed keys. Returns all settings after the change. */
export async function updateSettings(body: SettingsUpdate): Promise<Settings> {
  const res = await api.patch('/admin/settings', body);
  return SettingsSchema.parse(res.data);
}
