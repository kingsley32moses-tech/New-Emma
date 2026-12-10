# V24 — Luxury Editorial Redesign

## Design direction
- Repositioned the public homepage around professional event décor and styling, with a clearer quote-first customer journey.
- Replaced the generic rounded hero action with a restrained rectangular request-a-quote button.
- Simplified desktop navigation and made the mobile primary action a quote request.
- Removed the decorative hero stamp and reduced playful/ornamental presentation.
- Reframed the current third-party photography as style inspiration, explicitly not as Emma’s Decor MW completed projects. This avoids implying that stock/reference images are genuine client work.
- Added a dedicated editorial visual layer with consistent typography, geometry, whitespace, responsive behaviour and reduced-motion support.
- Restyled authentication, customer planning and business/admin workspaces to share the same brand system while preserving their different functional roles.
- Updated page title and search/social descriptions.

## Functionality and data safety
- Existing React event flows, authentication, API requests, catalogue, inventory, quotations, team permissions and database integration were not rewritten.
- This release changes presentation and public-facing copy only; it does not modify database schemas or customer records.
- Real Emma’s Decor project photographs are still required from the business before the inspiration gallery can become a genuine portfolio.
