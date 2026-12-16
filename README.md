# Maison Événement — Event Company Website & Private Management Workspace

Maison Événement is **one event company** offering event planning, styling, décor and coordination for weddings, bridal celebrations, birthdays and corporate occasions. The public website represents Maison Événement itself: its services, approach, styling, customer enquiries and event relationships. It is not a marketplace, directory, multi-company platform or website builder for competing event businesses.

The private customer and team areas support the same company. Customers can submit and follow their own event requests, review proposals and communicate with the Maison team. The owner and authorised staff use the private Business Studio to manage Maison's enquiries, bookings, catalogue, inventory, quotations, team and operations. These management tools are behind sign-in and are not the public brand proposition.

The project uses a single-business deployment and a dedicated database for Maison Événement. Do not create separate company registrations, competitor listings, business profiles or multi-tenant functionality as part of this product direction.

## Important data separation before deployment

Connect this Maison Événement instance to its own new, empty Supabase PostgreSQL database. Do not point it at Emma's Decor's existing production database or import Emma's records. This keeps the two businesses' customer accounts, event requests, messages, quotations and other records separate. The legacy PostgreSQL table identifiers (`emma_app_state`, `emma_sessions`) are intentionally retained internally to avoid a risky schema rewrite; a fresh database creates these tables empty.

The local browser-storage namespace uses `maison-evenement-*`, so old Emma's Decor browser drafts and sessions are not loaded. Those old keys are not deleted.

## Company-first public experience

The public homepage is designed to introduce Maison Événement as one event company. Its navigation focuses on the company's services, styling direction, story, planning process and contact. Event categories such as weddings, birthdays, bridal celebrations and corporate events are occasions Maison serves—not separate businesses or marketplace categories.

The customer planning and private team workspace remain connected behind sign-in. The public website should lead customers towards Maison's own services and enquiry process, not towards competing providers. See `CHANGELOG-v44.2.md` and `TESTING-V44.2.md` for the latest correction to the public identity and homepage.

## 1. Create a fresh Supabase database

1. Create a new Supabase project for this Maison Événement instance.
2. Open **Connect** and copy the PostgreSQL **Session pooler** connection string suitable for Render.
3. Keep the database password private. Never place credentials in source files, GitHub, screenshots or chat.
4. Do not import the old Emma's Decor database or its JSONB state into this event-business database.

The API creates its required tables on startup. `server/schema.sql` contains the equivalent SQL for manual setup.

## 2. Configure the Maison Événement Render service

Deploy this project as the Maison Événement event-company website using the included `render.yaml` settings. The Render service name is a technical deployment identifier; it does not mean that the public website is a multi-business platform.

Set these environment values in Render:

- `NODE_ENV=production`
- `DATABASE_URL` = the new Maison Événement Supabase Session Pooler connection string
- `ADMIN_EMAIL` = the Maison Événement owner's login email
- `ADMIN_PASSWORD` = a unique secret of at least 16 characters
- `ADMIN_NAME` = the name used for the Maison Événement owner account
- `PG_POOL_SIZE=5`
- `SESSION_TTL_DAYS=30`
- `APP_URL` = the canonical HTTPS URL of this Maison Événement instance (also used to allow same-origin API requests on a custom domain)
- `ALLOWED_ORIGINS` = optional comma-separated HTTPS origins for any separately hosted approved frontend; leave blank for a same-origin Render deployment
- `RESEND_API_KEY` and `EMAIL_FROM` only after a sender domain has been verified with Resend

Payment provider variables are intentionally not required. The current payment panel reports configuration readiness only; it does not collect money.

## 3. Local development

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Configure a local `.env` file (never commit it).
4. Run `npm run server` for the API and `npm run dev` for Vite in separate terminals.

Production refuses to start without `DATABASE_URL`, a valid owner email, an owner password of at least 16 characters, and a canonical HTTPS `APP_URL`; local development can use the JSON fallback.

## 4. Existing functionality retained

The existing application architecture and workflows remain in place: customer registration and sign-in, event drafts and enquiries, event records, customer conversations, notifications, catalogue, inventory, quotations, team permissions, analytics, password recovery and the owner workspace. The visual brand layer is changed without replacing the API or its application-state model.

## 5. Honest feature boundaries

- Visitor analytics are session-level estimates and begin only after this release is deployed; they do not reconstruct historical visits or identify a verified unique person.
- Password recovery requires correctly configured Resend credentials and a verified sender domain.
- Quotations are proposals; accepting one is not a signed contract, confirmed booking or proof of payment.
- PayChangu and PayPal are not active checkout integrations. No payment capture, webhook verification, reconciliation or refund workflow is claimed as complete.
- Sample photographs and preview UI are illustrative. Replace illustrative photographs with approved Maison Événement event photography and confirm the final service descriptions, packages and contact details before using the deployment as the live company website.

## 6. Release checks

Run:

```bash
npm install --include=dev --no-audit --no-fund
npm run build
npm run pwds:check
node --check server/index.js
```

The repository currently does not include a generated `package-lock.json`; dependency resolution is therefore not yet fully reproducible. Generate and commit the lockfile from a trusted networked Node 22 / npm 10 environment before the production release. The CI workflow intentionally does not enable npm cache until that lockfile exists.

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


## V50 launch hardening

- Production startup now fails closed if the owner account credentials or canonical HTTPS `APP_URL` are missing.
- The canonical `APP_URL` and Render service URL are accepted as same-origin API origins; explicitly approved additional frontend origins can be listed in `ALLOWED_ORIGINS`.
- PostgreSQL idle-client errors are logged rather than becoming unhandled pool events.
- The GitHub Actions workflow no longer requests npm dependency caching without a lockfile.
- See `LAUNCH-CHECKLIST-V50.md` for the remaining human, provider and live-environment release gates.
