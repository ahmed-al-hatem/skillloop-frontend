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
  useAddMyCategory,
  useAddMyLink,
  useDeleteMyCategory,
  useDeleteMyLink,
  useMyCategories,
  useMyLinks,
  useMyVerification,
  usePublicProfile,
  useRequestVerification,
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
  AddProfileCategoryRequestSchema,
  CreateVerificationRequestSchema,
  LinkInputSchema,
  LinkUpdateSchema,
  MAX_PROOF_LINKS,
  VerificationRequestSchema,
  VerificationStatusSchema,
  type AddProfileCategoryRequest,
  type CreateVerificationRequest,
  type Link,
  type LinkInput,
  type LinkUpdate,
  type MyVerification,
  type ProfileCategory,
  type PublicProfile,
  type VerificationRequest,
  type VerificationStatus,
} from './schemas/profile.schema';
