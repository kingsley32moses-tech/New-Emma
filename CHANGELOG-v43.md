# V43 — Connected event planning and business workspace

## Product direction
- Restored the correct Maison Événement purpose: an event-business website with a customer planning experience and a private business-owner/team workspace.
- Explicitly removed the unrelated website-development agency/portfolio direction from the release.
- Kept the original V42 event-led homepage, occasion discovery, services, styling inspiration, enquiry flow, FAQs and contact path.

## Public homepage and customer journey
- Refined the V42 hero message to communicate event planning and connected business operations without changing the established Maison Événement visual identity.
- Rewrote the brand introduction to explain the connected customer and event-team journeys.
- Added a responsive, interactive two-view section: Customer Experience and Event Business Workspace.
- Customer preview explains the existing event planner, mood board, proposals and messages.
- Business preview explains the existing requests, calendar, catalogue, inventory, quotations, team permissions and reports.
- Added a role-aware business owner/team sign-in action using the existing authentication flow.
- Added FAQ disclosures for business workspace capabilities and the fact that online payment collection is not active.

## Preserved
- Existing React/Vite frontend and Express/PostgreSQL backend.
- Existing public event services, occasions, inspiration, event planner and customer enquiry flow.
- Existing customer registration/sign-in, event records, quotations, messaging, notifications and mood board.
- Existing Business Studio routes, permission checks, catalogue, inventory, reservations, team management and reports.
- Existing API routes, database schema, authentication model, storage namespaces and records.
- Existing V41/V42 visual foundations and mobile navigation; V43 is an additive experience layer.

## Boundaries
- This codebase is currently a single-business deployment, not a multi-tenant SaaS with multiple independent event companies sharing one database. Each company must have its own deployment and database unless a separately designed and tested multi-tenant architecture is implemented.
- Online payment processing remains inactive. Quotations are not payment receipts or booking confirmations.
- Sample imagery and preview UI are illustrative; preview labels do not represent live customer or business records.
- No real Emma's Decor records or credentials are included or migrated.
