# V36 — Catalogue Groups, Event Board and Sidebar Repair

## Homepage imagery
- Restored the exact bright outdoor wedding reception photograph used in the homepage screenshot supplied by the customer, from the earlier approved V27 asset.
- Kept the established hero composition, text, overlay and colour treatment unchanged.

## Catalogue organisation
- Normalised category aliases so items such as chairs, tables, linens and furniture are grouped together; floral décor, lighting, stationery and catering are grouped consistently.
- Added dynamic category tabs with item counts.
- The All view now displays separate material-category sections instead of mixing every product into one grid.
- Added a useful empty search state and reset action.

## Event board mobile defect
- Fixed a CSS selector collision: the old `.empty-selection > div` rule unintentionally forced the text-copy container to icon dimensions, causing the narrow vertical text shown in the customer screenshot.
- Explicitly sized the icon and made the copy container full-width with readable text.
- Forced the mobile planning studio into a single-column layout so the event board cannot be squeezed into a narrow side column.
- Improved budget summary wrapping and button sizing.

## Sidebar
- Refined the mobile drawer width, spacing, active state, close control, support card and profile area.
- Improved the backdrop and scroll behaviour, including safe-area padding.

## Data safety
- No database schema changes. Existing catalogue items retain their stored category text; category normalisation is presentation-only. Existing event and customer records are untouched.
