# V50 — Launch hardening candidate

## Changes
- Production startup now requires `DATABASE_URL`, `ADMIN_EMAIL`, a unique `ADMIN_PASSWORD` of at least 16 characters, and canonical HTTPS `APP_URL`.
- Same-origin CORS now recognises the configured canonical `APP_URL` and Render external URL, with optional explicit `ALLOWED_ORIGINS`.
- Added a PostgreSQL idle-client error listener.
- Removed npm cache configuration from GitHub Actions because this repository does not yet contain a lockfile.
- Added a safe `.env.example`, detailed production launch checklist and deployment guidance for isolated data, company-owned imagery, email, payments, backups and end-to-end acceptance.

## Validation
- Build preflight: PASS.
- PWDS source checks: PASS (39 checks).
- `node --check server/index.js`: PASS.
- Production dependency install: BLOCKED in this environment by registry/network timeout.
- Production Vite build: NOT RUN because dependencies could not be installed.
- Browser, live PostgreSQL, email, custom-domain, owner login, customer/staff permissions and payment tests: NOT RUN.

V50 is a launch-hardening candidate, not a claim that the deployed production service has passed acceptance testing.
