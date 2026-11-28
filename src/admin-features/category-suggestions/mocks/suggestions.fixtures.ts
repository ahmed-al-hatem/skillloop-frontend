import type { CategorySuggestion } from '../schemas/suggestion.schema';

/** The admin who decides in the mocks. */
export const mockReviewer = {
  id: '7a1e0c3d-2b4f-4c5a-8d6e-9f0a1b2c3d41',
  fullName: 'مدير المنصة',
  photoUrl: null,
  ratingAvg: 0,
  ratingCount: 0,
} satisfies NonNullable<CategorySuggestion['reviewedBy']>;

const pending = (
  id: string,
  name: string,
  requestCount: number,
  createdAt: string,
  examples?: string[],
): CategorySuggestion => ({
  id,
  name,
  normalizedName: name.trim().toLowerCase(),
  requestCount,
  status: 'PENDING',
  resultCategory: null,
  reviewedBy: null,
  reviewedAt: null,
  createdAt,
  examples,
});

export const suggestionFixtures: CategorySuggestion[] = [
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d01', 'مونتاج فيديو', 27, '2026-09-02T10:15:00Z', [
    'مونتاج ريلز',
    'تحرير يوتيوب',
  ]),
  pending(
    '5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d02',
    'تطوير تطبيقات جوال',
    19,
    '2026-08-14T08:00:00Z',
    ['تطبيق فلاتر', 'إصلاح تطبيق أندرويد'],
  ),
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d03', 'طبخ وحلويات', 11, '2026-10-21T17:40:00Z', [
    'دروس كيك',
    'وصفات شامية',
  ]),
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d04', 'استشارات قانونية', 6, '2026-11-03T12:05:00Z', [
    'صياغة عقد',
  ]),
  // Without the 🟡 `examples` field, as the backend sends it today.
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d05', 'Calligraphy', 3, '2026-11-20T09:30:00Z'),
  {
    ...pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d06', 'تصوير منتجات', 14, '2026-07-01T09:00:00Z'),
    status: 'REJECTED',
    reviewedBy: mockReviewer,
    reviewedAt: '2026-07-10T09:00:00Z',
  },
];
