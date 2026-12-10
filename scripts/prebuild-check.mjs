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

console.log(`Build preflight passed (Node ${process.versions.node}).`);
