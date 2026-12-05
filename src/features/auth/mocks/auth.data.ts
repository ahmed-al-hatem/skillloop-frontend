import { people, toUserSummary, type MockPerson } from '@/mocks/people';
import { mockServices } from '@/mocks/services';
import { mockWallets, mockWelcomeBonuses } from '@/mocks/wallet-balances';
import type { Me } from '../schemas/auth.schema';

/**
 * Mock accounts. Log in with these in dev (`VITE_USE_MOCKS=true`). Test values only.
 * `password: null` = Google-only account: sign in with the Google mock token `mock-google.<email>`.
 */
export type MockAccount = {
  password: string | null;
  suspended?: boolean;
  emailTokens?: Partial<Record<'verify' | 'reset', string>>;
  verificationSentAt?: number[];
  revokedRefreshIds?: string[];
  sessionsRevokedAt?: number;
  /** Welcome points already given (rule 3.5: once). */
  welcomeGranted?: boolean;
  /** When the welcome points were given (accounts made in this browser). */
  welcomeGrantedAt?: string;
  user: Me;
};

/** Welcome points given once an account has a verified email AND a phone (setting `welcome_points`). */
export const WELCOME_POINTS = 150;

function seedUser(person: MockPerson, hasPassword = true): Me {
  return {
    ...toUserSummary(person),
    hasVerifiedBadge: person.hasVerifiedBadge,
    phone: person.phone,
    email: person.email,
    bio: person.bio,
    city: person.city,
    language: 'ar',
    role: person.admin ? 'ADMIN' : 'USER',
    emailVerified: person.emailVerified,
    needsPhone: person.phone === null,
    hasPassword,
    pointsAvailable: mockWallets[person.id]?.pointsAvailable ?? 0,
    pointsHeld: mockWallets[person.id]?.pointsHeld ?? 0,
    memberSince: person.joinedAt,
    completedBookingsCount: mockServices
      .filter(({ provider }) => provider.id === person.id)
      .reduce((sum, service) => sum + service.completedCount, 0),
  };
}

const seedAccounts: MockAccount[] = [
  { password: 'pass1234', user: seedUser(people.admin) },
  { password: 'Member123', welcomeGranted: true, user: seedUser(people.member) },
  { password: 'Member123', suspended: true, user: seedUser(people.suspended) },
  { password: 'Member123', user: seedUser(people.unverified) },
  { password: null, user: seedUser(people.google, false) },
];

/*
 * Accounts live in localStorage so a registration, a verification or a new password survives a
 * page reload (MSW restarts with the page). Clear it with `localStorage.removeItem('__mock_auth.v4')`.
 * Bump the version when `Me` gains a field, so old saved accounts don't fail `MeSchema`.
 */
const STORAGE_KEY = '__mock_auth.v4';
const LEGACY_JOINED_AT = '2026-11-01T09:00:00Z';
const legacyNames: Record<string, string> = {
  [people.member.id]: 'Samer Haddad',
  [people.suspended.id]: 'ريم خليل',
  [people.google.id]: 'Omar Khatib',
};

/** Seed cities before they became Syrian governorates; browsers may still have them saved. */
const OLD_CITIES = [
  'Amman',
  'عمّان',
  'بيروت',
  'الرياض',
  'بغداد',
  'دبي',
  'القاهرة',
  'برلين',
  'إسطنبول',
  'رام الله',
];

/** Refresh seeded profile fields on old browsers while retaining edits and account state. */
function refreshLegacyProfile(account: MockAccount): MockAccount {
  const { user } = account;
  const seed = seedAccounts.find(({ user: candidate }) => candidate.id === user.id)?.user;
  if (!seed) return account;
  if (user.memberSince !== LEGACY_JOINED_AT) {
    if (!OLD_CITIES.includes(user.city ?? '')) return account;
    return { ...account, user: { ...user, city: seed.city } };
  }
  return {
    ...account,
    user: {
      ...user,
      fullName: user.fullName === legacyNames[user.id] ? seed.fullName : user.fullName,
      photoUrl: user.photoUrl ?? seed.photoUrl,
      bio:
        user.bio === null ||
        (user.id === people.member.id &&
          user.bio === 'مصمّم جرافيك، 5 سنوات من العمل على الشعارات والهويات البصرية.')
          ? seed.bio
          : user.bio,
      city: OLD_CITIES.includes(user.city ?? '') ? seed.city : user.city,
      ratingAvg: seed.ratingAvg,
      ratingCount: seed.ratingCount,
      completedBookingsCount: seed.completedBookingsCount,
      memberSince: seed.memberSince,
    },
  };
}

function load(): MockAccount[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return (JSON.parse(saved) as MockAccount[]).map(refreshLegacyProfile);
  } catch {
    // Corrupt or unavailable storage: start from the seed.
  }
  return structuredClone(seedAccounts);
}

export const mockAccounts: MockAccount[] = load();

// Restore welcome balances before the wallet mock replays any purchases for this tab.
for (const { user, welcomeGranted, welcomeGrantedAt } of mockAccounts) {
  if (welcomeGranted) {
    mockWallets[user.id] ??= { pointsAvailable: user.pointsAvailable, pointsHeld: user.pointsHeld };
    if (welcomeGrantedAt)
      mockWelcomeBonuses[user.id] = { points: WELCOME_POINTS, at: welcomeGrantedAt };
  }
}

export function saveMockAccounts() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mockAccounts));
  } catch {
    // Storage full or blocked: changes last until the next reload.
  }
}
