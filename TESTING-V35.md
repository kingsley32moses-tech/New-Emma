# V35 verification record

## Passed in this environment
- `node --check server/index.js`
- `node --check scripts/prebuild-check.mjs`
- `node scripts/prebuild-check.mjs`
- Static checks for guest-draft preservation/migration, draft idempotency, catalogue price-on-request handling, image URL validation, and the consolidated stylesheet.
- CSS import consolidation preserves the original stylesheet order.
- ZIP archive integrity (`unzip -t`) after packaging.

## Not verified here
- `npm install` did not complete before the environment timeout, so Vite and React dependencies were unavailable.
- Consequently, `npm run build`, browser rendering, live API integration and the Render deployment were not verified in this environment.
- A live database backup and migration rehearsal cannot be performed without access to the owner's Supabase/Render environment.

No database schema migration is included in V35. The app-state JSONB store and existing customer records are retained by the existing backend code.
