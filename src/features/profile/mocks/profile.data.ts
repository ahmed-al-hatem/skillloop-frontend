import { daysAgo, people, peopleById, roster } from '@/mocks/people';
import { isMockServiceVisible, mockServices } from '@/mocks/services';
import type { Link, PublicProfile, VerificationRequest } from '../schemas/profile.schema';

const MEMBER = people.member.id;
const ADMIN = people.admin.id;

export const NOT_ACTIVATED: Record<string, 'EMAIL_NOT_VERIFIED' | 'PHONE_REQUIRED'> = {
  [people.unverified.id]: 'EMAIL_NOT_VERIFIED',
  [people.google.id]: 'PHONE_REQUIRED',
};

/** Editable link lists, seeded independently of the roster. */
export const mockLinks: Record<string, Link[]> = Object.fromEntries(
  roster.map(({ id, links }) => [id, links.map((link) => ({ ...link }))]),
);

/** Badge requests per member, oldest first. member@ has the badge; admin@ was rejected 2 days ago. */
export const mockVerifications: Record<string, VerificationRequest[]> = {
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

export function mockPublicProfile(
  id: string,
): Omit<PublicProfile, 'categories' | 'links' | 'hasVerifiedBadge'> | undefined {
  const member = peopleById.get(id);
  if (!member || member.suspended) return undefined;
  const { fullName, photoUrl, bio, city, ratingAvg, ratingCount, joinedAt } = member;
  const services = mockServices.filter((service) => service.provider.id === id);
  return {
    id,
    fullName,
    photoUrl,
    bio,
    city,
    ratingAvg,
    ratingCount,
    memberSince: joinedAt,
    completedBookingsCount: services.reduce((sum, s) => sum + s.completedCount, 0),
    services: services.filter(isMockServiceVisible),
  };
}
