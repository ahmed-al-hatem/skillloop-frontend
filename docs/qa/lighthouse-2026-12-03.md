# SkillLoop Lighthouse audit — 2026-12-03

**English** · [العربية](lighthouse-2026-12-03.ar.md)

[Deployed frontend](https://skillloop.justfortesting.ovh/) · [Issue #301](https://github.com/ahmed-al-hatem/skillloop-frontend/issues/301)

All 36 deployed target URLs have valid mobile Lighthouse reports, covering 35 effective route templates and the linked `/add-phone` 404. Desktop baselines cover `/`, `/skills`, and `/login`.

## Method

- Chrome ran Lighthouse 12.8.2 in Chrome 158 navigation audits. The Windows browser-control interfaces returned a missing native pipe error, so Lighthouse CLI controlled Chrome directly. Use the default mobile configuration and `--preset=desktop` for the desktop counterpart.
- The audit covers route templates. Dynamic paths use one representative record where available. Routes that share a shell still have individual audit entries. Hash links and query-driven views are identified as states of their parent page.
- Production scores describe what the browser reached on the deployment. A guest redirect measures its destination. The authenticated MSW runs use a local production build with synthetic records and measure frontend behavior with those fixtures.
- Scores are out of 100. LCP is Largest Contentful Paint, TBT is Total Blocking Time, and CLS is Cumulative Layout Shift. These are lab samples. Repeat a comparison with the same Chrome version, profile, and environment to account for run-to-run variation. [Chrome Lighthouse guidance](https://developer.chrome.com/docs/devtools/lighthouse)

To repeat a guest measurement from PowerShell with Chrome installed:

```powershell
npm exec --yes --package=lighthouse@12.8.2 -- lighthouse 'https://skillloop.justfortesting.ovh/' --chrome-flags='--headless' --output=json --output-path="$env:TEMP/skillloop-home-mobile.json"
```

For a protected route, use a dedicated browser profile with an authorized test session, open the route, and run the Lighthouse navigation audit with storage reset disabled where session storage is required. Check the final displayed URL and page content before assigning a score to the requested route. Use an isolated MSW build to exercise fixture-dependent payment states. [Authenticated Lighthouse audits](https://github.com/GoogleChrome/lighthouse/blob/main/docs/authenticated-pages.md)

## Route baseline results

Each cell lists Performance / Accessibility / Best Practices / SEO, followed by LCP in seconds, TBT in milliseconds, and CLS.

| Route                         | Deployment · mobile                  | Local MSW · mobile                   | Deployment · desktop              |
| ----------------------------- | ------------------------------------ | ------------------------------------ | --------------------------------- |
| `/`                           | 37/100/100/92 · 8.15 · 793 · 0.012   | —                                    | 79/100/100/92 · 1.92 · 53 · 0.006 |
| `/skills`                     | 39/98/100/92 · 5.94 · 1097 · 0.003   | —                                    | 60/98/100/92 · 2.94 · 5 · 0.136   |
| `/users/:id`                  | 32/100/100/92 · 7.62 · 748 · 0.154   | —                                    | —                                 |
| `/login`                      | 54/100/100/92 · 5.35 · 389 · 0.004   | —                                    | 68/100/100/92 · 2.82 · 10 · 0.002 |
| `/register`                   | 45/100/100/92 · 6.77 · 506 · 0.007   | —                                    | —                                 |
| `/forgot-password`            | 38/100/100/92 · 10.11 · 698 · 0.004  | —                                    | —                                 |
| `/reset-password`             | 52/100/100/92 · 5.88 · 333 · 0.001   | —                                    | —                                 |
| `/verify-email`               | 43/100/100/92 · 9.64 · 474 · 0.001   | —                                    | —                                 |
| `/admin/session-expired`      | 44/100/100/92 · 7.52 · 604 · 0.003   | —                                    | —                                 |
| `/me/services/new`            | 36/100/100/92 · 8.59 · 842 · 0.003   | —                                    | —                                 |
| `/notifications`              | 44/100/100/92 · 7.44 · 511 · 0.003   | —                                    | —                                 |
| `/help`                       | 39/100/100/92 · 7.54 · 739 · 0.003   | —                                    | —                                 |
| `/privacy`                    | 27/100/100/92 · 7.23 · 3777 · 0.003  | —                                    | —                                 |
| `/terms`                      | 48/100/100/92 · 7.67 · 354 · 0.003   | —                                    | —                                 |
| `/cancellation-policy`        | 48/100/100/92 · 7.41 · 359 · 0.003   | —                                    | —                                 |
| `/*`                          | 47/100/100/92 · 7.96 · 403 · 0.003   | —                                    | —                                 |
| `/add-phone`                  | 52/100/100/92 · 6.92 · 340 · 0.003   | —                                    | —                                 |
| `/check-email`                | 74/100/100/92 · 1.64 · 1226 · 0.025  | 74/100/100/92 · 1.96 · 1030 · 0.025  | —                                 |
| `/me`                         | 48/97/100/92 · 1.72 · 1753 · 0.518   | 53/97/100/92 · 1.86 · 1190 · 0.514   | —                                 |
| `/wallet`                     | 45/100/100/92 · 1.77 · 2175 · 0.983  | 46/100/100/92 · 1.95 · 1588 · 0.983  | —                                 |
| `/checkout`                   | 55/100/100/92 · 1.85 · 1598 · 0.319  | 43/100/100/92 · 2.20 · 4362 · 0.319  | —                                 |
| `/checkout/stripe`            | 48/100/100/92 · 1.56 · 3221 · 0.346  | 51/100/100/92 · 1.97 · 1175 · 0.346  | —                                 |
| `/checkout/sham/:paymentId`   | 71/100/96/92 · 1.67 · 1397 · 0.087   | 51/89/100/92 · 2.01 · 1234 · 0.442   | —                                 |
| `/me/payments/:id`            | 42/100/100/91 · 1.75 · 3527 · 1.519  | 42/100/100/91 · 1.99 · 1169 · 1.523  | —                                 |
| `/admin`                      | 71/100/100/92 · 1.96 · 1653 · 0.001  | 44/100/100/92 · 4.21 · 19831 · 0.001 | —                                 |
| `/admin/disputes`             | 74/100/100/92 · 1.85 · 1283 · 0.001  | 75/100/100/92 · 2.04 · 974 · 0.006   | —                                 |
| `/admin/disputes/:id`         | 70/100/100/92 · 2.09 · 1991 · 0.001  | 58/100/96/92 · 2.92 · 4450 · 0.001   | —                                 |
| `/admin/members`              | 69/100/100/92 · 2.30 · 1729 · 0.024  | 67/100/100/92 · 2.38 · 1592 · 0.023  | —                                 |
| `/admin/members/:id`          | 67/100/100/92 · 2.28 · 1586 · 0.114  | 44/100/100/92 · 3.75 · 5725 · 0.114  | —                                 |
| `/admin/bookings`             | 71/100/100/92 · 1.96 · 1907 · 0.001  | 67/100/100/92 · 2.19 · 1983 · 0.002  | —                                 |
| `/admin/bookings/:id`         | 62/100/100/91 · 1.77 · 2737 · 0.144  | 70/100/100/91 · 2.26 · 833 · 0.143   | —                                 |
| `/admin/services`             | 73/100/100/92 · 1.54 · 1654 · 0.000  | 72/100/100/92 · 2.35 · 1199 · 0.000  | —                                 |
| `/admin/categories`           | 69/96/100/92 · 1.86 · 4130 · 0.000   | 72/96/100/92 · 2.25 · 1195 · 0.001   | —                                 |
| `/admin/category-suggestions` | 70/100/100/91 · 2.00 · 1804 · 0.000  | 80/100/100/91 · 1.95 · 736 · 0.000   | —                                 |
| `/admin/settings`             | 27/100/100/91 · 14.29 · 2087 · 0.000 | 45/100/100/91 · 3.99 · 1423 · 0.000  | —                                 |
| `/admin/*`                    | 75/100/100/91 · 1.80 · 1178 · 0.000  | 82/100/100/91 · 1.90 · 651 · 0.000   | —                                 |

## Findings and repair plan

| Priority | Evidence                                                                                                                                                                                                        | Fix and verification                                                                                                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1       | The production mobile homepage scored 37 for performance, with 6.4 s FCP, 8.15 s LCP, 793 ms TBT and 0.012 CLS. Lighthouse estimated 188 KiB of unused JavaScript.                                              | Defer route-specific code from the initial bundle. Compare transferred JavaScript and cold-load timings on the homepage and representative routes. Exercise direct URLs, auth redirects, and error states. |
| P1       | The student artwork was the homepage mobile LCP element. Its load delay was about 70% of LCP. Lighthouse estimated 248 KiB of image savings.                                                                    | Serve responsive WebP sizes for the artwork and verify the browser selects an appropriate source at mobile and desktop widths. Track image bytes, request start time, and LCP on the same build settings.  |
| P2       | The production homepage scored 92 for SEO. Lighthouse reported 57 `robots.txt` parser errors while the host served the SPA HTML fallback.                                                                       | Ship a static plain-text `robots.txt`. Verify its HTTP response and rerun `robots-txt` after the image is deployed.                                                                                        |
| P2       | Lighthouse flagged 30 resources loaded over HTTP/1.1 on the production mobile homepage.                                                                                                                         | Check the public reverse proxy's TLS and ALPN configuration with the deployment owner. Recheck protocol and asset waterfall on the production host after any infrastructure change.                        |
| P2       | `/skills` scored 98 for accessibility with service fixtures. The card titles were level-three headings immediately after the page's level-one heading.                                                          | Give the results region a level-two heading. Verify the heading hierarchy with loaded results and rerun `heading-order`.                                                                                   |
| P2       | The baseline mobile `/me` MSW run recorded CLS of 0.514. The footer accounted for most of the shift when member content replaced the auth loading state. The deployed public profile run recorded CLS of 0.154. | Reserve space for profile content across auth and data loading. Inspect shift clusters for each profile and compare CLS across several idle runs.                                                          |
| P2       | Local `/me` and `/me?tab=bookings` reported contrast or visible-label mismatches on checklist, card, and booking controls.                                                                                      | Adjust failing text tokens and accessible names with member fixtures. Verify the reported controls by keyboard, with the visible text and accessibility tree, and in both themes.                          |

## Delivered fixes and verification

- Auth, skills, profile and checkout load their page modules on demand. Chrome verified direct guest links retained the requested destination, and a signed-in MSW flow returned to the wallet tab and redirected from login to `/skills`.
- The home service details dialog loads on first open. Chrome verified the loading status, focus into the dialog and back to its opener, a second card, and the sign-in prompt when a guest books.
- Chrome selected the 67,966-byte, 800 px hero WebP at 412 CSS px with DPR 1.75 and at 1440 CSS px with DPR 1. The original was 283,388 bytes.
- With fixture data, the skills list exposes H1, H2 for the results, and H3 for each card. The built `robots.txt` responded `200` with `text/plain`.

These were cold mobile navigations on the same machine and the same unavailable loopback API with MSW disabled. The scores and timings are single-run samples under varying machine load.

| Local mobile route and build  | Scores         | LCP (s) | TBT (ms) | CLS   |
| ----------------------------- | -------------- | ------- | -------- | ----- |
| `/` · baseline `47b91de`      | 28/100/96/92   | 9.72    | 10,017   | 0.012 |
| `/` · final patch             | 61/100/96/100  | 5.47    | 62       | 0.012 |
| `/login` · baseline `47b91de` | 68/100/100/92  | 4.74    | 224      | 0.004 |
| `/login` · final patch        | 64/100/100/100 | 5.21    | 0        | 0.004 |

The homepage entry and module preloads fell from 1,107,701 to 888,021 uncompressed JavaScript bytes. Chrome recorded 344,565 → 308,839 bytes transferred over 24 → 47 script requests and 283,658 → 68,234 bytes for the hero. Measure the production waterfall after rollout because HTTP/1.1 request overhead differs from the local preview. The homepage FCP was 3.62 → 4.85 seconds in the same sample. Recheck the login LCP on a quiet machine.

## Coverage notes

- The baseline uses 35 effective route templates and the linked but unregistered `/add-phone`, which renders the public 404. `/admin/*` has its own missing-page view. `/login` appears twice in route definitions because a placeholder is shadowed by the working auth route. Disabled admin menu entries and homepage hash links have no independent route template.
- The deployed browser served API fixtures through MSW. For protected routes, Chrome confirmed the deployed `/api/v1/me` handler was served by the service worker. A dedicated browser used synthetic session state and blocked non-GET/HEAD network requests. Real API timings and real account flows are outside the measurements.
- `/wallet` resolves to `/me?tab=wallet`. `/me/payments/:id` opens the result on the wallet tab. The deployed Sham Cash link used an unknown payment ID and exercised the missing-payment state. The isolated local MSW audit exercised the populated transfer screen using an in-browser fixture. Password reset and email verification used their missing-token states.
- The local mobile run also audited bookings, wallet, reviews, the buy-points modal, member-forbidden admin access, and admin member-list empty and error states. The local member checkout, booking and profile results and scores are sensitive to rendering state and lab machine load. A dash in the baseline table means that profile and environment were unmeasured. Lighthouse runtime errors are shown explicitly.

The first route-split build moved the footer during `/skills` loading when the API was unavailable. The revised build reserves a viewport for the route fallback, keeps the auth layout out of the initial fallback, and reserves intrinsic dimensions for the footer logo. Chrome traces showed the added 0.834 skills shift and the added 0.065 login shift disappeared. The pre-existing 0.279 shift from the skills skeleton to the API-error state remains. Track the member layout and accessibility findings separately in [#309](https://github.com/ahmed-al-hatem/skillloop-frontend/issues/309).

The populated MSW skills comparison improved accessibility 98 → 100 and performance 45 → 49. LCP was 5.62 → 6.20 s and CLS was 0.002 → 0.005. The comparable no-data skills CLS was 0.281 → 0.279 after the loading layout revision. These results include both a loaded catalog and an unavailable API.

## Production verification after PR #316

The image for `b4a24b9` was published and the host served the new `robots.txt` as plain text. Chrome 158 and Lighthouse 12.8.2 ran these additional mobile samples against the live host.

| Route and sample            | Scores         | FCP (s) | LCP (s) | TBT (ms) | CLS   |
| --------------------------- | -------------- | ------- | ------- | -------- | ----- |
| `/` · after rollout         | 54/100/100/100 | 5.56    | 6.60    | 262      | 0.012 |
| `/skills` · after rollout   | 54/100/100/100 | 7.61    | 8.70    | 191      | 0.005 |
| `/skills` · isolated repeat | 41/100/100/100 | 6.40    | 7.80    | 649      | 0.002 |

The live homepage hero resource shrank from 283,388 to 67,966 bytes. Homepage scripts transferred about 33 kB less across 50 requests, up from 25. Skills kept the same 25,398-byte service response and first card heading as the LCP element. The heading's render delay rose from 5.25 s to 7.86 s and 7.05 s in the two new samples. The route recorded 58 script requests, up from 25. These observations justify checking the skills startup dependency chain and the HTTP protocol independently. [Skills follow-up #319](https://github.com/ahmed-al-hatem/skillloop-frontend/issues/319)

### Skills dialog follow-up

On top of `401e414`, `/skills` now uses the existing deferred dialog. In a cold populated MSW preview, Chrome loaded the catalog without the dialog chunk and fetched that chunk on the first card open. Keyboard activation, focus restoration, Escape, direct detail links, and the guest booking prompt passed.

The paired mobile Lighthouse sample moved from 41/100/100/100 to 60/100/100/100, with LCP 6.27 → 6.11 s, TBT 1,091 → 236 ms, and CLS 0.002 in both builds. The separate browser trace counted 58 → 59 JavaScript resource entries on `/skills` with encoded bytes 517,320 → 516,455. On `/`, entries were 55 → 57 with 507,276 → 509,930 bytes. Recheck production results across multiple runs before attributing the timing improvement to this change.

### Live skills re-audit and public TLS

Three fresh mobile Lighthouse navigations on the deployed build returned HTTP 200 for the page and the service list. The first card heading remained the LCP element. Chrome never fetched the service details dialog chunk on initial navigation.

| Sample | Scores         | LCP (s) | TBT (ms) | CLS   |
| ------ | -------------- | ------- | -------- | ----- |
| 1      | 31/100/100/100 | 8.33    | 1,354    | 0.003 |
| 2      | 39/100/100/100 | 9.04    | 726      | 0.010 |
| 3      | 51/100/100/100 | 8.95    | 265      | 0.002 |

Median LCP was 8.95 s. The production data confirms the deferred module and shows that catalog LCP remains high. The deployments and machine load differed across the historical rounds, so the timing samples cannot isolate the effect of the dialog change.

The public endpoint negotiated HTTP/1.1 over verified TLS 1.3 when the client offered `h2,http/1.1`. An `h2`-only negotiation returned ALPN alert 120. The public `Server` header reported nginx 1.28.0. The frontend image uses nginx 1.30 on cleartext port 8080, and GitHub Actions publishes it to the container registry. Enabling `http2 on;` belongs to the public TLS server block. Host configuration, validation, and the post-change Lighthouse check are tracked in [#338](https://github.com/ahmed-al-hatem/skillloop-frontend/issues/338). [Nginx HTTP/2 documentation](https://nginx.org/en/docs/http/ngx_http_v2_module.html)

## Member layout and accessibility follow-up

[Issue #309](https://github.com/ahmed-al-hatem/skillloop-frontend/issues/309) reserves space for the profile and wallet across auth, loading, and short states. The wallet balance skeleton uses the same card structure as the loaded state. The payment result panel keeps its position while the result content changes. The existing wallet and payment redirects retain their history and sign-in behavior.

The follow-up also fixes contrast on paused service cards, booking counts, inactive categories, and the Sham Cash currency label. The profile photo action and booking rows expose accessible names that include their visible text. The points packages and transfer details use native list structures.

These paired mobile samples used the same local MSW fixtures on the `19a5b89` baseline and the final patch. Each cell contains the baseline and patched values.

| Route or state           | CLS           | Accessibility |
| ------------------------ | ------------- | ------------- |
| `/me`                    | 0.512 → 0.026 | 97 → 100      |
| `/me?tab=bookings`       | 0.388 → 0.051 | 96 → 100      |
| `/wallet`                | 0.985 → 0.005 | 100 → 100     |
| `/me/payments/:id`       | 1.516 → 0.005 | 100 → 100     |
| Buy points dialog        | 0.493 → 0.005 | 99 → 100      |
| Populated Sham Cash mock | 1.059 → 1.059 | 89 → 100      |
| `/admin/categories`      | 0.000 → 0.000 | 96 → 100      |

Chrome checks covered slow auth, an empty wallet, auth errors, an invalid wallet payment ID, successful and cancelled gateway URLs, sign-in return, Escape, and Back from the wallet alias. The populated mock-only Sham Cash route still exhibited its baseline layout shift. Its accessibility findings passed after fixing contrast and definition list markup.
