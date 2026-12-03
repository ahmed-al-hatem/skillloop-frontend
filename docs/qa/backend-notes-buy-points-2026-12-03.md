# Backend notes from the buy-points modal — 2026-12-03

**Three requests to the backend team: package display fields, the package catalog, and confirming
the payment polling rate.** They come from the buy-points modal (frontend PRs #263, #264 and #279).
The modal follows the design canvas (page «شراء النقاط»). Contract reference: OpenAPI in
[`docs/back-docs/openapi.yaml`](../back-docs/openapi.yaml).

## 1. `PointPackage` is missing display fields

**Gap.** The design shows a «الأكثر طلباً» (most popular) badge, a one-line description, and
«توفير X% عن السعر المرجعي» (saving against a reference price per point). `GET /point-packages`
returns `id, code, nameAr, nameEn, points, priceCents, currency, sortOrder`. None of these values
is in it.

**What the frontend does now.** It keeps temporary values in one file,
`src/features/wallet/lib/packageDisplay.ts`, marked `TODO(backend)`:

| Value              | Temporary source                                  | Proposed field                                                      |
| ------------------ | ------------------------------------------------- | ------------------------------------------------------------------- |
| Most popular badge | `code === 'GROWTH'`                               | `isPopular: boolean`                                                |
| Description        | map by `code` (STARTER / GROWTH / SCALE)          | `descriptionAr`, `descriptionEn` (nullable)                         |
| Reference price    | constant `$0.10` per point                        | `referencePriceCentsPerPoint` in the response or in public settings |
| Saving %           | computed: `1 − priceCents / (points × reference)` | `savingPct` (integer, computed by the backend)                      |

**Backend action.** Add these fields to `PointPackage` (and to the admin package form) and publish
them in OpenAPI. Once they are in the contract, the frontend deletes `packageDisplay.ts` and reads
them from the API.

## 2. Values the frontend calculates for display

Project rule: the backend calculates prices and balances. The design needs three numbers the API
doesn't send, so the frontend calculates them **for display only**. Nothing is sent back or charged:

- **Price per point**: `priceCents / points` («≈ $0.083 للنقطة الواحدة»).
- **Saving %**: see the table above.
- **Balance after purchase**: `wallet.pointsAvailable + package.points` («رصيدك بعد الشراء»).

**Backend action.** Confirm that calculating these on the frontend is acceptable, or return them:
`pricePerPointCents` and `savingPct` on each package. The balance after purchase can stay on the
frontend, because the real balance always comes from `GET /wallet` after the payment is `PAID`.

## 3. Confirm the package catalog

The OpenAPI example says _Starter 220 = $20, Growth 400 = $35, Scale 600 = $50_. The design and
the MSW mocks use **Starter 150 = $15, Growth 300 = $25, Scale 550 = $45**. The frontend shows
whatever the API returns, so this only needs a decision about the seed data. Tell us which catalog
is final.

## 4. Payment result polling

After the gateway returns, `/me/payments/:id` opens the result modal over the wallet tab. While the
payment is `PENDING`, the modal calls `GET /payments/{id}` **every 2 seconds for up to 60 seconds**
(about 30 requests per member). After that it stays on «نتحقق من دفعتك» and says a notification
will follow. The return path and `returnTo` haven't changed.

**Backend action.** Confirm this rate is under any rate limit on `GET /payments/{id}`. Also confirm
that the member gets a notification when a payment becomes `PAID` / `FAILED` / `EXPIRED` after the
60 seconds.

## Already documented

Sham Cash (proof upload, `PENDING_VERIFICATION`, `REJECTED`) is still a prototype in MSW. See
[Backend follow-up](./backend-integration-follow-up-2026-12-03.md#sham-cash-depends-on-release-scope).
The result modal keeps those states working in MSW only.
