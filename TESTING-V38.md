# V38 verification report

## Passed in the preparation environment

- [x] `node --check server/index.js`
- [x] `node scripts/prebuild-check.mjs`
- [x] `node scripts/pwds-check.mjs` — 8 source-level assertions passed.
- [x] TypeScript JSX parser check for `src/main.jsx` — zero syntax diagnostics.
- [x] CSS structural balance check — braces and parentheses balanced across the source CSS files.
- [x] Source inspection confirms quote reporting panels are hidden from staff without quote-read/manage permission.

## Not passed / not verified

- [ ] Vite production build (`npm run build`).
- [ ] Browser tests for all customer and owner journeys.
- [ ] Android, tablet and desktop visual checks.
- [ ] Supabase persistence and permissions tests against the live database.
- [ ] Render deployment and production health check.

An `npm install --include=dev --no-audit --no-fund` attempt in the preparation environment did not complete before timeout. The project has no installed `node_modules` directory, so a Vite production build and browser tests cannot be claimed as passed here.

## Functional reporting logic

The V38 Reports screen uses existing `events` and `quotes` data only. It does not fabricate visitor counts, marketing attribution, paid revenue, expenses or profit. Proposal totals are shown as quoted value for Sent and Accepted proposals, not money received. Quote metrics are hidden from staff who do not have quote-read or quote-manage permission.

## Production status

Not production-approved until the unchecked tests above have been run in a network-connected environment and against the intended production database and deployment.
