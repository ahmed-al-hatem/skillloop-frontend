import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { api } from '@/shared/api/client';
import { fakeAdapter, type FakeReply } from '@/test/fakeAdapter';
import type { AuthResponse, Me } from '../schemas/auth.schema';

const me: Me = {
  id: '9a7c3e10-52b4-4f6a-8d21-000000000099',
  fullName: 'سامر حداد',
  email: 'member@skillloop.test',
  phone: '+962791234567',
  photoUrl: null,
  bio: null,
  city: null,
  language: 'ar',
  role: 'USER',
  emailVerified: true,
  needsPhone: false,
  hasPassword: true,
  hasVerifiedBadge: false,
  pointsAvailable: 0,
  pointsHeld: 0,
  ratingAvg: 0,
  ratingCount: 0,
  completedBookingsCount: 0,
  memberSince: '2026-01-01T00:00:00.000Z',
};

/** A valid `AuthResponse` (login / register success). */
export const authResponse: AuthResponse = {
  user: me,
  tokens: { accessToken: 'access-1', refreshToken: 'refresh-1', accessTokenExpiresIn: 900 },
  needsPhone: false,
};

/** Answers every API call with `reply` (see `fakeAdapter`). Restore `api.defaults.adapter` after. */
export function serveApi(reply: FakeReply) {
  const fake = fakeAdapter(() => reply);
  api.defaults.adapter = fake.adapter;
  return fake.calls;
}

/** Renders an auth screen with a fresh query client and a router. */
export function renderAuth(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
  return { client, user: userEvent.setup() };
}
