# V22 verification record

- `node --check server/index.js` — passed.
- React JSX transpilation using the globally installed TypeScript compiler — passed with zero diagnostics.
- CSS brace-balance checks across all five application stylesheets — passed.
- ZIP integrity — checked after packaging.
- Full Vite production build — not run. The project has no committed package lockfile, and `npm install --ignore-scripts --no-audit --no-fund` timed out in this environment.
- Live PostgreSQL/Supabase API integration — not run because application dependencies could not be installed and no deployment credentials/database were supplied.

Before deployment, run `npm install` and `npm run build` in the project root, then verify catalogue publication, date-overlap reservation rejection, stock adjustments, returns/releases and existing customer sign-in against the deployed database.
