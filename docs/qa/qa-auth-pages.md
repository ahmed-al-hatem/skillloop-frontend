# QA report: auth pages

Date: 2026-12-02 · Branch: `main` (no code changed) · Env: Vite dev server, MSW mocks (`VITE_USE_MOCKS=true`), built-in browser at 1024×768 and 375×812, light theme.
Scope: `/login`, `/register`, `/forgot-password`, `/check-email`. Read-and-report only; nothing fixed.

## Summary

| Page                | Status                     | Issues                      |
| ------------------- | -------------------------- | --------------------------- |
| `/login`            | Works; 1 shared layout bug | 3 (1 major shared, 2 minor) |
| `/register`         | Works; shared layout bug   | 3 (1 major shared, 2 minor) |
| `/forgot-password`  | Works; shared layout bug   | 3 (1 major shared, 2 minor) |
| `/check-email`      | Works; shared layout bug   | 3 (1 major shared, 2 minor) |
| Shared (AuthLayout) | 1 major                    | counted once below as A1    |

Unique issues: **1 major, 8 minor, 0 critical.** Issue A1 appears on all four pages.

Passed (no issue): RTL layout and Arabic copy; empty / invalid-email / mismatched-password / weak-password validation; server field errors (`EMAIL_TAKEN` shown under the email field with focus); wrong credentials (alert shown, password cleared); suspended account message; 500 on forgot-password; loading state disables the submit button (double submit blocked); `?next=` kept on login → register link and honored after login; redirects (verified user on `/login`, `/register`, `/check-email` goes home; guest on `/check-email` goes to `/login?next=%2Fcheck-email`; unverified user after register/login lands on `/check-email`); resend button cooldown (60 s, survives reload); labels are bound to inputs, errors use `aria-invalid` + `aria-describedby`; no console errors other than expected 4xx/5xx from the mock error paths.

## Issues

### A1. Horizontal scroll on every auth page; content cut off on mobile — major

- Pages: all four (`AuthLayout`).
- Steps: open any auth page at 375px wide (or 1024px: 3px overflow and a horizontal scrollbar).
- Expected: no horizontal scroll.
- Actual: `documentElement.scrollWidth` is 405 vs `clientWidth` 375 (1027 vs 1024 on desktop). In RTL the page opens scrolled 30px to the left (`scrollX ≈ -29.6`), so the start edge of the heading and form labels is clipped ("أنشئ حسابك في" is cut), and the form is off-center.
- Cause: the theme toggle's tooltip (`<span class="absolute z-50 w-max max-w-65 …">`, 90px wide) sits inside `div.absolute.end-4.top-4` (44px) and extends past the viewport even while hidden.
- Files: [Tooltip.tsx:80](src/shared/components/ui/Tooltip.tsx:80), [AuthLayout.tsx:19](src/app/layouts/AuthLayout.tsx:19). Probably also affects other pages that use this tooltip near the edge.
- Fix idea: `overflow-x-clip` on the layout wrapper, or hide the tooltip with `hidden`/`invisible` + `pointer-events-none` instead of opacity only, or position it toward the inside.

### L1. Login: inputs stay editable while submitting — minor

- Steps: set `localStorage.__mock='slow'`, submit valid credentials.
- Expected: submit button disabled (it is) and ideally fields locked. Actual: only the button is disabled/loading; fields can still be edited mid-request.
- File: [LoginPage.tsx:107](src/features/auth/pages/LoginPage.tsx:107).

### L2. Login: no focus returned after a failed login — minor

- Steps: submit wrong password. Expected: focus goes to the password field (it was cleared). Actual: focus stays on the button; keyboard users must tab back.
- File: [LoginPage.tsx:52](src/features/auth/pages/LoginPage.tsx:52).

### R1. Register: page `<title>` is the generic "SkillLoop" — minor

- `LoginPage` and `CheckEmailPage` set a page title; `RegisterPage` (and `ForgotPasswordPage`, see F1) do not. Check `RegisterPage.tsx`.
- Expected: "إنشاء حساب · SkillLoop".

### R2. Register: raw error code shown for unmapped server errors — minor

- Steps: `localStorage.__mock='error'`, submit a valid form. Actual: alert shows `INTERNAL_ERROR`. Expected: Arabic generic message. `getAuthErrorMessage` falls back to the server `message`, and the mock sets `message = code`. The real backend may send a proper message, but `INTERNAL_ERROR` (and similar) should map to `authStrings.common.unexpectedError`.
- Files: [auth.strings.ts:136](src/features/auth/auth.strings.ts:136), mock `apiError` in `src/mocks/utils.ts:58`.

### R3. Register: "log in" link drops `?next=` — minor

- Login → register keeps `next`, but register → login (`/login` link in `RegisterPage`) does not, so the round trip loses the destination.

### F1. Forgot password: page `<title>` is the generic "SkillLoop" — minor

- Same as R1. File: [ForgotPasswordPage.tsx:18](src/features/auth/pages/ForgotPasswordPage.tsx:18).

### F2. Forgot password: success state is dead-end and styled differently — minor

- After success the form is replaced by a centered message with only "back to login". No way to re-send or correct a mistyped email without reloading; the alignment (centered) differs from the form (start-aligned).
- File: [ForgotPasswordPage.tsx:43](src/features/auth/pages/ForgotPasswordPage.tsx:43).

### C1. Check email: icon looks like a "login" badge, not a mail badge — minor (needs design confirmation)

- The page imports `badge-mail-on-*.svg` but the rendered icon is an arrow-into-box (login) glyph. Confirm against Figma and the SVG files in `src/features/auth/assets/icons/`.

### C2. Check email: "التسجيل بحساب آخر" sends the user to `/register` — minor

- A member who wants a different account may want to log in; the button label says "register with another account", which matches the code, but there is no path to `/login` from this page.
- File: [CheckEmailPage.tsx:30](src/features/auth/pages/CheckEmailPage.tsx:30).

## Code notes vs `AGENTS.md` (no violations of the enforced rules found)

- Imports use `@/` and relative paths correctly; no cross-feature deep imports seen in the four pages; types come from Zod; forms use react-hook-form + `zodResolver`; server field errors go through `fieldErrors`; logical RTL classes used (`start`, `end`, `ms-`…); `ROUTES` used.
- `LoginPage` and `ForgotPasswordPage` are page components with inline form logic while `RegisterForm` is split out — inconsistent but allowed.
- `CheckEmailPage` returns `null` when `me.data` is missing (relies on `RequireAuth`), so a failed `me` fetch could show a blank page; low risk.
- Tests/mocks: scenarios via `localStorage.__mock` (`slow`, `error`, `forbidden`, `empty`) work as documented. Seed accounts: `member@`, `admin@`, `suspended@`, `unverified@`, `google@skillloop.test`.

## Not covered

- Dark mode visual pass, admin login redirect, Google sign-in button, `/reset-password` and `/verify-email` (out of scope), real screen reader testing, and real-device mobile (emulated viewport only; A1 was confirmed by DOM measurement).
