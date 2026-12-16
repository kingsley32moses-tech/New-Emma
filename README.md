# Maison Événement — Website Development Studio

Maison Événement is a website design and development studio experience built on the existing React/Vite frontend and Express API architecture. The public homepage is designed to attract business customers, demonstrate industry-specific website concepts and capture qualified project enquiries. The former Emma's Decor project is not the public brand.

## Important separation before deployment

Deploy this showcase as a **new Render service** and connect it to a **new, empty Supabase PostgreSQL database**. Do not point it at the former Emma's Decor production database. This keeps former customer accounts, event requests, messages, quotations and other business records separate and untouched. The legacy PostgreSQL table identifiers (`emma_app_state`, `emma_sessions`) are intentionally retained internally to avoid a risky schema rewrite; a fresh database will create these tables empty for this independent showcase.

The local browser-storage namespace has been changed to `maison-evenement-*`, so old Emma's Decor browser drafts and sessions are not loaded into the showcase. Those old keys are not deleted.

## V43 customer attraction and conversion

V43 repositions the public homepage around website design and development. It includes a responsive conversion journey, an interactive set of six industry-specific concept previews, a project enquiry form, and a protected Website Leads area in the existing Business Studio. The six examples are illustrative portfolio concepts, not claims of completed client commissions. Demo opens and website project enquiries have separate anonymous analytics counters. New website enquiries are stored separately from legacy event requests and can be assigned a lead status. Email replies open the owner's configured mail client; automated email delivery is not claimed. See `CHANGELOG-v43.md` and `TESTING-V43.md`.

## V42 workspace foundation

V42 introduced the editorial visual foundation and role-aware workspace navigation. V43 now replaces the public event-planning homepage with the website-development customer journey. The existing event planning application remains available in the authenticated workspace for preservation and transition purposes.

V43 adds a separate `websiteEnquiries` collection to the existing persistent application-state document and adds protected lead-management endpoints. It does not repurpose or delete event records, replace authentication, or alter the existing database schema.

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
2. Run `npm install` (dependency installation is required before a production build).
3. Configure a local `.env` file (never commit it).
4. Run `npm run server` for the API and `npm run dev` for Vite in separate terminals.

Production refuses to start without `DATABASE_URL`; local development can use the JSON fallback.

## 4. Existing functionality retained

The existing application architecture and workflows remain in place: registration and sign-in, event drafts and enquiries, event records, customer conversations, notifications, catalogue, inventory, quotations, team permissions, analytics, password recovery and the owner workspace. Website-development enquiries are kept in a separate collection and managed through the Website Leads tab. The existing API and application-state model are extended rather than replaced.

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
