// Public API of the categories feature. Other code imports ONLY from '@/features/categories'.
// Mocks are never exported here, so fake data stays out of the production bundle.
export { categoriesKeys, useCategories } from './api/categories.queries';
export { CategorySchema, type Category } from './schemas/category.schema';
export { SKILL_CATEGORIES, SKILL_CATEGORY_PARAM, type SkillCategorySlug } from './skillCategories';
