# PWDS V39 — Operations and conversion readiness

## Included

- Anonymous, session-level page-view and conversion event tracking from this release onward.
- Owner/staff reports permission-gated analytics for the most recent 30 days.
- Secure password recovery with SHA-256 hashed, single-use, 30-minute reset tokens; successful reset revokes existing sessions.
- Multi-line itemised quotations, validity date validation, customer line-item breakdown and expired-quote response protection.
- Payment-readiness status for PayChangu and PayPal environment configuration. This is readiness reporting only; no checkout, payment capture, webhook, reconciliation or refund flow is active.
- No database schema migration. New arrays are added to the existing JSONB application state and local JSON fallback defaults. Existing users, events, quotes, catalogue, inventory, messages and mood boards are retained.

The business-owner account remains controlled by the `ADMIN_EMAIL` and `ADMIN_PASSWORD` deployment variables and is intentionally excluded from the customer/staff reset endpoint. If owner access is lost, update `ADMIN_PASSWORD` in Render and redeploy.

## Required Render environment settings

Password recovery email (Resend):
- `RESEND_API_KEY` — Resend API key.
- `EMAIL_FROM` — verified sender, for example `Emma’s Decor MW <accounts@your-domain>` using a domain verified with Resend.
- `APP_URL` — canonical HTTPS website origin. If omitted, `RENDER_EXTERNAL_URL` is used.

Payment readiness indicators (optional until the owner chooses providers):
- `PAYCHANGU_PUBLIC_KEY` and `PAYCHANGU_SECRET_KEY`.
- `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`.

Credentials are read only by the server. The UI does not expose them. A configured credential pair is not proof of working payments; provider-specific checkout, webhook signature verification, idempotency, reconciliation, refunds and sandbox/live tests are still required before taking money.

## Analytics privacy and limitations

The browser creates a random session identifier in `sessionStorage`. The API stores event name, page path, session identifier, referring hostname/campaign label and timestamp. It does not intentionally store names, email addresses, full IP addresses or raw user-agent strings. A session is not a verified unique human visitor; people using multiple browsers/devices or clearing session storage may be counted more than once. Analytics begin after this release is deployed; no historical traffic is reconstructed.

The public footer discloses session-level analytics. The business should have the owner review and approve a fuller privacy notice appropriate to its markets and legal obligations before launch.

## Verification required before production approval

- Install dependencies and run `npm run build`.
- Test page-view, planning-start, successful-enquiry and quote-accept events with a real browser.
- Confirm analytics permissions for owner and reporting-enabled staff, and denial for customers.
- Configure Resend and test unknown email, known email, expired token, reused token, invalid token, password update and session revocation.
- Test multi-line quotations, zero-price lines, invalid quantities, expired quotes, customer accept/decline and quote permissions.
- Run PayChangu/PayPal provider sandbox integration only after the owner selects and supplies provider credentials and current integration requirements.
- Test Android Chrome, tablet and desktop; verify all prior user records remain present in the intended production database.
