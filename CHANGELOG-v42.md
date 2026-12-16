# V42 — Editorial homepage and workspace navigation redesign

## Public homepage
- Replaced the previous split-screen hero with an immersive, full-bleed editorial composition using the existing approved local hero asset.
- Simplified the primary navigation and clarified the main conversion action to start planning.
- Introduced a concise headline and supporting copy focused on the customer's event rather than generic luxury slogans.
- Preserved the existing occasions, services, portfolio, approach, FAQ and enquiry sections and their anchors.
- Added responsive hero composition for mobile and reduced-motion support.

## Customer workspace
- Rebuilt the sidebar information architecture into Planning, Inspiration and Communication groups.
- Retained the existing navigation route names and callbacks so current screens and workflows remain connected.
- Simplified the active state, icon treatment, spacing, brand block, help area and account footer.
- Preserved the existing permission-gated Business Studio entry and Settings route.
- Added a scrollable navigation area and a mobile-specific drawer treatment.

## Engineering and data safety
- Added a dedicated V42 stylesheet rather than rewriting business logic or API routes.
- Kept the existing React/Vite and Express/PostgreSQL architecture.
- Did not alter the database schema, API contracts, authentication or customer records.
- Updated prebuild and PWDS checks to recognise the V42 experience.

## Validation boundary
- Source preflight and PWDS checks should be run with `npm run build` and `npm run pwds:check`.
- Dependency installation timed out in this environment; production compilation, browser interaction, live database and physical-device tests are not claimed as complete.
- Deploy only to the independent showcase service with its own empty database, as described in README.md.
