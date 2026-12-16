# Maison Événement V44 — Independent Platform Identity & Responsive Design

## Product positioning
- Reframed the public Maison Événement identity as an event-business platform, rather than a single event-decoration provider.
- Updated brand descriptors, hero messaging, page navigation, introductory copy, process copy, contact messaging and footer language.
- Replaced the wedding/decoration-led occasion showcase with examples of the different event-business teams the workspace can support: planners, corporate event teams, rental businesses and production teams.
- Replaced provider-style service cards with platform capabilities: customer planning, bookings and schedules, catalogue and resources, team and communication.
- Changed the process section to explain the connected workflow from enquiry through coordination to delivery.
- Changed the homepage hero, lead audience card and planning callout image references to neutral event-venue imagery instead of the previous floral celebration image.

## Visual system
- Added `src/maison-experience-v44.css` as the final public-site design layer.
- Established a consistent warm ivory, charcoal, stone, champagne and restrained olive palette.
- Improved heading hierarchy, body copy sizing, contrast, image overlays, card surfaces, navigation and footer treatment.
- Reworked mobile spacing and responsive grids for the hero, audience cards, capability cards, workflow, FAQ and contact areas.
- Corrected the low-contrast process section visible in the supplied Android screenshot.
- Preserved the separate customer and private business workspace experiences and existing authenticated workflows.

## Validation
- Build preflight passed.
- PWDS source checks passed (39 checks).
- JSX syntax checks passed for `src/main.jsx` and `src/components/PlanningComponents.jsx`.
- Express server syntax check passed.
- Production Vite build and browser/device testing were not completed because dependency installation timed out in this environment. This release must receive a full Render build and real Android/desktop review before being treated as launch-ready.

## Important deployment note
The homepage uses a remote Unsplash hero image URL. Confirm that the image loads in the deployed environment and replace it with approved company-owned imagery before production branding is finalised.
