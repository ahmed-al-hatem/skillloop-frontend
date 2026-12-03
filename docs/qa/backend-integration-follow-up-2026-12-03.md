# Backend follow-up from API integration QA — 2026-12-03

**One confirmed API implementation gap and one documentation correction.** The findings apply to backend `32555a8` on `dev`, using OpenAPI 1.4.4. They reflect the tested snapshot. [Full browser QA matrix](./api-integration-2026-12-03.md).

## Google sign-in needs a scope decision

**Evidence.** `POST /api/v1/auth/google` returned HTTP `404` in the real Chrome test. OpenAPI 1.4.4 documents `POST /auth/google` and its successful `200 AuthResponse`. The tested authentication controller has no Google route. MSW returns a simulated success.

**Backend action.** If Google sign-in is part of the release, expose the documented route and verify it in the target environment. A valid Google ID token should return `200` with `AuthResponse`, including `needsPhone` when applicable. An invalid or expired token should return `401 INVALID_TOKEN`. If Google sign-in is deferred, mark it as unavailable in the published contract so the frontend can match the release scope. Email sign-in passed against the real API.

## Update the health-check instructions

`GET /api/v1/health` returned `200` with `{ "status": "ok" }`, and OpenAPI documents `/health`. The backend README still says a health-check endpoint is unavailable. Update the README to point to `GET /api/v1/health`, which the frontend uses for local API detection.

## Sham Cash depends on release scope

OpenAPI 1.4.4 specifies simulated checkout. Chrome verified both simulated success and decline against the real backend. Chrome verified Sham Cash proof upload and the under-review receipt in MSW. If Sham Cash is included in a release, publish the backend contract for proof submission, review decisions, and payment statuses before connecting the frontend. The confirmed test results require no payment API change for the current simulated scope.

## Findings handled in the frontend

- The frontend now consumes the email verification response and uses the rotated refresh token when retrying logout. Profile categories and category links use the documented API fields.
- Admin category creation and suggestion approval now send the required `slug`. Chrome confirmed `201` for creation and `200` for approval against the real backend and MSW.
- The backend already exposes provider dispute response through `POST /api/v1/disputes/{id}/response`. The missing control is in the frontend. Profile category and badge actions passed at the API level. Their controls are absent from the current profile layout.

The QA matrix records which administrative writes were exercised. These findings do not establish coverage for every administrative operation.
