# V23 — Production build hardening

- Added a pre-build check for required entry points, stylesheets, server entry and core frontend dependencies.
- Pinned the Node runtime to the supported Node 22 line and npm 10 line in package metadata; added strict engine enforcement.
- Pinned previously range-based direct runtime dependencies to the versions already declared in the V22 project.
- Updated the Render build command to explicitly include all dependencies and disable nonessential audit/funding network calls.
- Added a GitHub Actions production-build workflow using Node 22.16.0.

## Verification status
- Build preflight: passed.
- Backend JavaScript syntax: passed.
- Frontend JSX transpilation: passed with zero TypeScript parser diagnostics.
- Full Vite production build: blocked in this environment because npm registry DNS lookup fails (`EAI_AGAIN registry.npmjs.org`); dependencies cannot be downloaded here. The actual production build must be run by CI or the deployment host after dependency installation.
