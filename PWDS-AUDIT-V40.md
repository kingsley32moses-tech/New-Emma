# PWDS audit — V40 Maison Événement showcase

## Delivered in source

- Independent brand name, monogram, brand line, public metadata and customer-facing language.
- New visual token system and responsive brand layer for the public website, customer account and business workspace.
- Showcase disclosure clarifying that imagery and sample content are illustrative.
- Separate browser-storage namespace so the showcase does not read old local Emma's Decor drafts or sessions.
- New Render service name and explicit deployment guidance for a new empty Supabase database.
- Legacy backend architecture and table identifiers retained to avoid destructive schema migration.
- V40 source checks added to the PWDS test suite.

## Important residual risks

- The V39 production build was not verified because dependency installation timed out in the preparation environment. V40 therefore cannot be called production-ready.
- Browser-level workflows, live persistence, customer/staff permission boundaries and device layouts still require staging validation.
- Password recovery requires Resend configuration and end-to-end email tests.
- Payment readiness is not payment collection. Provider checkout, signed webhook verification, idempotency, reconciliation and refund handling remain unimplemented.
- The current app-state JSONB model is not safe for concurrent multi-instance writes; keep one Render instance.
- The sample imagery and content should be replaced or approved before the showcase is presented as a live operating company.

## Data separation decision

The V40 deployment must use a new Render service and a new empty database. Do not reuse or migrate the former Emma's Decor database into this showcase. The old database should remain intact until its owner explicitly decides how to archive or dispose of it.
