import type { VerificationRequest } from '@/features/profile';
import { daysAgo, people, peopleById } from './people';

const MEMBER = people.member.id;
const ADMIN = people.admin.id;

/** Badge requests per member, oldest first. member@ has the badge; admin@ was rejected 2 days ago. */
export const mockVerifications: Record<string, VerificationRequest[]> = {
  [people.nader.id]: [
    {
      id: 'b4e6c8a2-1f3d-4b5a-8c7e-000000000003',
      status: 'PENDING',
      links: people.nader.links,
      note: 'أرفقت روابط لأعمالي في التسويق الرقمي.',
      reviewReason: null,
      reviewedAt: null,
      revokedReason: null,
      revokedAt: null,
      createdAt: daysAgo(1),
    },
  ],
  [MEMBER]: [
    {
      id: 'b4e6c8a2-1f3d-4b5a-8c7e-000000000001',
      status: 'APPROVED',
      links: people.member.links.filter(({ name }) => name === 'Behance'),
      note: null,
      reviewReason: null,
      reviewedAt: daysAgo(106),
      revokedReason: null,
      revokedAt: null,
      createdAt: daysAgo(108),
    },
  ],
  [ADMIN]: [
    {
      id: 'b4e6c8a2-1f3d-4b5a-8c7e-000000000002',
      status: 'REJECTED',
      links: people.admin.links,
      note: 'أعمالي في التصميم الداخلي',
      reviewReason: 'الرابط لا يعرض أعمالاً منسوبة إليك.',
      reviewedAt: daysAgo(2),
      revokedReason: null,
      revokedAt: null,
      createdAt: daysAgo(4),
    },
  ],
};

/** Members whose badge is active (`Me.hasVerifiedBadge` in the auth mock). */
export const hasBadge = (userId: string) =>
  (mockVerifications[userId]?.at(-1)?.status ??
    (peopleById.get(userId)?.hasVerifiedBadge ? 'APPROVED' : null)) === 'APPROVED';
