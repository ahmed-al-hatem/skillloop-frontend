import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import type { Review } from '../schemas/review.schema';

/** Service ids from `features/services/mocks/services.data.ts` (features can't import each other's mocks). */
const serviceId = (n: number) => `c41d8a2f-7e3b-4b9c-a015-00000000000${n}`;

const reviewer = (n: number, fullName: string): UserSummary => ({
  id: `5d2e9b71-0c4a-4e3f-b8a6-00000000000${n}`,
  fullName,
  photoUrl: null,
  ratingAvg: 4.6,
  ratingCount: 4,
});

const review = (
  n: number,
  service: number,
  who: UserSummary,
  rating: number,
  comment: string | null,
  createdAt: string,
): Review => ({
  id: `e7a3c9d0-2b5f-4a1e-9c84-00000000000${n}`,
  bookingId: `b1f4d6a8-3e2c-4b7d-a905-00000000000${n}`,
  serviceId: serviceId(service),
  reviewerRole: 'RECEIVER',
  reviewer: who,
  rating,
  comment,
  createdAt,
});

/** Fake reviews, shaped like `Review` in openapi.yaml. Only receivers review a service. */
export const mockReviews: Review[] = [
  review(
    1,
    1,
    reviewer(1, 'لينا الخطيب'),
    5,
    'جلسة مرتبة وواضحة جداً. فهمت كيف أستخدم أدوات الذكاء الاصطناعي بشغلي اليومي، وعدنان كان صبور وجاوب على كل أسئلتي.',
    '2026-11-24T16:00:00Z',
  ),
  review(2, 1, reviewer(2, 'كريم منصور'), 4, null, '2026-11-20T10:30:00Z'),
  review(
    3,
    2,
    reviewer(3, 'رنا سليمان'),
    5,
    'خطة محتوى عملية لصفحة مشروعي، مع أمثلة جاهزة للتطبيق. حسّيت إن النقاط اللي دفعتها كانت بمكانها تماماً.',
    '2026-11-22T12:15:00Z',
  ),
  review(
    4,
    3,
    reviewer(4, 'يزن العلي'),
    5,
    'استلمت الرسومات بالموعد المتفق عليه وبجودة عالية، والتعديل الوحيد اللي طلبته انعمل بسرعة.',
    '2026-11-18T09:45:00Z',
  ),
  review(5, 3, reviewer(5, 'هبة درويش'), 2, 'التسليم تأخر يوم عن الموعد.', '2026-11-10T08:00:00Z'),
];
