# Maison Événement — Independent Event-Studio Showcase

Maison Événement is a separately branded event-design and planning showcase built on the existing React/Vite frontend and Express API architecture. The public identity, customer-facing language and visual system have been reworked for this new showcase. The former Emma's Decor project is not the public brand.

## Important separation before deployment

Deploy this showcase as a **new Render service** and connect it to a **new, empty Supabase PostgreSQL database**. Do not point it at the former Emma's Decor production database. This keeps former customer accounts, event requests, messages, quotations and other business records separate and untouched. The legacy PostgreSQL table identifiers (`emma_app_state`, `emma_sessions`) are intentionally retained internally to avoid a risky schema rewrite; a fresh database will create these tables empty for this independent showcase.

The local browser-storage namespace has been changed to `maison-evenement-*`, so old Emma's Decor browser drafts and sessions are not loaded into the showcase. Those old keys are not deleted.

## V42 experience redesign

V42 replaces the earlier split-screen public hero with an immersive editorial homepage and clearer planning call to action. The customer workspace navigation is grouped into Planning, Inspiration and Communication. The Business Studio now presents a separate role-aware sidebar grouped into Operations, Resources and Business; existing admin tab names and permission gates remain in use. The V42 styles are isolated in `src/maison-experience-v42.css`.

V42 does not change the API routes, database schema, authentication model or saved customer records. Review `CHANGELOG-v42.md` and `TESTING-V42.md` for the change scope and validation boundary.

## 1. Create a fresh Supabase database

1. Create a new Supabase project for the Maison Événement showcase.
2. Open **Connect** and copy the PostgreSQL **Session pooler** connection string suitable for Render.
3. Keep the database password private. Never place credentials in source files, GitHub, screenshots or chat.
4. Do not import the old Emma's Decor database or its JSONB state into this showcase database.

The API creates its required tables on startup. `server/schema.sql` contains the equivalent SQL for manual setup.

## 2. Create a new Render service

Create a new Render Web Service from this repository/ZIP and use the included `render.yaml` settings. The service name is `maison-evenement-showcase`.

Set these environment values in Render:

- `NODE_ENV=production`
- `DATABASE_URL` = the new Maison Événement Supabase Session Pooler connection string
- `ADMIN_EMAIL` = the showcase owner's login email
- `ADMIN_PASSWORD` = a unique secret of at least 16 characters
- `ADMIN_NAME` = the name used for the showcase owner account
- `PG_POOL_SIZE=5`
- `SESSION_TTL_DAYS=30`
- `APP_URL` = the canonical HTTPS URL of the new showcase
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
- Sample photographs and inspiration references are illustrative. They are not represented as commissioned Maison Événement client work.
- The public site includes an unobtrusive showcase disclosure. Replace all illustrative content with approved business information before representing this as a live operating company.

## 6. Release checks

Run:

```bash
npm install --include=dev --no-audit --no-fund
npm run build
npm run pwds:check
node --check server/index.js
```

Then test in a browser: public navigation, mobile drawer, event planner, guest draft persistence, registration, login, password reset, customer event ownership, quotes, messages, notifications, catalogue, inventory, team permission boundaries and analytics. Test the new empty database before adding showcase data. Check Android Chrome, tablet and desktop. The included source-level checks do not replace these live tests.

## Data protection and deployment rules

- Do not connect the new showcase to the former Emma's Decor database.
- Do not copy real customer data, personal contact details, private messages or quotations into the showcase.
- Keep the old database intact as a separate archive until its owner decides what to do with it.
- Use one Render instance while the current application stores business state in a single JSONB row; concurrent multi-instance writes are not safe.
- The `/api/health` endpoint checks API/database connectivity, not every workflow.

## V41 experience redesign

V41 replaces the accumulated V37 public refinement override with a consolidated Maison Événement experience stylesheet layered over the stable V35 layout foundation and V39 operational styles. The public website now uses an editorial split hero, stronger story-led page hierarchy, more deliberate service and inspiration layouts, and a clearer three-stage planning process. Customer and management workspaces use the same token system for typography, surfaces, controls, cards and navigation.

See `CHANGELOG-v41.md` and `TESTING-V41.md` for the scope and honest validation record. The Vite production build and live/browser/device tests remain unverified because dependency installation timed out in the preparation environment. This release is a design and source refinement, not production approval. Continue to use an isolated staging deployment and a new empty database as specified above.
