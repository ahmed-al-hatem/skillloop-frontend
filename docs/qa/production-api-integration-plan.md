# Connect the SkillLoop frontend to the deployed backend

Ahmed supplies the backend URL. The goal is to run the frontend against the real API with MSW disabled in the connected build.

1. **Verify the URL and contract.** Read `AGENTS.md`, `docs/back-docs/openapi.yaml`, and the [follow-up report](./backend-integration-follow-up-2026-12-03.md). Use the deployed version's contract when the backend team supplies it. Confirm the base URL ends in `/api/v1` exactly once and that `GET /health` and `GET /categories` return JSON from the host. Test CORS from the intended frontend origin and record the origin the backend needs to allow if it rejects the request.
2. **Configure the frontend.** Set `VITE_API_URL` to the verified base URL and `VITE_USE_MOCKS=false` in `.env.local` for testing. Supply both when building for deployment as well. Vite loads them at build time, and Docker takes them as build arguments. Restart Vite or rebuild as applicable. Keep MSW available for opt-in development and use a clean browser session to confirm requests go to the deployed backend URL.
3. **Connect existing screens.** Start with auth, then profile, categories, services, bookings, wallet, and admin. Reuse the API client, TanStack Query, and Zod schemas. Fix confirmed request and response differences, and check screens for directly imported test data. Show the actual availability of features whose endpoints are missing and record the gaps. Recheck Google and Sham Cash in particular given the previous report.
4. **Test and report.** In the browser, test registration, email confirmation, login, session refresh, and logout according to the deployed behavior, then read from the available features. Use dedicated test accounts and records for write tests. Check that the confirmation link uses the intended frontend origin. Run `npm run check` with the real settings. Report the API URL, verified browser flows, and remaining blockers with endpoint and HTTP status where available.

Leave changes local for review. Keep environment files and secrets out of Git. Pushing, merging, and deployment require a separate request.

## Execution prompt

> The deployed backend URL is `<BACKEND_URL>`. Follow `docs/qa/production-api-integration-plan.md` in the frontend repository. Configure the frontend to use the real API and test authentication and the other available features in the browser. Run `npm run check` and report what passed and what is still blocked. Leave changes local for review.
