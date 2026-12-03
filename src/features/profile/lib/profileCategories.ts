import type { ProfileCategory } from '../schemas/profile.schema';

export const profileCategoryName = (item: ProfileCategory) =>
  item.customName ?? item.category.nameAr;
