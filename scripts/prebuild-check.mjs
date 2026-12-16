import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = [
  'index.html',
  'vite.config.js',
  'src/main.jsx',
  'src/style.css',
  'src/design-system.css',
  'src/design-system-v35.css',
  'src/components/PlanningComponents.jsx',
  'public/images/celebration-fallback.svg',
  'public/images/celebration-hero.png',
  'src/catalogue-board-v36.css',
  'src/maison-experience-v41.css',
  'src/maison-experience-v42.css',
  'src/maison-experience-v43.css',
  'src/maison-experience-v44.css',
  'src/maison-identity-v45.css',
  'src/maison-finish-v46.css',
  'src/maison-finish-v47.css',
  'src/maison-finish-v48.css',
  'src/maison-finish-v49.css',
  'src/maison-finish-v51.css',
  'src/maison-planning-v52.css',
  'src/maison-event-search-v53.css',
  'src/maison-support-v54.css',
  'src/maison-support-v55.css',
  'CHANGELOG-v35.md',
  'src/color-refresh-v18.css',
  'src/typography-v19.css',
  'src/surfaces-buttons-v20.css',
  'server/index.js'
];
const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error('Build preflight failed. Required project files are missing:');
  for (const file of missing) console.error(` - ${file}`);
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
for (const name of ['vite', '@vitejs/plugin-react', 'react', 'react-dom', 'lucide-react']) {
  if (!pkg.dependencies?.[name] && !pkg.devDependencies?.[name]) {
    console.error(`Build preflight failed: required dependency "${name}" is not declared.`);
    process.exit(1);
  }
}

const appSource = fs.readFileSync(path.join(root, 'src/main.jsx'), 'utf8');
const cssImports = appSource.match(/import\s+['"][^'"]+\.css['"]/g) || [];
if (cssImports.length !== 16 || !appSource.includes("import './design-system-v35.css';") || !appSource.includes("import './pwds-operations-v39.css';") || !appSource.includes("import './maison-experience-v41.css';") || !appSource.includes("import './maison-experience-v42.css';") || !appSource.includes("import './maison-experience-v43.css';") || !appSource.includes("import './maison-experience-v44.css';") || !appSource.includes("import './maison-identity-v45.css';") || !appSource.includes("import './maison-finish-v46.css';") || !appSource.includes("import './maison-finish-v47.css';") || !appSource.includes("import './maison-finish-v48.css';") || !appSource.includes("import './maison-finish-v49.css';") || !appSource.includes("import './maison-finish-v51.css';") || !appSource.includes("import './maison-planning-v52.css';") || !appSource.includes("import './maison-event-search-v53.css';") || !appSource.includes("import './maison-support-v54.css';") || !appSource.includes("import './maison-support-v55.css';")) {
  console.error('Build preflight failed: expected the stable layout foundation, V39 operations, V41 foundation, V42 experience system and V43 connected-workspace layer.');
  process.exit(1);
}
if (!appSource.includes('maison-evenement-guest-drafts') || !appSource.includes('Price to be confirmed')) {
  console.error('Build preflight failed: guest draft preservation or honest pricing states are missing.');
  process.exit(1);
}
if (!appSource.includes('hero:') || !appSource.includes('hero-v42')) {
  console.error('Build preflight failed: the approved homepage hero image or V42 editorial hero is not configured.');
  process.exit(1);
}
console.log(`Build preflight passed (Node ${process.versions.node}); stable layout foundation, V39 operations, V41/V42 foundations and V43 customer/business foundation and V44 company-first identity, V45 visual-direction and V46/V47/V48/V49/V51/V52 customer workspace, editorial finish, V53 event-search, V54 support baseline and V55 sidebar support correction layers found.`);
