# V35 — Complete Experience Rebuild

## Brand and customer trust
- Replaced the locally generated hero image with a genuine Unsplash editorial event photograph while preserving the existing dark overlay treatment.
- Kept portfolio copy explicit that reference imagery is inspiration, not completed Emma's Decor projects.
- Removed unverified example catalogue prices from the starter catalogue and display `Price on request` instead.
- Clarified sample catalogue descriptions as illustrative options whose availability and pricing require confirmation.

## Customer journey and data integrity
- Separated guest planning drafts into `emma-guest-drafts` so account event refreshes cannot overwrite them.
- Preserved guest drafts at sign-out instead of deleting them.
- Migrates saved guest drafts into the signed-in account before account event data replaces local data.
- Added server-side idempotency for migrated drafts using a per-customer source draft ID, preventing duplicates if a sync is retried.
- Removed hardcoded welcome notifications; notifications now come from the API.
- Refreshes event messages every 15 seconds while a conversation is open.
- Calendar distinguishes confirmed bookings from other requested dates and labels them accurately.

## Code quality and accessibility
- Extracted shared planning UI components into `src/components/PlanningComponents.jsx`.
- Added a consolidated V35 experience stylesheet for responsive behaviour, keyboard focus, reduced motion and readable mobile layouts.
- Removed the unused temporary `src/main.jsx.tmp`.
- Added a local neutral image fallback.
- Added baseline `X-Frame-Options` and `Permissions-Policy` response headers.

## Data and deployment safety
- No database schema changes.
- No customer records or existing event records intentionally deleted or rewritten.
- Existing API endpoints and deployment configuration retained.
- Full production build and live deployment still require verification in the deployment environment.
- Added optional HTTPS product image URLs to catalogue records; existing catalogue items use category-appropriate image references until the business supplies actual product photography.
- Catalogue prices may be left blank and are then displayed as `Price on request` rather than `MK 0`.
- Added workspace hash URLs so a customer can refresh or reopen the current workspace section without being sent back to the public homepage.
- Rewrote repetitive marketing copy in plain, customer-facing language without inventing business history, testimonials, locations or completed projects.
- When an expired or invalid account session is detected, account event data is no longer left visible in the guest workspace; only explicitly saved guest drafts are retained locally.
