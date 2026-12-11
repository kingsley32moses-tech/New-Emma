# V34 — Customer workspace mobile refinement

## Changes
- Made the planning-studio side drawer independently scrollable on mobile and devices with short viewports, so lower navigation, support, settings and profile controls remain reachable.
- Increased support-card heading and paragraph contrast against its green background.
- Changed the My Events status filters from a tall multi-row wrap into a single horizontal, touch-scrollable filter rail on mobile.
- Styled the guest/account-linking notice as a compact, readable information panel.
- Reworked event cards into a clear mobile grid with title/details, status and a distinct planning-room action.
- Kept the desktop presentation and existing event filtering, search, navigation and event data logic unchanged.

## Data and workflow safety
No database schema, API, authentication, event status, customer record, or submission logic was changed.

## Validation
CSS structure and project preflight checks are run for this package. A production build must be verified in an environment with dependencies installed.
