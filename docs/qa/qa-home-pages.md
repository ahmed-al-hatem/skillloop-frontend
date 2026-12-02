# QA report: home pages (`/` and `/skills`)

Date: 2026-12-02 · Build: `main` @ 5ae9b05 · Dev server with MSW (`VITE_USE_MOCKS=true`) · Browser: in-app pane (Chromium), dark theme.
Scope: read-and-report only. No code was changed.

## Summary

| Page      | Status             | Issues (critical / major / minor) |
| --------- | ------------------ | --------------------------------- |
| `/`       | Pass, minor issues | 0 / 0 / 3                         |
| `/skills` | Pass, minor issues | 0 / 1 / 3                         |

No console errors or warnings on either page. All images load, all 8 home sections render, `<html lang="ar" dir="rtl">` is set, one `<h1>` per page, no horizontal overflow at 375, 768 or 1024 px.

## Issues

### QA-1 (major) — Raw English error message in the Arabic UI

- Page: `/skills` (affects every `ErrorState` that shows a network failure, including the home reviews section)
- Steps: open `/skills`, make the `/services` request fail (e.g. backend down / offline), change the search text.
- Expected: Arabic message, e.g. «تعذّر الاتصال بالخادم».
- Actual: title is Arabic («تعذّر تحميل الخدمات») but the body reads `Network error — the server could not be reached.`
- Where: `src/shared/api/client.ts:36` (hard-coded English). Retry works and recovers correctly.

### QA-2 (minor) — Same `<title>` on every page

- `document.title` is `SkillLoop` on `/` and `/skills`. Expected a page-specific title (e.g. «المهارات والخدمات | SkillLoop») for tabs, history and screen readers.

### QA-3 (minor) — Small touch targets on mobile

- Page: `/` at 375 px. Footer links (`الرئيسية`, `إضافة رصيد`, category links, legal links) are ~34 px tall; the hero search input is 38 px. Guideline is ≥ 44 px (WCAG 2.5.8 minimum 24 px is met). Same pattern on `/skills` tablet (27 controls < 40 px tall in `main`).

### QA-4 (minor) — Footer «إضافة رصيد» shown to logged-out visitors

- Page: `/`. Footer link points to `/wallet`, which needs a session. Verify it redirects to `/login?next=…` for guests, or hide it when logged out. (Not exercised end to end here.)

### QA-5 (minor) — Category naming inconsistent

- Footer says «الذكاء الاصطناعي» / «خدمات بالذكاء الاصطناعي», `/skills` chip says «ذكاء اصطناعي», home category card says «الذكاء الاصطناعي». Pick one label.

### QA-6 (minor) — Invalid filter params are silently ignored

- Page: `/skills?category=nonexistent` or `?type=live`. The page shows "All" with no message; invalid `category` stays in the URL, invalid `type` is dropped on the next change. Acceptable, but a stale `category` in the URL can confuse shared links.

### QA-7 (minor) — Provider name truncated in details dialog on mobile

- Page: `/?service=<id>` or `/skills?service=<id>` at 375 px. «عدنان يبرودي» renders as «عدنان ي…». Consider wrapping or a wider name column.

## What was checked and passed

**`/` (logged out)**

- Hero, popular skills, how it works, why, featured providers, reviews, FAQ, CTA, footer all render, in Figma order, RTL.
- Hero search → `/skills?q=…` (empty search → `/skills`). Header links: `/`, `/skills`, `/#how-it-works`, `/login`. Hash anchors `#how-it-works` and `#faq` exist.
- Category cards → `/skills?category=<slug>`. Featured «عرض التفاصيل» opens the details dialog on the home page (`/?service=<id>`); the booking button shows the login/register gate with `next=` preserved.
- Reviews section: loading skeleton, populated (3 real reviews). FAQ accordion has `aria-expanded`/`aria-controls`; first item opens by default.
- Mobile 375 px: stacked hero, hamburger menu present, no overflow.

**`/skills`**

- Loading skeletons (with `aria-label`), 24 cards on first page, «عرض المزيد» loads the next page (26 total, no duplicates).
- Search (URL-synced, clear button), type filter, sort menu, category chips (scroller with «عرض المزيد من التصنيفات» on tablet) all work and persist in the URL.
- Empty state: «لا توجد نتائج لـ «zzzqq»» with «مسح الفلاتر». Error state: shows `ErrorState` with retry; retry recovers.
- Card links `/skills?service=<id>` open the details dialog; guest booking gate works.
- Layouts: 375, 768, 1024 px fine.

## Code-level notes against AGENTS.md

- No violations spotted in `features/home` or the `/skills` page: named exports, `ROUTES` used, logical (`ms-`/`ps-`/`start-`) classes, loading/error/empty handled, schemas from Zod.
- `features/home/components/FeaturedProvidersSection.tsx` and `PopularSkillsSection` use fixed content (`home.content.ts`, no API) by design; the featured service ids are hard-coded mock UUIDs, so with a real backend those «عرض التفاصيل» links will 404 unless the ids match real services.
- `src/features/home/components/ReviewsSection.tsx` makes up to 1 + 6 requests on home load (services + one reviews call per candidate service). Works, but is chatty; worth a backend aggregate endpoint later (must be added to `openapi.yaml` first).
- Dev only: TanStack Query devtools button is rendered (40×40 px); confirm it is excluded from production builds.

## Not covered

- Logged-in behaviour (needs the auth flow, covered by the separate auth QA), real keyboard tab-order walkthrough beyond ARIA inspection, light theme, and ≥1280 px visual comparison with Figma.
