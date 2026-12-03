import type { Category } from '@/features/categories';
import type { ServiceCard } from '@/features/services';
import type { Link, PublicProfile, VerificationRequest } from '../schemas/profile.schema';

/*
 * Mock accounts are owned by the auth mock and services by the services mock; features can't
 * import each other's mocks, so the few fields needed here are mirrored (like the wallet mock).
 */
const MEMBER = '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f'; // member@skillloop.test
const ADMIN = '0b8e4a52-3c1d-4f6a-9e7b-2d5c8a1f4e30'; // admin@skillloop.test
const UNVERIFIED = '5c2e8f1a-7d4b-4a9e-b3c6-8e1f2a3b4c5d'; // unverified@skillloop.test
const GOOGLE = '7e4a1b9c-2d6f-4c8e-a5b7-1c9d3e5f7a2b'; // google@skillloop.test (no phone)

/** Seed accounts that can't request the badge yet (VER-01: verified email + phone). */
export const NOT_ACTIVATED: Record<string, 'EMAIL_NOT_VERIFIED' | 'PHONE_REQUIRED'> = {
  [UNVERIFIED]: 'EMAIL_NOT_VERIFIED',
  [GOOGLE]: 'PHONE_REQUIRED',
};

const linkId = (n: number) => `d7c1a3e5-4b2f-4a8c-9e61-${String(n).padStart(12, '0')}`;

/** Links per member (`GET /me/links`), `name` = platform (plan §2.1 #11). In memory until reload. */
export const mockLinks: Record<string, Link[]> = {
  [MEMBER]: [
    { id: linkId(1), name: 'LinkedIn', url: 'https://www.linkedin.com/in/samer-haddad' },
    { id: linkId(2), name: 'GitHub', url: 'https://github.com/samerhaddad' },
    { id: linkId(3), name: 'Portfolio', url: 'https://samerhaddad.design' },
  ],
};

/**
 * Links of a provider who only exists in the services mock (`GET /users/{id}`), so their public
 * profile shows the platform icons too. Fixed per provider, picked from the id.
 */
export function sampleProviderLinks(userId: string): Link[] {
  const sets = [
    [
      { name: 'LinkedIn', url: 'https://www.linkedin.com/in/skillloop-member' },
      { name: 'Instagram', url: 'https://www.instagram.com/skillloop.member' },
    ],
    [
      { name: 'GitHub', url: 'https://github.com/skillloop-member' },
      { name: 'Twitter', url: 'https://x.com/skillloop_member' },
      { name: 'Portfolio', url: 'https://skillloop-member.example.com' },
    ],
    [{ name: 'Dribbble', url: 'https://dribbble.com/skillloop-member' }],
  ];
  const sum = [...userId].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return sets[sum % sets.length].map((link, i) => ({ id: linkId(900 + i), ...link }));
}

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY).toISOString();

/** Badge requests per member, oldest first. member@ has the badge; admin@ was rejected 2 days ago. */
export const mockVerifications: Record<string, VerificationRequest[]> = {
  [MEMBER]: [
    {
      id: 'b4e6c8a2-1f3d-4b5a-8c7e-000000000001',
      status: 'APPROVED',
      links: [{ name: 'Behance', url: 'https://www.behance.net/samerhaddad' }],
      note: null,
      reviewReason: null,
      reviewedAt: '2026-11-10T09:00:00Z',
      revokedReason: null,
      revokedAt: null,
      createdAt: '2026-11-08T14:00:00Z',
    },
  ],
  [ADMIN]: [
    {
      id: 'b4e6c8a2-1f3d-4b5a-8c7e-000000000002',
      status: 'REJECTED',
      links: [{ name: 'Portfolio', url: 'https://example.com/portfolio' }],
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
  mockVerifications[userId]?.at(-1)?.status === 'APPROVED';

const design: Category = {
  id: '6b1f0c2e-1a4d-4c8e-9f10-000000000001',
  slug: 'design',
  nameAr: 'التصميم',
  nameEn: 'Design',
  icon: 'design',
  isOther: false,
  sortOrder: 1,
};

const memberSummary = {
  id: MEMBER,
  fullName: 'Samer Haddad',
  photoUrl: null,
  ratingAvg: 4.9,
  ratingCount: 12,
  hasVerifiedBadge: true,
};

/** member@'s ACTIVE services (ids 101, 102 in the services mock). */
const memberServices: ServiceCard[] = [
  {
    id: 'c41d8a2f-7e3b-4b9c-a015-000000000101',
    title: 'تصميم شعار وهوية بصرية مختصرة',
    type: 'DELIVERABLE',
    category: design,
    customCategoryName: null,
    durationMinutes: null,
    level: null,
    mode: null,
    deliveryDays: 5,
    complexity: 'MEDIUM',
    pricePoints: 155,
    ratingAvg: 4.9,
    ratingCount: 12,
    completedCount: 12,
    provider: memberSummary,
  },
  {
    id: 'c41d8a2f-7e3b-4b9c-a015-000000000102',
    title: 'مراجعة ملف أعمالك في التصميم',
    type: 'SESSION',
    category: design,
    customCategoryName: null,
    durationMinutes: 60,
    level: 'EXPERT',
    mode: 'ONLINE',
    deliveryDays: null,
    complexity: null,
    pricePoints: 120,
    ratingAvg: 0,
    ratingCount: 0,
    completedCount: 0,
    provider: memberSummary,
  },
];

type ProfileBase = Omit<PublicProfile, 'links' | 'hasVerifiedBadge' | 'categories'>;

/** Public profiles (`GET /users/{id}`); links, categories and the badge are added by the handler. */
export const mockPublicProfiles: Record<string, ProfileBase> = {
  [MEMBER]: {
    id: MEMBER,
    fullName: 'Samer Haddad',
    photoUrl: null,
    bio: 'مصمّم جرافيك، 5 سنوات من العمل على الشعارات والهويات البصرية.',
    city: 'Amman',
    ratingAvg: 4.9,
    ratingCount: 12,
    completedBookingsCount: 12,
    memberSince: '2026-11-01T09:00:00Z',
    services: memberServices,
  },
  [ADMIN]: {
    id: ADMIN,
    fullName: 'ليلى منصور',
    photoUrl: null,
    bio: null,
    city: 'Amman',
    ratingAvg: 0,
    ratingCount: 0,
    completedBookingsCount: 0,
    memberSince: '2026-11-01T09:00:00Z',
    services: [],
  },
};
