import { CATEGORY_PRICING } from '@/mocks/service-pricing';
import { mockCategories } from '@/mocks/categories';
import { daysAgo } from '@/mocks/people';
import { mockServices } from '@/mocks/services';
import { CategorySchema } from '../schemas/category.schema';

const archivedCategory = {
  id: 'ca000000-0000-4000-8000-000000000005',
  slug: 'product-photography',
  nameAr: 'تصوير منتجات',
  nameEn: 'Product photography',
  icon: 'camera',
  isOther: false,
  sortOrder: 10,
};

export const categoryFixtures = [...mockCategories, archivedCategory].map((category) =>
  CategorySchema.parse({
    ...category,
    ...CATEGORY_PRICING,
    isActive: category.id !== archivedCategory.id,
    createdAt: daysAgo(180),
    updatedAt: daysAgo((category.sortOrder % 12) + 1),
    servicesCount: mockServices.filter((service) => service.category.id === category.id).length,
  }),
);
