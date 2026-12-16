# V41 — Maison Événement experience redesign

## Design direction
- Reframed the public homepage around an editorial event-studio experience rather than a generic luxury landing page.
- Replaced the previous headline with a more distinctive message and a split hero composition using the existing approved local hero photograph.
- Added an intentional hero image frame, art-direction caption and supporting detail panel.
- Reworked the brand introduction to explain the emotional value of event design while keeping the showcase status honest.
- Refined the public section rhythm, occasion cards, service cards, inspiration grid, planning process, FAQ and contact close.
- Made the planning process more explicit: tell us the story, explore the direction, review the proposal.

## Design-system consolidation
- Removed the V37 refinement stylesheet from the active import chain.
- Introduced one V41 experience stylesheet after the stable V35 layout foundation and V39 operational stylesheet.
- Established a consistent plum, warm-paper, muted-rose, antique-brass and sage token set.
- Unified public-site typography, buttons, borders, image treatment, surfaces and spacing.
- Applied the same visual language to the customer workspace, management workspace, sidebar, forms, cards and empty states.
- Added responsive tablet/mobile layouts and reduced-motion support.

## Preserved
- Existing React app, route structure, authentication, API endpoints and server code.
- Existing customer planning, event, quotation, messaging, catalogue and reporting workflows.
- Existing storage namespace separation and the independent showcase deployment configuration.
- No database schema migration or deletion of former project data.

## Validation
- Prebuild source gate passed.
- PWDS source checks passed (27 checks).
- TypeScript transpile parser accepted the main JSX and shared planning component JSX.
- CSS brace balance passed.
- npm dependency installation timed out in this environment; therefore Vite production build, browser tests, live database tests and physical-device tests are not verified.
