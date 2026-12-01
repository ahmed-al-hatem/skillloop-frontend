import type { Category } from '@/features/categories';
import type { ServiceCard } from '@/features/services';
import type { Link, PublicProfile } from '../schemas/profile.schema';

/*
 * Mock accounts are owned by the auth mock and services by the services mock; features can't
 * import each other's mocks, so the few fields needed here are mirrored (like the wallet mock).
 */
const MEMBER = '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f'; // member@skillloop.test
const ADMIN = '0b8e4a52-3c1d-4f6a-9e7b-2d5c8a1f4e30'; // admin@skillloop.test
const linkId = (n: number) => `d7c1a3e5-4b2f-4a8c-9e61-${String(n).padStart(12, '0')}`;

/** Links per member (`GET /me/links`). In memory: changes last until the page reloads. */
export const mockLinks: Record<string, Link[]> = {
  [MEMBER]: [
    { id: linkId(1), name: 'LinkedIn', url: 'https://www.linkedin.com/in/samer-haddad' },
    { id: linkId(2), name: 'Behance', url: 'https://www.behance.net/samerhaddad' },
    { id: linkId(3), name: 'معرض أعمالي', url: 'https://samerhaddad.design' },
  ],
};

const design: Category = {
  id: '6b1f0c2e-1a4d-4c8e-9f10-000000000001',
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

type ProfileBase = Omit<PublicProfile, 'links'>;

/** Public profiles (`GET /users/{id}`); links are added live by the handler. */
export const mockPublicProfiles: Record<string, ProfileBase> = {
  [MEMBER]: {
    id: MEMBER,
    fullName: 'Samer Haddad',
    photoUrl: null,
    bio: 'Graphic designer, 5 years of logo and brand work.',
    city: 'Amman',
    ratingAvg: 4.9,
    ratingCount: 12,
    completedBookingsCount: 12,
    memberSince: '2026-11-01T09:00:00Z',
    hasVerifiedBadge: true,
    skills: [
      {
        id: 'a1c3e5b7-2d4f-4a6c-8e0b-000000000001',
        kind: 'OFFER',
        category: design,
        customName: null,
      },
    ],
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
    hasVerifiedBadge: false,
    skills: [],
    services: [],
  },
};
