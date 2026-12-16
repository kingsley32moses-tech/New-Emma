# V39 — PWDS operations, conversion tracking and account recovery

- Added privacy-minimised anonymous session analytics for page views, planning starts, successful enquiry submissions, registrations and accepted quotations. Analytics begin at deployment; historical traffic is not fabricated.
- Added owner/report-permission analytics summary for the last 30 days, including sessions, page views, planning starts, successful enquiries and campaign/referrer grouping.
- Added secure customer/staff password recovery with single-use hashed reset tokens, 30-minute expiry and session revocation after password change. Delivery uses Resend and requires deployment secrets. Owner credentials remain controlled by `ADMIN_PASSWORD` in Render and are not reset through customer recovery.
- Expanded the quote builder to support multiple itemised lines, server-side quantity/price/date validation, customer line-item breakdown and expired-quote response protection. Accepting a quote still does not confirm a booking or collect payment.
- Added a payment-readiness panel for PayChangu and PayPal environment configuration. No payment checkout, capture, webhook, reconciliation or refund feature is activated.
- Added deployment setup and privacy limitations documentation. No SQL schema migration or destructive data changes. New arrays use the existing JSONB state and default safely for older records.

## Verification

- `node --check server/index.js` passed.
- `scripts/prebuild-check.mjs` and `scripts/pwds-check.mjs` are updated for V39.
- React JSX parses with the installed TypeScript JSX parser without syntax diagnostics.
- Full Vite production build, live Resend delivery, provider sandbox transactions, live Supabase persistence, Render deployment and physical device tests remain unverified because npm dependency installation timed out in the preparation environment.
