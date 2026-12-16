# V40 verification report

## Passed source checks in this environment

- [x] `node --check server/index.js`.
- [x] `node scripts/prebuild-check.mjs` — required source and stylesheet checks passed.
- [x] `node scripts/pwds-check.mjs` — 24 source-level assertions passed, including the independent brand and storage namespace.
- [x] React JSX transpile/parse check using the globally available TypeScript parser — zero syntax diagnostics in `src/main.jsx` and `src/components/PlanningComponents.jsx`.
- [x] CSS structural scan — braces and parentheses balanced across source CSS files.
- [x] `render.yaml` parsed successfully as YAML; new service name verified.
- [x] Source scan confirms the former brand is absent from customer-facing React and shared chat components.

## Not passed / not verified

- [ ] `npm install --include=dev --no-audit --no-fund` — timed out after 120 seconds in this preparation environment.
- [ ] Vite production build — not run because dependencies could not be installed.
- [ ] Browser-level customer, owner and staff workflow tests.
- [ ] Android Chrome, tablet and desktop visual/device tests.
- [ ] New Render service deployment and production health check.
- [ ] New empty Supabase persistence, role-boundary and record-isolation checks.
- [ ] Resend delivery and password-reset end-to-end tests.
- [ ] PayChangu and PayPal sandbox/live transactions, webhook verification, reconciliation and refunds.

## Data separation requirement

V40 must be deployed as a new Render service using a new, empty Supabase database. Do not connect it to or import the former business database. The former database and its customer records are not modified by this source package.

## Feature boundaries

- Analytics are privacy-minimised session-level estimates and begin after V39/V40 deployment; no historical visitor counts are reconstructed.
- Password recovery requires `RESEND_API_KEY`, a verified `EMAIL_FROM`, and `APP_URL` or `RENDER_EXTERNAL_URL`.
- Quotations are proposals, not signed contracts or confirmed bookings.
- Payment provider status is configuration readiness only; no live checkout or money collection is active.
- Sample imagery and demonstration content are illustrative and are not claimed as completed client work.

## Release decision

**Not production-approved.** Source-level checks pass, but dependency installation, the production build, browser workflows, live persistence, provider integrations and device tests remain outstanding. Do not advertise this as a fully operational live business until those checks are complete.
