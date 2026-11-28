// Public API of the admin settings feature. Other code imports ONLY from '@/admin-features/settings'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export { settingsKeys } from './api/settings.keys';
export { useSettings, useUpdateSettings } from './api/settings.queries';
export { settingsRoutes } from './routes';
export {
  SettingsSchema,
  SettingsUpdateSchema,
  type SettingKey,
  type Settings,
  type SettingsUpdate,
} from './schemas/settings.schema';
