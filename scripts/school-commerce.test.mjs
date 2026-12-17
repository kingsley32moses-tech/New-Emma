import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const db=fs.readFileSync(new URL('../server/src/db.js',import.meta.url),'utf8');
const api=fs.readFileSync(new URL('../server/src/index.js',import.meta.url),'utf8');
const ui=fs.readFileSync(new URL('../client/src/SchoolCommerce.jsx',import.meta.url),'utf8');
const main=fs.readFileSync(new URL('../client/src/main.jsx',import.meta.url),'utf8');
test('commerce schema is additive and reuses existing courses and live meetings',()=>{
 for(const table of ['school_commerce_settings','school_commerce_provider_connections','school_course_offerings','school_commerce_orders','school_course_enrolments','school_commerce_ledger','school_commerce_audit','live_session_commerce','live_session_admissions','live_session_payment_requests','platform_commerce_settings']) assert.match(db,new RegExp(`CREATE TABLE IF NOT EXISTS ${table}`));
 assert.match(db,/course_id BIGINT NOT NULL REFERENCES learning_courses\(id\)/);
 assert.match(db,/meeting_id BIGINT PRIMARY KEY REFERENCES live_meetings\(id\)/);
 assert.doesNotMatch(db,/DROP TABLE/i);
});
test('school commerce APIs enforce school and role boundaries',()=>{
 assert.match(api,/app\.get\("\/api\/commerce\/overview",allow\("admin","teacher"\)/);
 assert.match(api,/app\.patch\("\/api\/commerce\/settings",allow\("admin"\)/);
 assert.match(api,/app\.put\("\/api\/commerce\/providers\/bank-transfer",allow\("admin"\)/);
 assert.match(api,/WHERE o\.school_id=\$1 AND \(\$2 OR o\.created_by=\$3\)/);
 assert.match(api,/WHERE id=\$1 AND school_id=\$2 FOR UPDATE/);
});
test('course purchase amount and currency come from the school listing, not browser input',()=>{
 const route=api.slice(api.indexOf('app.post("/api/commerce/orders"'),api.indexOf('app.get("/api/commerce/orders/:id/payment-instructions"'));
 assert.match(route,/SELECT o\.\*,s\.name school_name,st\.store_enabled/);
 assert.match(route,/o\.price,o\.currency/);
 assert.doesNotMatch(route,/req\.body\?\.amount|req\.body\?\.currency/);
 assert.match(route,/idempotency_key/);
});
test('paid courses grant access only after school administrator verifies transfer',()=>{
 assert.match(api,/status=Number\(o\.price\)===0\?'paid':'awaiting_transfer'/);
 assert.match(api,/app\.post\("\/api\/commerce\/orders\/:id\/verify-transfer",allow\("admin"\)/);
 assert.match(api,/INSERT INTO school_course_enrolments/);
 assert.match(api,/UPDATE school_commerce_ledger SET status='posted'/);
 assert.match(api,/payment_reference=\$1 RETURNING \*/);
 assert.match(api,/app\.get\("\/api\/commerce\/offerings\/:id\/content"/);
 assert.match(api,/Purchase and verify enrolment before accessing this course/);
});
test('paid live classrooms require an issued admission before Jitsi credentials are returned',()=>{
 assert.match(api,/app\.post\("\/api\/commerce\/live\/:meetingId\/admissions"/);
 assert.match(api,/app\.post\("\/api\/commerce\/live\/:meetingId\/admissions\/:learnerId\/verify",allow\("admin"\)/);
 assert.match(api,/Paid admission is required before entering this live classroom/);
 assert.match(api,/a\.learner_user_id=\$3 AND a\.status IN \('admitted','attended'\)/);
 assert.match(api,/AND payment_reference=\$1 RETURNING \*/);
});
test('platform commission is configurable by platform administrator and bounded',()=>{
 assert.match(api,/app\.patch\("\/api\/platform\/commerce\/settings",platformAuth/);
 assert.match(api,/rate<0\|\|rate>30/);
 assert.match(api,/platform_commission/);
});
test('school commerce interface is connected to role navigation and mobile styles',()=>{
 assert.match(main,/import SchoolCommerce from "\.\/SchoolCommerce\.jsx"/);
 assert.match(main,/page==="School Commerce"/);
 assert.match(main,/page==="Course Marketplace"/);
 assert.match(main,/School commerce activity/);
 assert.match(main,/saveCommerceCommission/);
 assert.match(ui,/Enable storefront/);
 assert.match(ui,/Submit payment reference/);
 assert.match(ui,/Open course/);
 assert.match(ui,/openPurchasedCourse/);
 assert.match(fs.readFileSync(new URL('../client/src/school-commerce.css',import.meta.url),'utf8'),/@media\(max-width:760px\)/);
});
test('provider limitations are disclosed instead of showing false connected status',()=>{
 assert.match(api,/schoolHostedPayPal:false,schoolHostedMobileMoney:false,manualBankTransfer:true/);
 assert.match(ui,/not yet active/);
 assert.match(api,/Acedia does not verify deposits automatically/);
});
