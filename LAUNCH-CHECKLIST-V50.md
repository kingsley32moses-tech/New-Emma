# Maison Événement — V50 public launch checklist

This checklist is deliberately strict. A source ZIP is not a live launch approval. Complete each gate against the actual production deployment.

## A. Company identity and content
- [ ] Confirm the legal/trading name, logo, brand colours, service descriptions, service area and business contact details.
- [ ] Replace illustrative portfolio imagery with photographs Maison Événement owns or has permission to publish. Label any concept imagery clearly.
- [ ] Confirm every displayed package, starting price, inclusion, exclusion and availability statement with the business owner. Do not publish invented prices or client testimonials.
- [ ] Add the real business phone/WhatsApp and monitored email details; test every contact link.
- [ ] Publish privacy, terms, cancellation/refund and enquiry-handling information appropriate to the business and local law. Obtain qualified local review where needed.

## B. Isolated production infrastructure
- [ ] Create a new, empty Supabase PostgreSQL database exclusively for this Maison Événement deployment. Never reuse Emma's Decor's production database or records.
- [ ] Keep the old database and backups separate. Confirm a recovery/backup procedure for the new database.
- [ ] Configure Render secrets: `DATABASE_URL`, `ADMIN_EMAIL`, a unique `ADMIN_PASSWORD` of at least 16 characters, and canonical HTTPS `APP_URL`.
- [ ] Set `ALLOWED_ORIGINS` only if a separate approved frontend origin is used.
- [ ] Configure the custom domain and HTTPS; confirm the canonical URL exactly matches `APP_URL`.
- [ ] Configure `RESEND_API_KEY` and a verified `EMAIL_FROM` only if password-reset email is required at launch. Test delivery and link expiry.
- [ ] Keep payment providers marked inactive until checkout, webhook signature verification, reconciliation, refunds and end-to-end sandbox/live tests have actually been implemented.

## C. Reproducible build and deploy
- [ ] On a trusted networked Node 22 / npm 10 environment, run `npm install --include=dev --no-audit --no-fund`, generate and commit `package-lock.json`, then use `npm ci` for the release build.
- [ ] Run `npm run build`, `npm run pwds:check`, `node --check server/index.js` and inspect the generated `dist/` output.
- [ ] Confirm GitHub Actions passes on the exact release commit.
- [ ] Deploy to a staging service first; verify `/api/health` returns HTTP 200 and reports PostgreSQL storage.
- [ ] Confirm production refuses to start when owner credentials, database URL or HTTPS `APP_URL` are missing.

## D. End-to-end acceptance tests
- [ ] Public site: every navigation item, service link, gallery link, CTA, contact link and footer link works.
- [ ] Android Chrome at narrow widths: no horizontal overflow, clipped text, overlapping controls, unreadable contrast or broken drawers.
- [ ] Desktop and tablet: responsive layout, keyboard navigation, visible focus and reduced-motion behaviour.
- [ ] Customer: register, sign in/out, save and restore a draft, submit an enquiry, see only their own events, message the team, receive notifications, review a quote, accept/decline within the allowed status rules.
- [ ] Owner/staff: sign in, verify role/permission restrictions, manage events, catalogue, inventory, reservations, quotations, messages, team access and reports. Test denied access as well as allowed access.
- [ ] Inventory: test overlapping date ranges, stock adjustments and simultaneous staff actions; ensure unavailable stock cannot be double-booked.
- [ ] Data isolation: confirm no Emma's Decor users, events, messages, quotes or other data appear.
- [ ] Security: verify unauthorised API requests fail, owner password is unique, secrets are not present in the repository or client bundle, and CORS rejects unapproved origins.
- [ ] Recovery: test database backup restoration and account recovery before accepting real customer data.

## E. Go / no-go decision
Do not announce the website as fully launch-ready until sections A–D are signed off on the deployed release. The current code has no active payment collection; quotations are not proof of payment or a signed contract.
