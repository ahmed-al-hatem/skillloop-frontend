import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import type { BookingRole, Review } from '../schemas/review.schema';

/** member@skillloop.test (id from `features/auth/mocks/auth.data.ts`; mocks can't import each other). */
const MEMBER_ID = '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f';

/** Service ids from `features/services/mocks/services.data.ts`. */
const serviceId = (n: number) => `c41d8a2f-7e3b-4b9c-a015-${String(n).padStart(12, '0')}`;
/** member@'s logo service (101): the one receivers reviewed. */
const MEMBER_SERVICE = 101;

const person = (n: number, fullName: string, hasVerifiedBadge = false): UserSummary => ({
  id: `8c3f1e5a-6b2d-4f9c-a7e1-${String(n).padStart(12, '0')}`,
  fullName,
  photoUrl: null,
  ratingAvg: 4.7,
  ratingCount: 9,
  hasVerifiedBadge,
});

/**
 * `reviewerRole` is the reviewer's side of the booking: RECEIVER = booked a service from the member
 * («حجز خدمة منه»), PROVIDER = gave the member a service («قدّم له خدمة»).
 */
const review = (
  n: number,
  reviewerRole: BookingRole,
  reviewer: UserSummary,
  rating: number,
  comment: string | null,
  createdAt: string,
  service = MEMBER_SERVICE,
): Review => ({
  id: `f2b8d4c6-9a1e-4c3b-8d57-${String(n).padStart(12, '0')}`,
  bookingId: `a6e2c8f4-1d3b-4e9a-b2c7-${String(n).padStart(12, '0')}`,
  serviceId: serviceId(service),
  reviewerRole,
  reviewer,
  rating,
  comment,
  createdAt,
});

/**
 * Reviews each member received (`GET /users/{id}/reviews`), shaped like `Review` in openapi.yaml.
 * member@ has 12, matching its `ratingCount` (12) and `ratingAvg` (4.9) in the auth mock.
 */
export const mockUserReviews: Record<string, Review[]> = {
  [MEMBER_ID]: [
    review(
      1,
      'RECEIVER',
      person(1, 'ماجد العمري'),
      5,
      'سريع ودقيق، والتزم بالموعد.',
      '2026-11-27T11:00:00Z',
    ),
    review(
      2,
      'PROVIDER',
      person(2, 'Lina Haddad', true),
      5,
      'Clear questions and on time for the session.',
      '2026-11-25T18:30:00Z',
      3,
    ),
    review(
      3,
      'RECEIVER',
      person(3, 'سلمى ناصر'),
      5,
      'الشعار طلع أحلى مما تخيلت، وشرح لي سبب كل اختيار بالألوان والخط. أنصح فيه بقوة.',
      '2026-11-22T09:15:00Z',
    ),
    review(4, 'RECEIVER', person(4, 'فيصل الدوسري'), 5, null, '2026-11-20T14:00:00Z'),
    review(
      5,
      'PROVIDER',
      person(5, 'عدنان يبرودي', true),
      5,
      'متعلّم ملتزم ومحضّر أسئلته مسبقاً.',
      '2026-11-18T16:45:00Z',
      1,
    ),
    review(
      6,
      'RECEIVER',
      person(6, 'Rami Saleh'),
      4,
      'Good result, one extra revision was needed.',
      '2026-11-16T10:00:00Z',
    ),
    review(
      7,
      'RECEIVER',
      person(7, 'هالة يوسف'),
      5,
      'تعامل راقٍ وتسليم قبل الموعد.',
      '2026-11-14T08:30:00Z',
    ),
    review(8, 'RECEIVER', person(8, 'طارق جابر'), 5, null, '2026-11-12T19:20:00Z'),
    review(
      9,
      'PROVIDER',
      person(9, 'ريم خليل'),
      5,
      'تواصل واضح وتأكيد سريع للاستلام.',
      '2026-11-10T12:00:00Z',
      4,
    ),
    review(
      10,
      'RECEIVER',
      person(10, 'نادين حمدان'),
      5,
      'ملفات مرتبة وجاهزة للطباعة مباشرة.',
      '2026-11-08T15:10:00Z',
    ),
    review(11, 'RECEIVER', person(11, 'عمر الزين'), 5, null, '2026-11-06T09:40:00Z'),
    review(
      12,
      'RECEIVER',
      person(12, 'Dana Khoury'),
      5,
      'Great eye for detail.',
      '2026-11-04T17:00:00Z',
    ),
  ],
};
