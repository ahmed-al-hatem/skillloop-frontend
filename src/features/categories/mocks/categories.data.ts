import type { Category } from '../schemas/category.schema';

/** Fake active categories, shaped like `Category` in openapi.yaml. */
export const mockCategories: Category[] = [
  {
    id: '6b1f0c2e-1a4d-4c8e-9f10-000000000001',
    nameAr: 'التصميم والهوية البصرية',
    nameEn: 'Design & Branding',
    icon: 'design',
    isOther: false,
    sortOrder: 1,
  },
  {
    id: '6b1f0c2e-1a4d-4c8e-9f10-000000000002',
    nameAr: 'اللغات والتواصل',
    nameEn: 'Languages & Communication',
    icon: 'languages',
    isOther: false,
    sortOrder: 2,
  },
  {
    id: '6b1f0c2e-1a4d-4c8e-9f10-000000000003',
    nameAr: 'موسيقى',
    nameEn: 'Music',
    icon: 'music',
    isOther: false,
    sortOrder: 3,
  },
  {
    id: '6b1f0c2e-1a4d-4c8e-9f10-000000000004',
    nameAr: 'البرمجة والتقنية',
    nameEn: 'Programming & Tech',
    icon: 'programming',
    isOther: false,
    sortOrder: 4,
  },
  {
    id: '6b1f0c2e-1a4d-4c8e-9f10-000000000005',
    nameAr: 'الأعمال والمهارات العملية',
    nameEn: 'Business & Practical Skills',
    icon: 'business',
    isOther: false,
    sortOrder: 5,
  },
  {
    id: '6b1f0c2e-1a4d-4c8e-9f10-000000000006',
    nameAr: 'تصميم واجهات المستخدم UI/UX',
    nameEn: 'UI/UX',
    icon: 'uiux',
    isOther: false,
    sortOrder: 6,
  },
  {
    id: '6b1f0c2e-1a4d-4c8e-9f10-000000000099',
    nameAr: 'أخرى',
    nameEn: 'Other',
    icon: null,
    isOther: true,
    sortOrder: 99,
  },
];
