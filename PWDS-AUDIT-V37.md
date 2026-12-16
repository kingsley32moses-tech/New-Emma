# PWDS audit — Emma's Decor MW V37 source

**Source reviewed:** `Emmas-Decor-MW-v37-Luxury-Editorial-Moodboard.zip`  
**Review basis:** source code, project documentation, changelog and V37 test report.  
**Important:** this is a source-level review. It is not a live-site inspection, production database test, customer interview or proof of deployed behaviour.

## What is already present

- React 18 / Vite frontend and Express API served from one Render web service.
- PostgreSQL JSONB application state with a local JSON fallback for non-production development.
- Password hashing with Node scrypt and persisted hashed session tokens in PostgreSQL.
- Role/permission checks for business operations and account-scoped customer records in the inspected routes.
- Customer event enquiries, drafts, event status, quotations, messages, notifications and profile management.
- Catalogue management, non-destructive archive, stock records, reservations and movement history.
- Inspiration collection and account-backed mood board with guest-local transfer.
- A documented forest-green / ivory / champagne visual direction and V37 responsive design refinements.
- A health endpoint and build preflight script.

## V37 gaps against PWDS

| Area | Source-level finding | Status |
|---|---|---|
| Business discovery | The source contains a design direction and customer journey, but no owner-approved discovery brief, target audience evidence or agreed business KPIs. | Not evidenced |
| Visual design | A coherent editorial direction and multiple refinement stylesheets exist. Real owner-approved portfolio content still needs confirmation. | Partially evidenced |
| Conversion journey | Customer can explore, create a planning account, submit an event enquiry and follow proposals. | Implemented in source; live test outstanding |
| Owner reporting | Existing Reports screen was a placeholder; it did not give the owner useful enquiry/proposal performance from saved records. | Improved in V38 |
| Website traffic analytics | No visitor/session/source/abandoned-enquiry tracking is present in the reviewed source. | Not implemented |
| Payment and finance | No live payment gateway, receipt verification, deposits, refunds, invoices or profit reporting. | Not implemented/configured |
| Messaging delivery | Messages persist in the application, but automated WhatsApp, email and SMS delivery are not connected. | Not implemented/configured |
| Booking availability | Calendar is based on event requests; it is not a live public availability or conflict guarantee. | Limited |
| Quotations | Current quote builder supports one priced line at a time; PDF generation, signatures and payment-term enforcement are not implemented. | Limited |
| Account recovery | Password reset, email verification and forced first-login password change for staff are not implemented. | Not implemented |
| Team operations | Team accounts and permissions exist; staff task assignment/checklists and full account lifecycle management are not evidenced. | Limited |
| Accessibility/performance | No automated accessibility audit, performance budget or browser/device report was included. | Not verified |
| Production build | V37 testing report says Vite did not start because of `vite: Permission denied`; dependency installation did not complete. | Not passed |
| Live integration | Supabase persistence, role boundaries, customer journeys and Render deployment were not verified in V37 report. | Not tested |

## V38 work in this package

- Replaced the Reports placeholder with operational reporting calculated from the existing saved event and quotation records.
- Added enquiry pipeline counts, requested occasion counts, proposal response counts and sent/accepted proposal value.
- Added explicit language distinguishing quoted value from collected revenue and explaining that visitor traffic, traffic sources, payments, expenses and profit are not currently measured.
- Added responsive report panel styling without changing the existing backend data model or introducing a database migration.
- Added the permanent PWDS standard and this source-level audit.

## Critical launch blockers still requiring owner/provider action

1. Complete a successful dependency install and Vite production build in a network-connected environment.
2. Test the production database and existing records with a backup/rollback plan.
3. Run browser/device tests for customer and owner journeys, especially on Android.
4. Replace illustrative catalogue entries and inspiration references with approved business content; do not present inspiration as completed Emma's Decor work.
5. Confirm business contact details, service area, policies, service descriptions and prices with the owner.
6. Decide whether visitor analytics are required; if so, select/configure a privacy-appropriate provider and publish a suitable privacy notice.
7. Implement/configure payment and automated messaging only after provider credentials, commercial terms and end-to-end tests are available.
8. Obtain owner review and explicit launch acceptance.

## Release status

**Needs work — not approved for production release on the basis of this source review alone.** V38 improves operational visibility and establishes the delivery standard, but it does not claim that the unimplemented integrations or unverified production tests are complete.
