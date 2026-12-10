# V22 — Catalogue and inventory operations

## Catalogue
- Added authenticated catalogue creation, editing, and archival endpoints. Archived entries are hidden from the public catalogue endpoint.
- Added an admin form to create approved products/services and archive obsolete items.
- Public event planning loads active business catalogue entries when configured, while retaining the existing illustrative fallback if the business catalogue is empty.

## Inventory
- Added date-range reservations linked to existing events. Availability checks account for overlapping active reservations and reject requests exceeding available stock.
- Added release and returned reservation states. Both close an active reservation and restore availability.
- Added stock adjustment endpoint with mandatory reason, audit movement history, and protection against reducing stock below the highest simultaneous active reservation quantity.
- Added admin UI for reservations, stock adjustments, returns/releases and recent movement history.

## Compatibility and verification
- New `inventoryReservations` and `inventoryMovements` collections default safely for existing stores; no SQL schema change is required.
- Existing accounts, event records, quotes, sessions, and database storage design are retained.
- `node --check server/index.js` passed. React JSX transpilation passed with zero diagnostics. Full Vite build and live database integration tests could not be completed because dependency installation timed out in this environment.

## Still not included
- Payment processing, automated email/SMS/WhatsApp delivery, password recovery/email verification, partial/damaged/lost-item returns, and reconciliation with offline bookings or manually maintained stock.
