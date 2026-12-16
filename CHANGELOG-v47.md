# Maison Événement V47 — Customer Workspace Legibility & Finish

## Why this release exists
Android screenshots showed a serious contrast failure in the customer Planning Studio: dark heading/body text was being rendered on a dark welcome banner, while supporting copy in the styling estimate panel was too muted. The result looked unfinished and was difficult to read at normal viewing distance.

## Changes
- Added `src/maison-finish-v47.css` as the final customer-workspace presentation layer.
- Explicitly sets high-contrast ivory and champagne text on the dark welcome banner, including the heading, italic emphasis, body copy and action button.
- Reworks the banner's forest/plum colour treatment and mobile image opacity so photography supports rather than competes with text.
- Improves estimate-panel title, value, explanatory copy, budget label, currency field and helper text contrast.
- Refines selection panel, empty states, next-step heading, panel surfaces, typography and mobile spacing.
- Keeps all existing React workflows, event data, authentication, API routes and business operations unchanged.
- Updates the source preflight to require and recognise the V47 layer.

## Scope note
This is a CSS presentation refinement based on supplied Android screenshots. It does not claim to resolve every possible device/browser rendering difference. Real-device verification is still required after deployment.
