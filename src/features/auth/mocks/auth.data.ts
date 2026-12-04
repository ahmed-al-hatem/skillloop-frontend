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

const baseUser = {
  phone: '+962791234567',
  photoUrl: null,
  bio: null,
  city: 'Amman',
  language: 'ar',
  emailVerified: true,
  needsPhone: false,
  hasPassword: true,
  hasVerifiedBadge: false,
  pointsHeld: 0,
  memberSince: '2026-11-01T09:00:00Z',
} as const;

const newMemberStats = {
  pointsAvailable: 0,
  ratingAvg: 0,
  ratingCount: 0,
  completedBookingsCount: 0,
} as const;

const seedAccounts: MockAccount[] = [
  {
    password: 'pass1234',
    user: {
      ...baseUser,
      ...newMemberStats,
      id: '0b8e4a52-3c1d-4f6a-9e7b-2d5c8a1f4e30',
      fullName: 'ليلى منصور',
      email: 'admin@skillloop.test',
      role: 'ADMIN',
    },
  },
  {
    password: 'Member123',
    welcomeGranted: true,
    user: {
      ...baseUser,
      id: '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f',
      fullName: 'Samer Haddad',
      email: 'member@skillloop.test',
      role: 'USER',
      bio: 'مصمّم جرافيك، 5 سنوات من العمل على الشعارات والهويات البصرية.',
      hasVerifiedBadge: true,
      pointsAvailable: 150,
      ratingAvg: 4.9,
      ratingCount: 12,
      completedBookingsCount: 12,
    },
  },
  {
    password: 'Member123',
    suspended: true,
    user: {
      ...baseUser,
      id: '9a1d7c3e-5b2f-4e8a-8c6d-4f3e2a1b0c9d',
      fullName: 'ريم خليل',
      email: 'suspended@skillloop.test',
      role: 'USER',
      pointsAvailable: 10,
      ratingAvg: 4.2,
      ratingCount: 3,
      completedBookingsCount: 3,
    },
  },
  {
    // Registered, email not verified yet: no welcome points.
    password: 'Member123',
    user: {
      ...baseUser,
      ...newMemberStats,
      id: '5c2e8f1a-7d4b-4a9e-b3c6-8e1f2a3b4c5d',
      fullName: 'نور السالم',
      email: 'unverified@skillloop.test',
      phone: '+962781112233',
      role: 'USER',
      emailVerified: false,
    },
  },
  {
    // Google sign-up without a phone: email verified by Google, no password, no points.
    password: null,
    user: {
      ...baseUser,
      ...newMemberStats,
      id: '7e4a1b9c-2d6f-4c8e-a5b7-1c9d3e5f7a2b',
      fullName: 'Omar Khatib',
      email: 'google@skillloop.test',
      phone: null,
      role: 'USER',
      needsPhone: true,
      hasPassword: false,
    },
  },
];

/*
 * Accounts live in localStorage so a registration, a verification or a new password survives a
 * page reload (MSW restarts with the page). Clear it with `localStorage.removeItem('__mock_auth.v4')`.
 * Bump the version when `Me` gains a field, so old saved accounts don't fail `MeSchema`.
 */
const STORAGE_KEY = '__mock_auth.v4';

function load(): MockAccount[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as MockAccount[];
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
