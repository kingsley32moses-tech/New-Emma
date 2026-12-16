# Maison Événement V44.1 — Customer Workflow Reliability

## Product direction
This release continues Maison Événement as a customer-facing event website connected to a private event-business workspace. It does not convert the product into a web-design portfolio or agency funnel.

## Implemented
- Added an authenticated customer cancellation-request workflow for submitted, reviewed, quoted and confirmed event requests.
- Cancellation requests preserve the event record and history; they do not silently delete or immediately cancel an event.
- The business receives an in-app notification and must explicitly confirm the cancellation.
- Added a distinct `Cancellation requested` customer status and `Cancelled` final status.
- Added customer-side request action and status filters, plus a business-side status option.
- Added responsive styling for the cancellation action.

## Deliberately not claimed
- No guest-enquiry intake, customer event editing, normalized relational migration, payment processing, WhatsApp delivery, or complete production workflow has been implemented in this tranche.
- Inventory reservation concurrency across multiple application instances remains a known architectural risk because the current production store is a single JSONB document.
- This release has not passed a production Vite build, browser testing, live PostgreSQL testing, or end-to-end role testing.
