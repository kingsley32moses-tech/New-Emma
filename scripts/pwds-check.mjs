import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = [
  'PWDS-STANDARD.md',
  'PWDS-AUDIT-V37.md',
  'CHANGELOG-v38.md',
  'CHANGELOG-v39.md',
  'PWDS-OPERATIONS-V39.md',
  'src/pwds-operations-v39.css',
  'TESTING-V39.md',
  'PWDS-AUDIT-V39.md',
  'TESTING-V38.md',
  'src/main.jsx',
  'src/design-refinement-v37.css',
  'server/index.js'
];
const missing = required.filter(file => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error('PWDS check failed; required files are missing:', missing.join(', '));
  process.exit(1);
}
const app = fs.readFileSync(path.join(root, 'src/main.jsx'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/design-refinement-v37.css'), 'utf8');
const server = fs.readFileSync(path.join(root, 'server/index.js'), 'utf8');
const standard = fs.readFileSync(path.join(root, 'PWDS-STANDARD.md'), 'utf8');
const operations = fs.readFileSync(path.join(root, 'PWDS-OPERATIONS-V39.md'), 'utf8');
const checks = [
  ['Reports workspace uses saved event records', app.includes("events.filter(e=>e.status!=='Draft').length")],
  ['Reports workspace uses saved quotation records', app.includes("quotes.filter(q=>['Sent','Accepted','Declined'].includes(q.status)).length")],
  ['Proposal values are explicitly distinguished from revenue', app.includes('This is quoted value, not collected revenue.')],
  ['Quote reports are permission-gated', app.includes('const canViewQuoteReports=auth?.user?.role===\'admin\'||auth?.user?.permissions?.some(p=>[\'*\',\'quotes.read\',\'quotes.manage\'].includes(p))')],
  ['Analytics start date and unmeasured financial data are disclosed', app.includes('Historical visits are unavailable; abandoned enquiries, actual payments, expenses and profit are not currently measured.')],
  ['Responsive reporting styles exist', css.includes('.reports-grid') && css.includes('@media(max-width:720px)')],
  ['Existing authenticated reporting endpoint remains', server.includes("app.get('/api/admin/summary',auth,permit('reports.read')")],
  ['PWDS defines all five delivery gates', ['Business discovery','Experience and design','Development and integration','Quality assurance','Business readiness and handover'].every(x => standard.includes(x))],
  ['PWDS forbids invented business performance claims', standard.includes('Never invent customer reviews, portfolio projects, sales, visitor counts, conversion rates')],
  ['Anonymous session analytics endpoint exists', server.includes("app.post('/api/analytics/track'") && server.includes("app.get('/api/admin/analytics'")],
  ['Analytics stores no direct contact fields', !server.includes('req.body.email') && !server.includes('req.body.phone')],
  ['Password reset tokens are hashed and time-limited', server.includes("crypto.createHash('sha256').update(token).digest('hex')") && server.includes('30*60*1000')],
  ['Password recovery revokes existing sessions', server.includes('await revokeUserSessions(user.id)')],
  ['Owner password remains deployment-managed', server.includes("if(user&&user.role!=='admin')") && operations.includes('business-owner account remains controlled by the')],
  ['Multi-line quote validation and totals exist', server.includes('req.body.lines') && server.includes('const total=lines.reduce')],
  ['Expired quotes cannot be accepted or newly sent', server.includes('This proposal has expired.') && server.includes('Update its validity date by preparing a new proposal.')],
  ['Payment providers are clearly not live by default', server.includes('live:false') && server.includes('No provider checkout')],
  ['Deployment instructions document required secrets', operations.includes('RESEND_API_KEY') && operations.includes('PAYCHANGU_SECRET_KEY') && operations.includes('PAYPAL_CLIENT_SECRET')],
  ['Maison Événement identity is present in customer-facing app', app.includes('aria-label="Maison Événement"') && app.includes('EVENT BUSINESS PLATFORM')],
  ['Former brand is absent from customer-facing app and shared chat component', !/emma.?s decor/i.test(app) && !/emma.?s decor/i.test(fs.readFileSync(path.join(root, 'src/components/PlanningComponents.jsx'), 'utf8'))],
  ['Independent showcase uses a separate browser-storage namespace', app.includes('maison-evenement-guest-drafts') && app.includes('maison-evenement-auth')],
  ['V41 foundation and V42 experience system are imported after stable layout and operations styles', app.includes("import './maison-experience-v41.css';") && app.includes("import './maison-experience-v42.css';") && app.includes("import './maison-experience-v43.css';") && app.indexOf("import './maison-experience-v42.css';") > app.indexOf("import './pwds-operations-v39.css';") && app.indexOf("import './maison-experience-v43.css';") > app.indexOf("import './maison-experience-v42.css';")],
  ['V41 removes the accumulated V37 refinement override from the active import chain', !app.includes("import './design-refinement-v37.css';")],
  ['V42 immersive event homepage is retained with the V43 connected-event message', app.includes('hero-v42') && app.includes('One platform.') && app.includes('Explore the experience')],
  ['V43 presents customer planning and event-business management as two connected experiences', app.includes('ONE PLATFORM · TWO CONNECTED EXPERIENCES') && app.includes('Customer experience') && app.includes('Event business workspace')],
  ['V43 business preview describes existing requests, calendar, catalogue, inventory, quotations, team and reports', ['Review customer requests','CalendarDays','Catalogue','Inventory','itemised proposals','team members','business activity'].every(x => app.includes(x))],
  ['V43 owner sign-in reuses existing role-aware authentication', app.includes("openAccount('login')") && app.includes('Business owner / team sign in') && app.includes('canOpenAdminTab')],
  ['V43 avoids claiming payment processing is active', app.includes('Payment processing is not represented as active') && app.includes('Online payment collection is not active')],
  ['V43 connected-workspace section has responsive and reduced-motion styles', fs.readFileSync(path.join(root, 'src/maison-experience-v43.css'), 'utf8').includes('@media(max-width:700px)') && fs.readFileSync(path.join(root, 'src/maison-experience-v43.css'), 'utf8').includes('prefers-reduced-motion:reduce')],
  ['V42 customer navigation is grouped by planning, inspiration and communication', app.includes('v42-nav-group') && app.includes('PLANNING') && app.includes('INSPIRATION') && app.includes('COMMUNICATION')],
  ['V42 customer and operations navigation are separate and preserve role-gated permissions', app.includes("nav.filter(([name])=>['Overview','Create event','My events','Quotes','Calendar']") && app.includes('adminNavGroups') && app.includes('canOpenAdminTab') && app.includes("setAdminTab(name)") && app.includes("go('Admin')")],
  ['V42 responsive layouts and reduced-motion support are present', fs.readFileSync(path.join(root, 'src/maison-experience-v42.css'), 'utf8').includes('@media(max-width:760px)') && fs.readFileSync(path.join(root, 'src/maison-experience-v42.css'), 'utf8').includes('prefers-reduced-motion:reduce')],
  ['New Render service is named for the independent showcase', fs.readFileSync(path.join(root, 'render.yaml'), 'utf8').includes('name: maison-evenement-showcase')],
  ['Deployment guide requires a fresh database and prohibits former customer data reuse', fs.readFileSync(path.join(root, 'README.md'), 'utf8').includes('new, empty Supabase PostgreSQL database') && fs.readFileSync(path.join(root, 'README.md'), 'utf8').includes('Do not copy real customer data')],
  ['V44 public identity positions Maison as an event-business platform, not a decorator', app.includes('EVENT BUSINESS PLATFORM') && app.includes('One platform.') && app.includes('event businesses')],
  ['V44 replaces decorator service cards with platform capabilities', app.includes('Customer planning') && app.includes('Bookings & schedules') && app.includes('Catalogue & resources') && app.includes('Team & communication')],
  ['V44 responsive design layer is active', app.includes("import './maison-experience-v44.css';") && fs.readFileSync(path.join(root, 'src/maison-experience-v44.css'), 'utf8').includes('@media(max-width:700px)')],
  ['V44 process section explains platform workflow with accessible light surfaces', app.includes('Capture the request') && app.includes('Coordinate the work') && fs.readFileSync(path.join(root, 'src/maison-experience-v44.css'), 'utf8').includes('.process-section.v44-process{')],
  ['V44 homepage hero uses neutral event imagery rather than the original floral hero', app.includes('photo-1505373877841-8d25f7d46678') && app.includes('professionally arranged event venue')]
];
const failed = checks.filter(([, ok]) => !ok);
for (const [label, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`);
if (failed.length) process.exit(1);
console.log(`PWDS source checks passed (${checks.length} checks). This is not a production build or live integration test.`);
