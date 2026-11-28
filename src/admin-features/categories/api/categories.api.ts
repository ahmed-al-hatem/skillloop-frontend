import { api } from '@/shared/api/client';
import { listSchema } from '@/shared/api/types';
import {
  CategorySchema,
  type Category,
  type CategoryCreate,
  type CategoryUpdate,
} from '../schemas/category.schema';

const CategoriesSchema = listSchema(CategorySchema);

/** `GET /admin/categories` — every category with its pricing, active or not. Not paginated. */
export async function getCategories(): Promise<Category[]> {
  const res = await api.get('/admin/categories');
  return CategoriesSchema.parse(res.data).data;
}

/** `POST /admin/categories` — 201 with the new category. 409 `ALREADY_EXISTS` for a taken name. */
export async function createCategory(body: CategoryCreate): Promise<Category> {
  const res = await api.post('/admin/categories', body);
  return CategorySchema.parse(res.data);
}

/** `PATCH /admin/categories/{id}` — edit, activate or deactivate. Returns the updated category. */
export async function updateCategory(id: string, body: CategoryUpdate): Promise<Category> {
  const res = await api.patch(`/admin/categories/${id}`, body);
  return CategorySchema.parse(res.data);
}
