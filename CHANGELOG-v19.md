# V19 — Typography refinement

- Added a deliberate two-family typography system: Playfair Display for expressive editorial headings and DM Sans for navigation, controls, body copy and data.
- Added Google Fonts preconnect and stylesheet declarations so the selected fonts actually load instead of silently falling back to device defaults.
- Improved heading hierarchy, line-height, readable body sizes, navigation legibility, button weight and mobile text sizing.
- Added the typography stylesheet after the existing design and colour layers so it consistently overrides earlier typography declarations.
- Preserved application logic, routes, authentication, server and database files.

Validation: stylesheet/import and package JSON checks performed. A full production build has not been run in this environment.
