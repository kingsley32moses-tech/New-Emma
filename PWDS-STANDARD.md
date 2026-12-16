# Professional Website Development Standard (PWDS)

**Status:** Project-wide delivery standard  
**Applies to:** Every website and web application built, redesigned, maintained or handed over by this team.

## Purpose

A website is not considered successful merely because it looks attractive or its pages load. It must solve a defined business problem, help the intended customer take the next step, work reliably, protect its data and give the owner a truthful understanding of what it can and cannot do.

## The five delivery gates

A project moves through these gates in order. A failed critical gate blocks launch; it is not waived by visual polish.

### Gate 1 — Business discovery

- Identify the decision-maker, business model, audience and service area.
- Record the business goals and the customer problems the website should solve.
- Map the journey from first visit to enquiry, purchase, booking or other desired outcome.
- Agree what success will be measured by and what is outside scope.
- Verify business facts, service descriptions, prices, policies, testimonials and imagery with the owner.
- Separate assumptions and recommendations from confirmed business information.

**Evidence required:** discovery brief, goals, audience, customer journey, approved content list and scope.

### Gate 2 — Experience and design

- Establish a distinctive visual identity that suits the actual business and audience.
- Define reusable typography, colour, spacing, component, border, radius and interaction rules.
- Design mobile-first layouts rather than shrinking desktop screens.
- Make navigation, page hierarchy, primary actions, forms and error states clear.
- Use genuine approved business imagery wherever available; label inspiration imagery honestly.
- Avoid generic template patterns, decorative clutter, excessive gradients, inconsistent geometry and unnecessary animation.
- Check keyboard focus, readable contrast, labels, semantic structure and reduced-motion preferences.

**Evidence required:** design direction, key screen review, responsive review and approved content/imagery.

### Gate 3 — Development and integration

- Inspect the existing architecture, routes, database, authentication, roles, permissions and integrations before modifying an established project.
- Preserve existing records and working behaviour unless an approved migration explicitly changes them.
- Implement complete customer journeys, not isolated buttons or attractive page mock-ups.
- Validate all user input on the server; enforce authorization on every protected operation.
- Provide loading, success, empty, validation and failure states.
- Keep secrets out of source control and browser bundles.
- Make integrations explicit: a visible payment, message, booking or analytics feature must be connected to a real provider or clearly labelled as unavailable/not configured.
- Use non-destructive archival and auditable changes for business records where appropriate.

**Evidence required:** architecture notes, implementation notes, API/data checks and migration/rollback plan when applicable.

### Gate 4 — Quality assurance

- Run dependency installation and a production build in a supported environment.
- Run syntax, static, unit and integration tests available to the project.
- Test registration, sign-in, sign-out, session expiry, role boundaries and account ownership.
- Test all forms, buttons, links, search, filters, save/edit/archive actions and navigation.
- Test empty states, invalid input, network failure, duplicate submission and interrupted sessions.
- Test on narrow Android-sized screens, tablet and desktop; inspect actual screenshots, not only CSS assumptions.
- Check performance, image weight, accessibility basics, metadata and broken resources.
- Verify database persistence and existing data against the intended production environment before deployment.
- Record anything that could not be tested. An unverified feature must never be described as passed.

**Evidence required:** dated test report with pass/fail/not-tested status, build output and known limitations.

### Gate 5 — Business readiness and handover

- Confirm the owner has approved business content, imagery, prices, policies and contact channels.
- Configure and test production domain, HTTPS, database, backups, environment variables and monitoring.
- Configure analytics only with an appropriate privacy notice and data-minimising approach.
- Explain how to manage enquiries, customers, content, bookings, stock and staff access.
- Provide owner training, concise operating notes and a support/maintenance plan.
- Explain exactly which payment, messaging, booking, email and reporting integrations are live, pending credentials or not implemented.
- Agree launch acceptance with the business owner.

**Evidence required:** deployment checklist, owner sign-off, handover notes and support boundary.

## Non-negotiable truth rules

1. Never invent customer reviews, portfolio projects, sales, visitor counts, conversion rates, business history or credentials.
2. Never label a submitted enquiry as a confirmed booking.
3. Never label a quotation as collected revenue.
4. Never label a payment flow as live until an end-to-end real-provider test succeeds.
5. Never label a notification as delivered when it is only stored in the application.
6. Never claim production-ready status when the production build, database and key user journeys have not been verified.
7. Never deploy a destructive data change without a backup and rollback plan.

## Release decision

A release is **Ready** only when all critical requirements in Gates 1–5 have evidence. Otherwise it is **Needs work** or **Conditionally ready**, with explicit blockers and owner approval for any accepted non-critical limitation. A polished screenshot is not a release test.
