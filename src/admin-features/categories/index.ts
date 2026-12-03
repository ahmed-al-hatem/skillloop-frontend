// Public API of the admin categories feature. Other code imports ONLY from '@/admin-features/categories'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export { categoryKeys } from './api/categories.keys';
export { categoriesRoutes } from './routes';
export {
  useAdminCategories,
  useCreateCategory,
  useUpdateCategory,
  type UpdateCategoryVariables,
} from './api/categories.queries';
export {
  CategoryCreateSchema,
  CategorySchema,
  CategoryUpdateSchema,
  categoryIcon,
  categorySlug,
  type Category,
  type CategoryCreate,
  type CategoryUpdate,
} from './schemas/category.schema';
