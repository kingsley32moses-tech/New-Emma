# PWDS V39 source audit

## Implemented in source

- Anonymous session-level page-view and conversion event tracking, with a reporting endpoint protected by `reports.read`.
- Owner/staff reports show 30-day sessions, page views, planning starts, successful enquiries, enquiry conversion rate and referrer/campaign groupings.
- Password recovery for customer/staff accounts with hashed single-use tokens, expiry and session revocation. Delivery is configurable through Resend. The business-owner account remains deployment-managed.
- Multi-line quotation creation, validation, customer line-level pricing display, expiry handling and accepted-quote conversion event.
- Owner-only PayChangu/PayPal configuration readiness view that explicitly says payment collection is not active.
- No destructive schema change; backward-compatible default arrays extend existing state.

## Remaining business/technical work

1. Confirm the business owner has approved the privacy notice and analytics practice for its customer markets.
2. Configure and verify Resend sender-domain ownership and password recovery end to end.
3. Select the actual payment provider(s), obtain current provider integration requirements and implement checkout, signed webhooks, idempotency, reconciliation, receipts and refunds. The readiness panel is not a payment integration.
4. Add downloadable branded PDF quotations/invoices only after the owner approves the legal and commercial wording.
5. Add a complete browser test suite and execute Android/tablet/desktop checks.
6. Verify backups, production data counts, restore procedure, Render health and one-instance deployment constraints.
7. Complete owner discovery and sign-off for prices, portfolio images, terms, service areas and cancellation/refund policies.

## Important limitation

The source ZIP does not contain the live Supabase records or Render environment secrets. This audit cannot prove production data integrity, email delivery, payment status or deployment success. Existing source data handling was preserved; live records still require a controlled backup and staging/production verification.
