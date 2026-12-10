# V21 — Workflow reliability and staff access refinement

## Fixes
- Corrected the date pattern used when saving authenticated event drafts. Valid calendar dates are now retained instead of being silently converted to an empty date; malformed dates are rejected from the saved draft field.
- Updated the business overview metric to count the actual `Confirmed` event status rather than the unsupported `Approved` status.
- Added stable React keys to the calendar weekday labels to remove avoidable list-render warnings.

## Functionality
- Added explicit staff permission choices to the team invitation form. Owners can now grant only the required capabilities instead of every staff account receiving the same fixed permission set.
- Kept the existing API permission allow-list and account model; selected permissions continue through the existing `/api/team` endpoint.

## Design
- Added a compact, responsive permission picker that follows the existing forest-green and warm-ivory workspace design system.
- Preserved the existing public site, customer workspace, authentication, API routes, PostgreSQL JSONB data model and existing customer records.

## Verification
- `node --check` passed for the Express server and migration scripts.
- React JSX was transpiled with the globally available TypeScript compiler without syntax diagnostics.
- All five application stylesheets passed brace-balance checks.
- The shared ISO date validator was checked against valid, impossible, malformed and leap-day dates.
- A full Vite production build could not be run: package installation timed out and the required dependencies are not available in the local npm cache. Complete the production build after `npm install` in the deployment environment.

## Existing deployment boundaries
- This release does not add payment processing, email/SMS/WhatsApp delivery, email verification, password reset, stock reservation, or multi-instance write coordination. Keep one backend instance and follow the deployment and backup guidance in `README.md`.
