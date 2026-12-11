# V33 — Planning Studio refinement

## Customer-facing improvements
- Reworked the styling shortlist empty state into a compact, informative event-board panel.
- Removed the misleading `MK 0` presentation when no catalogue items are selected; the panel now explains that the estimate appears as items are added.
- Separated the desired budget from the indicative selection estimate.
- Added MWK prefix and thousands separators to the desired-budget input while retaining a numeric value in the existing draft state and submission flow.
- Only show the over-budget warning when a budget has actually been entered and styling items have been selected.
- Added a concise next-step preview before continuing to event details.
- Simplified the mobile planning-studio breadcrumb and shortened the account action label to reduce header crowding.
- Refined responsive spacing and panel hierarchy for the planning studio.

## Data and workflow safety
- No database schema, API routes, authentication, event submission, catalogue, inventory, or customer-record logic was changed.
- The desired budget remains stored as a numeric string in the existing `draft.budget` field.
- The indicative selection total still derives from the selected catalogue items.
