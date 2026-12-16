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
  'src/design-refinement-v37.css',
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
if (cssImports.length !== 4 || !appSource.includes("import './design-system-v35.css';") || !appSource.includes("import './design-refinement-v37.css';") || !appSource.includes("import './pwds-operations-v39.css';") || !appSource.includes("import './maison-brand-v40.css';")) {
  console.error('Build preflight failed: expected the consolidated V35 system, V37 refinement and V39 operations stylesheets.');
  process.exit(1);
}
if (!appSource.includes('maison-evenement-guest-drafts') || !appSource.includes('Price to be confirmed')) {
  console.error('Build preflight failed: guest draft preservation or honest pricing states are missing.');
  process.exit(1);
}
if (!appSource.includes("hero:'/images/celebration-hero.png'")) {
  console.error('Build preflight failed: the approved homepage hero image is not configured.');
  process.exit(1);
}
console.log(`Build preflight passed (Node ${process.versions.node}); V36 catalogue grouping, V37 refinement, V39 operations and V40 Maison brand stylesheet found.`);
