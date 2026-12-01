// Public API of the profile feature. Other code imports ONLY from '@/features/profile'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export {
  useChangePassword,
  useDeleteMyPhoto,
  useUpdateMe,
  useUploadMyPhoto,
} from './api/account.queries';
export {
  profileKeys,
  useAddMyLink,
  useDeleteMyLink,
  useMyLinks,
  usePublicProfile,
  useUpdateMyLink,
} from './api/profile.queries';
export { profileRoutes } from './routes';
export {
  BIO_MAX,
  ChangePasswordRequestSchema,
  CITY_MAX,
  PHOTO_MAX_BYTES,
  PHOTO_TYPES,
  UpdateMeRequestSchema,
  type ChangePasswordRequest,
  type UpdateMeRequest,
} from './schemas/account.schema';
export {
  LinkInputSchema,
  LinkUpdateSchema,
  MAX_LINKS,
  type Link,
  type LinkInput,
  type LinkUpdate,
  type PublicProfile,
  type Skill,
} from './schemas/profile.schema';
