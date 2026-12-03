import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, withScenario } from '@/mocks/utils';
import {
  PHONE_PATTERN,
  NewPasswordSchema,
  RegisterRequestSchema,
  ResetPasswordRequestSchema,
  type Me,
} from '../schemas/auth.schema';
import { mockAccounts, saveMockAccounts, WELCOME_POINTS, type MockAccount } from './auth.data';

/*
 * Fake tokens that survive a page reload:
 *   access  = `mock-access.<userId>.<expiresAtMs>`          (15 min, like the real API)
 *   refresh = `mock-refresh.<userId>.<random>`              (rotated on every refresh)
 *   email   = `mock-verify.<userId>.<random>` / `mock-reset.<userId>.<random>` (one use, newest only)
 *   Google  = idToken `mock-google.<email>`
 * Email links are printed to the console instead of being emailed.
 */
const ACCESS_TTL_SECONDS = 900;
const REFRESH_TTL_MS = 30 * 86_400_000;
const RESEND_COOLDOWN_MS = 60_000;
const RESEND_PER_DAY = 5;

/**
 * The member's balance from the fake `GET /wallet` (`__mock=off`: no delay or scenario), so `/me`
 * reports the same `pointsAvailable` after a purchase. Features can't import each other's mocks,
 * so it asks the other endpoint like the real server would read one table. `undefined` on error.
 */
async function walletBalance(request: Request) {
  const auth = request.headers.get('Authorization');
  const res = await fetch(`${env.API_URL}/wallet?__mock=off`, {
    headers: auth ? { Authorization: auth } : {},
  });
  if (!res.ok) return undefined;
  const { pointsAvailable } = (await res.json()) as { pointsAvailable: number };
  return pointsAvailable;
}

const findById = (id: string | undefined) => mockAccounts.find((a) => a.user.id === id);
const findByEmail = (email: unknown) =>
  typeof email === 'string'
    ? mockAccounts.find((a) => a.user.email === email.trim().toLowerCase())
    : undefined;

function issueTokens(userId: string) {
  return {
    accessToken: `mock-access.${userId}.${Date.now() + ACCESS_TTL_SECONDS * 1000}`,
    refreshToken: `mock-refresh.${userId}.${Date.now()}-${crypto.randomUUID()}`,
    accessTokenExpiresIn: ACCESS_TTL_SECONDS,
  };
}

const issuedAt = (id: string) => Number(id.split('-')[0]);

function revokeRefreshId(account: MockAccount, id: string) {
  const now = Date.now();
  account.revokedRefreshIds = [
    ...(account.revokedRefreshIds ?? []).filter((used) => now - issuedAt(used) < REFRESH_TTL_MS),
    id,
  ];
  saveMockAccounts();
}

const authResponse = ({ user }: MockAccount) => ({
  user,
  tokens: issueTokens(user.id),
  needsPhone: user.needsPhone,
});

/** The account behind a valid, unexpired `Authorization: Bearer` header. */
function accountFromRequest(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const [kind, userId, expiresAt] = token.split('.');
  if (kind !== 'mock-access' || Number(expiresAt) < Date.now()) return undefined;
  return findById(userId);
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

/** Creates a one-use email link and "sends" it (logs it). */
function sendEmailLink(type: 'verify' | 'reset', account: MockAccount) {
  const { user } = account;
  const token = `mock-${type}.${user.id}.${crypto.randomUUID()}`;
  (account.emailTokens ??= {})[type] = token;
  // Every verification email counts toward the resend limits, the one sent at sign-up too.
  if (type === 'verify') {
    const now = Date.now();
    account.verificationSentAt = [
      ...(account.verificationSentAt ?? []).filter((sentAt) => now - sentAt < 86_400_000),
      now,
    ];
  }
  saveMockAccounts();
  const path = type === 'verify' ? '/verify-email' : '/reset-password';
  console.info(`[MSW] Email to ${user.email}: ${window.location.origin}${path}?token=${token}`);
}

/** Takes a valid email link token (once). Returns its account, or undefined when invalid/used. */
function consumeEmailToken(type: 'verify' | 'reset', token: unknown) {
  if (typeof token !== 'string') return undefined;
  const [kind, userId] = token.split('.');
  const account = findById(userId);
  if (kind !== `mock-${type}` || account?.emailTokens?.[type] !== token) return undefined;
  delete account.emailTokens[type];
  return account;
}

/** Rule 3.5: verified email + phone → welcome points, once per account. */
function grantWelcomePoints(account: MockAccount) {
  const { user } = account;
  if (!user.emailVerified || !user.phone || account.welcomeGranted) return null;
  user.pointsAvailable += WELCOME_POINTS;
  account.welcomeGranted = true;
  return WELCOME_POINTS;
}

/** A brand-new member with no activity yet. */
function newMember(fields: Pick<Me, 'fullName' | 'email' | 'phone' | 'emailVerified'>): Me {
  return {
    ...fields,
    id: crypto.randomUUID(),
    photoUrl: null,
    bio: null,
    city: null,
    language: 'ar',
    role: 'USER',
    needsPhone: !fields.phone,
    hasPassword: false,
    hasVerifiedBadge: false,
    pointsAvailable: 0,
    pointsHeld: 0,
    ratingAvg: 0,
    ratingCount: 0,
    completedBookingsCount: 0,
    memberSince: new Date().toISOString(),
  };
}

const fieldError = (field: string, message: string) =>
  apiError('VALIDATION_ERROR', 400, [{ field, message }]);

export const authHandlers = [
  http.post(`${env.API_URL}/auth/login`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const body = await readBody(request);
    const account = findByEmail(body.email);
    if (!account?.password || account.password !== body.password) {
      return apiError('INVALID_CREDENTIALS', 401);
    }
    if (account.suspended) return apiError('ACCOUNT_SUSPENDED', 403);
    return HttpResponse.json(authResponse(account));
  }),

  http.post(`${env.API_URL}/auth/register`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const parsed = RegisterRequestSchema.safeParse(await readBody(request));
    if (!parsed.success) {
      const details = parsed.error.issues.map((i) => ({
        field: String(i.path[0]),
        message: i.message,
      }));
      return apiError('VALIDATION_ERROR', 400, details);
    }
    const { fullName, email, phone, password } = parsed.data;
    if (findByEmail(email))
      return apiError('EMAIL_TAKEN', 409, [{ field: 'email', message: 'البريد مستخدم مسبقاً' }]);
    if (mockAccounts.some((a) => a.user.phone === phone)) {
      return apiError('PHONE_TAKEN', 409, [{ field: 'phone', message: 'رقم الهاتف مستخدم مسبقاً' }]);
    }

    const account: MockAccount = {
      password,
      user: { ...newMember({ fullName, email, phone, emailVerified: false }), hasPassword: true },
    };
    mockAccounts.push(account);
    sendEmailLink('verify', account);
    return HttpResponse.json(authResponse(account), { status: 201 });
  }),

  http.post(`${env.API_URL}/auth/google`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const { idToken } = await readBody(request);
    if (typeof idToken !== 'string' || !idToken.startsWith('mock-google.')) {
      return apiError('INVALID_TOKEN', 401);
    }
    const email = idToken.slice('mock-google.'.length).toLowerCase();
    let account = findByEmail(email);
    if (account) {
      account.user.emailVerified = true; // Google proves the email.
    } else {
      const fullName = email.split('@')[0];
      account = {
        password: null,
        user: newMember({ fullName, email, phone: null, emailVerified: true }),
      };
      mockAccounts.push(account);
    }
    if (account.suspended) return apiError('ACCOUNT_SUSPENDED', 403);
    saveMockAccounts();
    return HttpResponse.json(authResponse(account));
  }),

  http.post(`${env.API_URL}/auth/refresh`, async ({ request }) => {
    const { refreshToken } = await readBody(request);
    if (typeof refreshToken !== 'string') return fieldError('refreshToken', 'Required');

    const [kind, userId, issued] = refreshToken.split('.');
    const account = findById(userId);
    if (kind !== 'mock-refresh' || !account || !issued) {
      return apiError('INVALID_TOKEN', 401);
    }
    const createdAt = issuedAt(issued);
    if (
      !Number.isFinite(createdAt) ||
      Date.now() - createdAt >= REFRESH_TTL_MS ||
      createdAt <= (account.sessionsRevokedAt ?? 0) ||
      account.revokedRefreshIds?.includes(issued)
    ) {
      return apiError('INVALID_TOKEN', 401);
    }
    if (account.suspended) return apiError('ACCOUNT_SUSPENDED', 403);

    revokeRefreshId(account, issued);
    return HttpResponse.json(issueTokens(account.user.id));
  }),

  http.post(`${env.API_URL}/auth/logout`, async ({ request }) => {
    const account = accountFromRequest(request);
    if (!account) return apiError('UNAUTHENTICATED', 401);
    const { refreshToken } = await readBody(request);
    if (typeof refreshToken !== 'string') return fieldError('refreshToken', 'Required');
    const [kind, userId, issued] = refreshToken.split('.');
    if (kind === 'mock-refresh' && userId === account.user.id && issued) {
      revokeRefreshId(account, issued);
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${env.API_URL}/auth/verify-email`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const account = consumeEmailToken('verify', (await readBody(request)).token);
    if (!account) return apiError('INVALID_TOKEN', 401);
    account.user.emailVerified = true;
    const welcomePointsGranted = grantWelcomePoints(account);
    saveMockAccounts();
    return HttpResponse.json({ user: account.user, welcomePointsGranted });
  }),

  http.post(`${env.API_URL}/auth/resend-verification`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const account = accountFromRequest(request);
    if (!account) return apiError('UNAUTHENTICATED', 401);
    if (account.user.emailVerified) return apiError('ALREADY_EXISTS', 409);

    const now = Date.now();
    const sent = (account.verificationSentAt ?? []).filter((t) => now - t < 86_400_000);
    const last = sent.at(-1) ?? 0;
    if (now - last < RESEND_COOLDOWN_MS || sent.length >= RESEND_PER_DAY) {
      return apiError('RATE_LIMITED', 429);
    }
    sendEmailLink('verify', account);
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${env.API_URL}/auth/forgot-password`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const { email } = await readBody(request);
    if (typeof email !== 'string' || !email.includes('@')) {
      return fieldError('email', 'البريد الإلكتروني غير صحيح');
    }
    const account = findByEmail(email);
    if (account) sendEmailLink('reset', account);
    return new HttpResponse(null, { status: 204 }); // Same answer when the email is unknown.
  }),

  http.post(`${env.API_URL}/auth/reset-password`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const parsed = ResetPasswordRequestSchema.safeParse(await readBody(request));
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      if (issue.path[0] === 'token') return apiError('INVALID_TOKEN', 401);
      return fieldError(String(issue.path[0]), issue.message);
    }
    const account = consumeEmailToken('reset', parsed.data.token);
    if (!account) return apiError('INVALID_TOKEN', 401);

    account.password = parsed.data.password;
    account.user.hasPassword = true; // Google-only members create a password this way.
    account.sessionsRevokedAt = Date.now();
    saveMockAccounts();
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${env.API_URL}/me`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const account = accountFromRequest(request);
    if (!account) return apiError('UNAUTHENTICATED', 401);
    return HttpResponse.json({
      ...account.user,
      pointsAvailable: (await walletBalance(request)) ?? account.user.pointsAvailable,
    });
  }),

  http.patch(`${env.API_URL}/me`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const account = accountFromRequest(request);
    if (!account) return apiError('UNAUTHENTICATED', 401);

    // `UpdateMeRequest`: only the fields sent change.
    const { fullName, phone, bio, city, language, ...unknownFields } = await readBody(request);
    const unexpected = Object.keys(unknownFields)[0];
    if (unexpected) return fieldError(unexpected, 'هذا الحقل غير قابل للتعديل');
    const text = (value: unknown, max: number) =>
      value === null || (typeof value === 'string' && value.trim().length <= max);
    if (
      fullName !== undefined &&
      (typeof fullName !== 'string' || fullName.trim().length < 3 || fullName.trim().length > 100)
    ) {
      return fieldError('fullName', 'الاسم من 3 إلى 100 حرف');
    }
    if (bio !== undefined && !text(bio, 500)) return fieldError('bio', 'النبذة 500 حرف كحد أقصى');
    if (city !== undefined && !text(city, 60))
      return fieldError('city', 'المدينة 60 حرفاً كحد أقصى');
    if (language !== undefined && language !== 'ar' && language !== 'en') {
      return fieldError('language', 'لغة غير مدعومة');
    }
    if (phone !== undefined) {
      if (typeof phone !== 'string' || !PHONE_PATTERN.test(phone)) {
        return fieldError('phone', 'رقم الهاتف غير صحيح');
      }
      if (mockAccounts.some((a) => a !== account && a.user.phone === phone)) {
        return apiError('PHONE_TAKEN', 409, [
          { field: 'phone', message: 'رقم الهاتف مستخدم مسبقاً' },
        ]);
      }
    }

    const { user } = account;
    if (typeof fullName === 'string') user.fullName = fullName.trim();
    if (bio !== undefined) user.bio = typeof bio === 'string' && bio.trim() ? bio.trim() : null;
    if (city !== undefined)
      user.city = typeof city === 'string' && city.trim() ? city.trim() : null;
    if (language === 'ar' || language === 'en') user.language = language;
    if (typeof phone === 'string') {
      user.phone = phone;
      user.needsPhone = false;
      grantWelcomePoints(account);
    }
    saveMockAccounts();
    return HttpResponse.json(user);
  }),

  // `PUT /me/photo` (multipart `photo`): JPG / PNG / WEBP up to 5 MB. Stored as a data URL so it
  // survives a reload (a cropped square photo is small).
  http.put(`${env.API_URL}/me/photo`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const account = accountFromRequest(request);
    if (!account) return apiError('UNAUTHENTICATED', 401);

    const photo = (await request.formData().catch(() => null))?.get('photo');
    if (!(photo instanceof Blob)) return fieldError('photo', 'اختر صورة');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) {
      return fieldError('photo', 'الصيغ المسموحة: JPG وPNG وWEBP');
    }
    if (photo.size > 5 * 1024 * 1024) return fieldError('photo', 'حجم الصورة 5 MB كحد أقصى');

    account.user.photoUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(photo);
    });
    saveMockAccounts();
    return HttpResponse.json(account.user);
  }),

  http.delete(`${env.API_URL}/me/photo`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const account = accountFromRequest(request);
    if (!account) return apiError('UNAUTHENTICATED', 401);
    account.user.photoUrl = null;
    saveMockAccounts();
    return new HttpResponse(null, { status: 204 });
  }),

  // `POST /me/change-password`: Google-only members have no password to check (they create one
  // with "Forgot password"), so they get `INVALID_CREDENTIALS` like a wrong password.
  http.post(`${env.API_URL}/me/change-password`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;

    const account = accountFromRequest(request);
    if (!account) return apiError('UNAUTHENTICATED', 401);

    const { currentPassword, newPassword, newPasswordConfirmation } = await readBody(request);
    const password = NewPasswordSchema.safeParse(newPassword);
    if (!password.success) return fieldError('newPassword', password.error.issues[0].message);
    if (newPasswordConfirmation !== newPassword) {
      return fieldError('newPasswordConfirmation', 'كلمتا المرور غير متطابقتين');
    }
    if (account.password === null || currentPassword !== account.password) {
      return apiError('INVALID_CREDENTIALS', 401, [
        { field: 'currentPassword', message: 'كلمة المرور الحالية غير صحيحة' },
      ]);
    }
    account.password = password.data;
    saveMockAccounts();
    return new HttpResponse(null, { status: 204 });
  }),
];
