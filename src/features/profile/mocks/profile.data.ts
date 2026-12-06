import { people, peopleById, roster } from '@/mocks/people';
import { isMockServiceVisible, mockServices } from '@/mocks/services';
import type { Link, PublicProfile } from '../schemas/profile.schema';

export const NOT_ACTIVATED: Record<string, 'EMAIL_NOT_VERIFIED' | 'PHONE_REQUIRED'> = {
  [people.unverified.id]: 'EMAIL_NOT_VERIFIED',
  [people.google.id]: 'PHONE_REQUIRED',
};

/** Editable link lists, seeded independently of the roster. */
export const mockLinks: Record<string, Link[]> = Object.fromEntries(
  roster.map(({ id, links }) => [id, links.map((link) => ({ ...link }))]),
);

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
