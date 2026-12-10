# V23 build verification

- `node scripts/prebuild-check.mjs` — passed.
- `node --check server/index.js` — passed.
- `src/main.jsx` transpilation through the globally available TypeScript JSX parser — passed with zero diagnostics.
- Full `npm run build` — not executable in this environment: `npm install` fails before the build because DNS resolution for `registry.npmjs.org` returns `EAI_AGAIN`. This is an environment/network limitation, not a confirmed application build error. The GitHub Actions workflow and Render build command now run the production build with Node 22 and npm 10 after installing dependencies.
