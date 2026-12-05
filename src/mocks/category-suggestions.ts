import { getMockService } from './services';
import { daysAgo, people, toUserSummary } from './people';
import type { CategorySuggestion } from '@/admin-features/category-suggestions';

export const mockReviewer = toUserSummary(people.admin);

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

export const categorySuggestions: CategorySuggestion[] = [
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d01', 'مونتاج فيديو', 5, daysAgo(34), [
    getMockService(44).title,
  ]),
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d02', 'أتمتة المتاجر', 4, daysAgo(49), [
    getMockService(35).title,
    getMockService(22).title,
  ]),
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d03', 'طبخ حلبي', 3, daysAgo(10), [
    getMockService(25).title,
    getMockService(16).title,
  ]),
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d04', 'تأهيل وظيفي', 2, daysAgo(32), [
    getMockService(32).title,
    getMockService(33).title,
  ]),
  // Without the 🟡 `examples` field, as the backend sends it today.
  pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d05', 'الخط العربي', 3, daysAgo(15)),
  {
    ...pending('5b9d6f1a-3c2e-4a7b-9e8d-1f2a3b4c5d06', 'تصوير منتجات', 4, daysAgo(73)),
    status: 'REJECTED',
    reviewedBy: mockReviewer,
    reviewedAt: daysAgo(68),
  },
];
