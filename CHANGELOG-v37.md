# V37 — Luxury editorial refinement and customer inspiration workspace

## Design refinement
- Refined the visual hierarchy across the public site, customer workspace and business studio.
- Improved the planning-studio promotional panel contrast, proportions and mobile balance.
- Brightened occasion photography treatment and reduced the heavy lower-image overlay while retaining legible titles.
- Unified category navigation, search sizing and selected states for small screens.
- Improved sidebar active navigation, workspace surfaces, buttons, focus states and responsive spacing.
- Added responsive colour-palette and event-style controls to the existing event design workflow.

## Catalogue
- Expanded category mapping to distinguish floral arrangements, backdrops, table settings, furniture, decorations, lighting, stationery, food and drink, and other event services.
- Category classification now considers catalogue item names and descriptions as well as stored category labels.
- Admin catalogue records can now be edited through the existing protected PATCH endpoint; archive remains non-destructive.
- Catalogue search now matches names, descriptions and category text.
- Existing catalogue records are not deleted or rewritten by this change.

## Inspiration and mood board
- Added an inspiration collection clearly labelled as reference imagery, not completed Emma's Decor work.
- Added event-type, colour-palette and styling-style filters to the inspiration collection.
- Added event-type filters and save-to-mood-board actions.
- Added a customer mood board with remove and note actions.
- Guest mood-board entries remain in local storage and can be transferred to an account after sign-in.
- Added account-scoped GET/PUT API endpoints using the existing JSONB application state. No new table or destructive migration is required.

## Data and integration notes
- Existing authentication, event, catalogue, quotation, messaging and inventory routes remain in place.
- Event palette and style preferences are now retained with event submissions and saved drafts.
- Payment collection, WhatsApp Business API delivery, email/SMS delivery, PDF generation, public review verification, staff task coordination and normalized relational reporting remain external or unimplemented capabilities; this release does not claim those are live.

## Verification
- Source ZIP integrity, server JavaScript syntax, prebuild checks and static source assertions were run.
- A full Vite production build could not be completed in this environment because dependency installation did not finish. Do not treat this as a production-build pass.
