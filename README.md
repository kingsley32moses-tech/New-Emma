# Maison Événement — Event Business Website & Management Workspace

Maison Événement is a reusable event-business website and management experience. It connects a public customer journey—event discovery, planning requests, inspiration, proposals and conversations—with a private business-owner/team workspace for event operations. It is designed as a practical starting point for event companies that need both a customer-facing website and tools to organise their work.

This repository is currently a **single-business deployment**, not a multi-tenant SaaS. Each independent event company must have its own deployment and database. A separate tenant architecture, tenant-level data isolation and company self-registration have not been implemented.

## Important separation before deployment

Deploy each business instance as a separate Render service and connect it to a new, empty Supabase PostgreSQL database. Do not point a new business instance at another company's production database. In particular, do not connect this Maison Événement instance to Emma's Decor's existing production database or import its records. This keeps customer accounts, event requests, messages, quotations and other business records separate and untouched. The legacy PostgreSQL table identifiers (`emma_app_state`, `emma_sessions`) are intentionally retained internally to avoid a risky schema rewrite; a fresh database creates these tables empty.

The local browser-storage namespace uses `maison-evenement-*`, so old Emma's Decor browser drafts and sessions are not loaded. Those old keys are not deleted.

## V43 connected event-business experience

V43 restores the correct product direction: an event-company website with a customer planning experience and a private business workspace. The original V42 event-led homepage sections, event discovery, services, inspiration, event enquiry flow and customer workspace remain. V43 adds a responsive interactive explanation of the customer and event-team experiences, and clarifies the business-owner sign-in path. The new V43 layer is additive; it does not replace the existing event workflows. See `CHANGELOG-v43.md` and `TESTING-V43.md`.

## V42 experience redesign

V42 replaces the earlier split-screen public hero with an immersive editorial homepage and clearer planning call to action. The customer workspace navigation is grouped into Planning, Inspiration and Communication. The Business Studio now presents a separate role-aware sidebar grouped into Operations, Resources and Business; existing admin tab names and permission gates remain in use. The V42 styles are isolated in `src/maison-experience-v42.css`.

V42 does not change the API routes, database schema, authentication model or saved customer records. Review `CHANGELOG-v42.md` and `TESTING-V42.md` for the change scope and validation boundary.

## 1. Create a fresh Supabase database

1. Create a new Supabase project for this event-business instance.
2. Open **Connect** and copy the PostgreSQL **Session pooler** connection string suitable for Render.
3. Keep the database password private. Never place credentials in source files, GitHub, screenshots or chat.
4. Do not import the old Emma's Decor database or its JSONB state into this event-business database.

The API creates its required tables on startup. `server/schema.sql` contains the equivalent SQL for manual setup.

## 2. Create a new Render service

Create a new Render Web Service from this repository/ZIP and use the included `render.yaml` settings. The included service name is `maison-evenement-showcase`; use a separate service name for each independently deployed company.

Set these environment values in Render:

- `NODE_ENV=production`
- `DATABASE_URL` = the new Maison Événement Supabase Session Pooler connection string
- `ADMIN_EMAIL` = the event-business owner's login email
- `ADMIN_PASSWORD` = a unique secret of at least 16 characters
- `ADMIN_NAME` = the name used for the event-business owner account
- `PG_POOL_SIZE=5`
- `SESSION_TTL_DAYS=30`
- `APP_URL` = the canonical HTTPS URL of this event-business instance
- `RESEND_API_KEY` and `EMAIL_FROM` only after a sender domain has been verified with Resend

Payment provider variables are intentionally not required. The current payment panel reports configuration readiness only; it does not collect money.

## 3. Local development

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Configure a local `.env` file (never commit it).
4. Run `npm run server` for the API and `npm run dev` for Vite in separate terminals.

Production refuses to start without `DATABASE_URL`; local development can use the JSON fallback.

## 4. Existing functionality retained

The existing application architecture and workflows remain in place: customer registration and sign-in, event drafts and enquiries, event records, customer conversations, notifications, catalogue, inventory, quotations, team permissions, analytics, password recovery and the owner workspace. The visual brand layer is changed without replacing the API or its application-state model.

## 5. Honest feature boundaries

- Visitor analytics are session-level estimates and begin only after this release is deployed; they do not reconstruct historical visits or identify a verified unique person.
- Password recovery requires correctly configured Resend credentials and a verified sender domain.
- Quotations are proposals; accepting one is not a signed contract, confirmed booking or proof of payment.
- PayChangu and PayPal are not active checkout integrations. No payment capture, webhook verification, reconciliation or refund workflow is claimed as complete.
- Sample photographs and preview UI are illustrative. Replace them with approved company branding, service information and images before using the deployment as a live event-business website.

## 6. Release checks

Run:

```bash
npm install --include=dev --no-audit --no-fund
npm run build
npm run pwds:check
node --check server/index.js
```

Then test in a browser: public navigation, mobile drawer, event planner, guest draft persistence, registration, login, password reset, customer event ownership, quotes, messages, notifications, catalogue, inventory, team permission boundaries and analytics. Test the new empty database before adding business data. Check Android Chrome, tablet and desktop. The included source-level checks do not replace these live tests.

## Data protection and deployment rules

- Do not connect this deployment to the former Emma's Decor database or another company's database.
- Do not copy real customer data, personal contact details, private messages or quotations between company deployments.
- Keep the old database intact as a separate archive until its owner decides what to do with it.
- Use one Render instance while the current application stores business state in a single JSONB row; concurrent multi-instance writes are not safe.
- The `/api/health` endpoint checks API/database connectivity, not every workflow.

## V41 experience redesign

V41 replaces the accumulated V37 public refinement override with a consolidated Maison Événement experience stylesheet layered over the stable V35 layout foundation and V39 operational styles. The public website now uses an editorial split hero, stronger story-led page hierarchy, more deliberate service and inspiration layouts, and a clearer three-stage planning process. Customer and management workspaces use the same token system for typography, surfaces, controls, cards and navigation.

See `CHANGELOG-v41.md` and `TESTING-V41.md` for the scope and honest validation record. The Vite production build and live/browser/device tests remain unverified because dependency installation timed out in the preparation environment. This release is a design and source refinement, not production approval. Continue to use an isolated staging deployment and a new empty database as specified above.
