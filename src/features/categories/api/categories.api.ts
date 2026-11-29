import { api } from '@/shared/api/client';
import { listSchema } from '@/shared/api/types';
import { CategorySchema, type Category } from '../schemas/category.schema';

/** `GET /categories` — active categories sorted by `sortOrder`. Public (no login). */
export async function getCategories(): Promise<Category[]> {
  const res = await api.get('/categories');
  return listSchema(CategorySchema).parse(res.data).data;
}
