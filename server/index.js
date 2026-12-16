import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_DIR = process.env.DATA_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');
const DATABASE_URL_RAW = process.env.DATABASE_URL || '';
// Render dashboard values are sometimes pasted with surrounding quotes or
// invisible directional/BOM characters. Normalize only these harmless wrappers.
function normalizeDatabaseUrl(value) {
  return String(value || '')
    .replace(/[\u200B-\u200F\uFEFF]/g, '')
    .trim()
    .replace(/^([\"'])(.*)\1$/s, '$2')
    .trim();
}
const DATABASE_URL = normalizeDatabaseUrl(DATABASE_URL_RAW);
function inspectDatabaseUrl(value, rawValue = value) {
  const diagnostics = {
    configured: Boolean(rawValue),
    rawLength: String(rawValue || '').length,
    normalizedLength: String(value || '').length,
    hasWhitespace: /\s/.test(String(rawValue || '')),
    hasWrappingQuotes: /^\s*[\"']/.test(String(rawValue || '')),
    hasInvisibleUnicode: /[\u200B-\u200F\uFEFF]/.test(String(rawValue || '')),
    startsWithPostgresScheme: /^postgres(?:ql)?:\/\//i.test(String(value || ''))
  };
  if (!value) return diagnostics;
  try {
    const parsed = new URL(value);
    return { ...diagnostics, protocol: parsed.protocol, hostname: parsed.hostname, port: parsed.port || '(default)', database: parsed.pathname.replace(/^\//, '') || '(missing)' };
  } catch (error) {
    return { ...diagnostics, invalid: true, parseError: String(error?.message || 'URL parse failed').slice(0, 120) };
  }
}
const databaseTarget = inspectDatabaseUrl(DATABASE_URL, DATABASE_URL_RAW);
const pgPool = DATABASE_URL ? new pg.Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.PGSSL === 'disable' ? false : (process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined),
  max: Number(process.env.PG_POOL_SIZE || 5), idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000
}) : null;
if (pgPool) pgPool.on('error', error => console.error('PostgreSQL idle client error:', error.message));
const configuredSessionTtl = Number(process.env.SESSION_TTL_DAYS || 30);
const SESSION_TTL_DAYS = Number.isFinite(configuredSessionTtl) ? Math.min(90, Math.max(1, configuredSessionTtl)) : 30;
const TOKEN_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
// Local development fallback only. Production sessions are persisted in PostgreSQL.
const sessions = new Map();
const rateBuckets = new Map();
app.disable('x-powered-by');
// Render terminates TLS at its proxy; trust its forwarded client address for rate limiting.
if (process.env.RENDER) app.set('trust proxy', 1);
const configuredOrigins=(process.env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean);
const appOrigin=(()=>{try{return process.env.APP_URL?new URL(process.env.APP_URL).origin:'';}catch{return '';}})();
const allowedOrigins=new Set([...configuredOrigins,appOrigin,process.env.RENDER_EXTERNAL_URL].filter(Boolean));
app.use(cors({origin:(origin,cb)=>{const localDevelopment=!allowedOrigins.size&&/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin||'');if(!origin||allowedOrigins.has(origin)||localDevelopment)return cb(null,true);return cb(new Error('Origin not allowed'));}}));
app.use(express.json({ limit: '1mb' }));
app.use((req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','SAMEORIGIN');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');next();});

const emptyStore = () => ({ users: [], events: [], catalogue: [], inventory: [], inventoryReservations: [], inventoryMovements: [], quotes: [], messages: [], notifications: [], moodBoards: [], analytics: [], passwordResets: [], payments: [], audit: [] });
let store = emptyStore();
let writeQueue = Promise.resolve();
const id = () => crypto.randomUUID();
const clean = value => typeof value === 'string' ? value.trim() : '';
function normaliseImageUrl(value){const raw=clean(value);if(!raw)return '';try{const url=new URL(raw);return url.protocol==='https:'?url.toString():null;}catch{return null;}}
const now = () => new Date().toISOString();
const publicUser = u => ({ id:u.id, name:u.name, email:u.email, role:u.role, permissions:u.permissions || [] });
async function persist(){
  const snapshot = JSON.stringify(store);
  writeQueue = writeQueue.then(async()=>{
    if (pgPool) {
      await pgPool.query(`INSERT INTO emma_app_state (state_key,payload,updated_at) VALUES ('primary',$1::jsonb,NOW()) ON CONFLICT (state_key) DO UPDATE SET payload=EXCLUDED.payload,updated_at=NOW()`, [snapshot]);
      return;
    }
    await fs.mkdir(DATA_DIR,{recursive:true});
    const temp = `${DB_FILE}.${process.pid}.tmp`;
    await fs.writeFile(temp,JSON.stringify(store,null,2),{mode:0o600});
    await fs.rename(temp,DB_FILE);
  });
  return writeQueue;
}
async function initialise(){
  if (process.env.NODE_ENV === 'production' && !pgPool) throw new Error('DATABASE_URL is required in production; refusing to start with local JSON storage.');
  if (pgPool) {
    // Log only non-secret connection metadata so deployment configuration can be diagnosed safely.
    console.log('Database connection target:', JSON.stringify(databaseTarget));
    if (databaseTarget.invalid || !databaseTarget.hostname || !['postgres:', 'postgresql:'].includes(databaseTarget.protocol)) {
      throw new Error('DATABASE_URL could not be parsed as a PostgreSQL URL. Check the safe Database connection target diagnostics above; the password is never logged. Copy the URI from Supabase Connect → Session pooler and paste it without a DATABASE_URL= prefix.');
    }
    await pgPool.query(`CREATE TABLE IF NOT EXISTS emma_app_state (state_key text PRIMARY KEY,payload jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT NOW())`);
    await pgPool.query('ALTER TABLE emma_app_state ENABLE ROW LEVEL SECURITY');
    // Session tokens are stored as SHA-256 hashes, never as reusable bearer tokens.
    await pgPool.query(`CREATE TABLE IF NOT EXISTS emma_sessions (token_hash char(64) PRIMARY KEY,user_id text NOT NULL,expires_at timestamptz NOT NULL,created_at timestamptz NOT NULL DEFAULT NOW())`);
    await pgPool.query('CREATE INDEX IF NOT EXISTS emma_sessions_user_id_idx ON emma_sessions(user_id)');
    await pgPool.query('CREATE INDEX IF NOT EXISTS emma_sessions_expires_at_idx ON emma_sessions(expires_at)');
    await pgPool.query('ALTER TABLE emma_sessions ENABLE ROW LEVEL SECURITY');
    await pgPool.query('DELETE FROM emma_sessions WHERE expires_at <= NOW()');
    const result = await pgPool.query("SELECT payload FROM emma_app_state WHERE state_key='primary'");
    if (result.rows[0]) store = { ...emptyStore(), ...result.rows[0].payload };
    else await persist();
  } else {
    await fs.mkdir(DATA_DIR,{recursive:true});
    try { store = { ...emptyStore(), ...JSON.parse(await fs.readFile(DB_FILE,'utf8')) }; }
    catch (e) { if(e.code !== 'ENOENT') throw e; await persist(); }
  }
  const adminEmail = clean(process.env.ADMIN_EMAIL).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const configuredAdminName = clean(process.env.ADMIN_NAME).slice(0, 100);
  const adminName = configuredAdminName || 'Business Owner';
  if(process.env.NODE_ENV === 'production' && !adminEmail) throw new Error('ADMIN_EMAIL is required in production; configure the business owner account before launch.');
  if(process.env.NODE_ENV === 'production' && !adminPassword) throw new Error('ADMIN_PASSWORD is required in production; configure a unique owner password before launch.');
  if(process.env.NODE_ENV === 'production' && adminPassword.length < 16) throw new Error('ADMIN_PASSWORD must be at least 16 characters in production.');
  if(adminEmail && !/^\S+@\S+\.\S+$/.test(adminEmail)) throw new Error('ADMIN_EMAIL must be a valid email address.');
  if(process.env.NODE_ENV === 'production') {
    let publicUrl;
    try { publicUrl = new URL(process.env.APP_URL || ''); } catch { throw new Error('APP_URL must be set to the canonical public HTTPS website URL in production.'); }
    if (publicUrl.protocol !== 'https:') throw new Error('APP_URL must use HTTPS in production.');
  }
  if(adminEmail && adminPassword){
    const ownerMatches = store.users.filter(user => String(user.email || '').toLowerCase() === adminEmail);
    if(ownerMatches.length > 1) throw new Error('Multiple accounts use ADMIN_EMAIL. Resolve the duplicate email records before starting the service; no account was promoted.');
    const existingOwner = ownerMatches[0];
    if(existingOwner){
      const wasOwner = existingOwner.role === 'admin' && (existingOwner.permissions || []).includes('*');
      const passwordChanged = !verifyPassword(adminPassword, existingOwner.passwordHash);
      const profileChanged = (configuredAdminName && existingOwner.name !== configuredAdminName) || !existingOwner.active;
      if(!wasOwner || passwordChanged || profileChanged){
        if(configuredAdminName) existingOwner.name = configuredAdminName;
        existingOwner.passwordHash = passwordChanged ? hashPassword(adminPassword) : existingOwner.passwordHash;
        existingOwner.role = 'admin';
        existingOwner.permissions = ['*'];
        existingOwner.active = true;
        existingOwner.updatedAt = now();
        audit(existingOwner, 'account.owner_access_reconciled', 'user', existingOwner.id);
        await revokeUserSessions(existingOwner.id);
        await persist();
        console.log('Configured business-owner account reconciled; previous sessions revoked.');
      }
    } else {
      const owner = {id:id(),name:adminName,email:adminEmail,passwordHash:hashPassword(adminPassword),role:'admin',permissions:['*'],createdAt:now(),active:true};
      store.users.push(owner);
      audit(owner, 'account.owner_created', 'user', owner.id);
      await persist();
      console.log('Configured business-owner account created.');
    }
  }
}
function hashPassword(password, salt=crypto.randomBytes(16).toString('hex')){
  const hash=crypto.scryptSync(password,salt,64).toString('hex'); return `${salt}:${hash}`;
}
function verifyPassword(password, encoded){
  const [salt,hex]=String(encoded||'').split(':'); if(!salt||!hex)return false;
  const actual=crypto.scryptSync(password,salt,64); const expected=Buffer.from(hex,'hex');
  return actual.length===expected.length && crypto.timingSafeEqual(actual,expected);
}
function rateLimit(req,res,next){
  const key=`${req.ip}:${req.path}`; const t=Date.now(); const b=rateBuckets.get(key)||{start:t,count:0};
  if(t-b.start>60000){b.start=t;b.count=0;} b.count++;rateBuckets.set(key,b);
  // Prune stale buckets periodically so the map cannot grow forever on a busy service.
  if(rateBuckets.size>5000){for(const [bucket,value] of rateBuckets){if(t-value.start>120000)rateBuckets.delete(bucket);}}
  if(b.count>30)return res.status(429).json({error:'Too many attempts. Please wait and try again.'}); next();
}
const tokenHash = token => crypto.createHash('sha256').update(String(token)).digest('hex');
async function createSession(userId){
  const token=crypto.randomBytes(32).toString('hex');
  const expires=Date.now()+TOKEN_TTL_MS;
  if(pgPool){
    await pgPool.query('INSERT INTO emma_sessions (token_hash,user_id,expires_at) VALUES ($1,$2,$3)',[tokenHash(token),userId,new Date(expires).toISOString()]);
  } else sessions.set(token,{userId,expires});
  return token;
}
async function findSession(token){
  if(!token)return null;
  if(pgPool){
    const result=await pgPool.query('SELECT user_id FROM emma_sessions WHERE token_hash=$1 AND expires_at>NOW()',[tokenHash(token)]);
    return result.rows[0] ? {userId:result.rows[0].user_id} : null;
  }
  const session=sessions.get(token);
  if(!session || session.expires<Date.now()){sessions.delete(token);return null;}
  return session;
}
async function revokeSession(token){
  if(!token)return;
  if(pgPool) await pgPool.query('DELETE FROM emma_sessions WHERE token_hash=$1',[tokenHash(token)]);
  else sessions.delete(token);
}
async function revokeUserSessions(userId){
  if(pgPool) await pgPool.query('DELETE FROM emma_sessions WHERE user_id=$1',[userId]);
  else for(const [token,session] of sessions) if(session.userId===userId) sessions.delete(token);
}
function auth(req,res,next){
  (async()=>{
    const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
    const session=await findSession(token);
    if(!session)return res.status(401).json({error:'Please sign in to continue.'});
    const user=store.users.find(u=>u.id===session.userId && u.active);
    if(!user){await revokeSession(token);return res.status(401).json({error:'This account is unavailable.'});}
    req.user=user;next();
  })().catch(next);
}
function permit(permission){return (req,res,next)=>{
  const p=req.user.permissions||[]; if(req.user.role==='admin'||p.includes('*')||p.includes(permission))return next();
  return res.status(403).json({error:'Your account does not have permission for this action.'});
};}
function audit(actor,action,entity,entityId){store.audit.push({id:id(),actorId:actor?.id||null,action,entity,entityId,createdAt:now()}); if(store.audit.length>5000)store.audit=store.audit.slice(-5000);}
function validIsoDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(`${value}T00:00:00Z`);return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;}
function validDate(value){return validIsoDate(value)&&value>=new Date().toISOString().slice(0,10);}
function safeEvent(body){
 const name=clean(body.name),type=clean(body.type),person=clean(body.person),contact=clean(body.contact),date=clean(body.date);
 if(!name||!type||!person||!contact||!validDate(date))return null;
 return {name:name.slice(0,120),type:type.slice(0,60),person:person.slice(0,120),contact:contact.slice(0,180),date,venue:clean(body.venue).slice(0,240),notes:clean(body.notes).slice(0,5000),budget:Math.max(0,Math.min(Number(body.budget)||0,100000000000)),guestCount:Math.max(0,Math.min(parseInt(body.guestCount,10)||0,100000)),selected:Array.isArray(body.selected)?body.selected.slice(0,100):[],palette:clean(body.palette).slice(0,80),style:clean(body.style).slice(0,80)};
}
app.get('/api/health',async(_,res)=>{try{if(pgPool)await pgPool.query('SELECT 1');res.json({ok:true,service:"Maison Événement API",storage:pgPool?'postgresql-jsonb':'persistent-json-fallback',version:6});}catch(error){console.error('Health check database failure:',error.message);res.status(503).json({ok:false,service:"Maison Événement API",error:'Database unavailable'});}});

// Privacy-minimised analytics: no names, email addresses, full IPs or raw user-agent strings are stored.
app.post('/api/analytics/track',rateLimit,async(req,res)=>{
 const event=clean(req.body?.event),sessionId=clean(req.body?.sessionId),page=clean(req.body?.page);
 const allowed=['page_view','planning_started','quote_request_submitted','account_registered','quote_accepted'];
 if(!allowed.includes(event)||! /^[a-zA-Z0-9-]{12,80}$/.test(sessionId)||!page.startsWith('/')||page.length>180)return res.status(400).json({error:'Invalid analytics event.'});
 const source=clean(req.body?.source).slice(0,100),campaign=clean(req.body?.campaign).slice(0,120);
 (store.analytics||=[]).push({id:id(),event,sessionId,page:page.slice(0,180),source,campaign,createdAt:now()});
 if(store.analytics.length>12000)store.analytics=store.analytics.slice(-12000);
 await persist();res.status(202).json({accepted:true});
});

// Customer enquiry intake: authenticated requests are linked to the customer's account. No date is reserved or confirmed.
app.post('/api/event-requests',rateLimit,auth,async(req,res)=>{
 const data=safeEvent(req.body||{}); if(!data)return res.status(400).json({error:'Event name, occasion, contact name, phone or email, and a valid future preferred date are required.'});
 const event={id:id(),...data,status:'Submitted',createdAt:now(),updatedAt:now(),customerId:req.user.id,source:'customer-enquiry'};
 store.events.push(event);store.notifications.push({id:id(),userId:req.user.id,eventId:event.id,title:'Enquiry received',body:`We have received ${event.name}. Your preferred date is not confirmed until the team reviews it.`,createdAt:now(),read:false},{id:id(),userId:null,eventId:event.id,title:'New event enquiry',body:`${event.name} has been submitted for review.`,createdAt:now(),read:false});
 audit(null,'event.submitted','event',event.id);await persist();res.status(201).json({received:true,event:{id:event.id,status:event.status,createdAt:event.createdAt},message:'Your enquiry has been received. The date is not confirmed until the business approves it.'});
});
app.post('/api/auth/register',rateLimit,async(req,res)=>{
 const name=clean(req.body?.name),email=clean(req.body?.email).toLowerCase(),password=String(req.body?.password||'');
 if(name.length<2||!/^\S+@\S+\.\S+$/.test(email)||password.length<10)return res.status(400).json({error:'Provide a name, valid email and password of at least 10 characters.'});
 if(store.users.some(u=>String(u.email||'').toLowerCase()===email))return res.status(409).json({error:'An account with this email already exists.'});
 const user={id:id(),name:name.slice(0,100),email,passwordHash:hashPassword(password),role:'customer',permissions:[],active:true,createdAt:now()};store.users.push(user);audit(user,'account.registered','user',user.id);
 try{await persist();}catch(error){store.users=store.users.filter(u=>u.id!==user.id);store.audit=store.audit.filter(a=>!(a.entityId===user.id&&a.action==='account.registered'));console.error('Customer registration could not be persisted:',error.message);return res.status(503).json({error:'We could not save your account just now. Please try again shortly. If this keeps happening, contact Maison Événement.'});}
 let token;try{token=await createSession(user.id);}catch(error){console.error('Customer session could not be created:',error.message);return res.status(503).json({error:'Your account was created, but we could not start your session. Please sign in.'});}res.status(201).json({token,expiresIn:TOKEN_TTL_MS/1000,user:publicUser(user)});
});
app.post('/api/auth/login',rateLimit,async(req,res)=>{
 const email=clean(req.body?.email).toLowerCase(),password=String(req.body?.password||'');const user=store.users.find(u=>String(u.email||'').toLowerCase()===email&&u.active);
 if(!user||!verifyPassword(password,user.passwordHash))return res.status(401).json({error:'Email or password is incorrect.'});
 try{const token=await createSession(user.id);res.json({token,expiresIn:TOKEN_TTL_MS/1000,user:publicUser(user)});}catch(error){console.error('Login session could not be created:',error.message);res.status(503).json({error:'We could not start your session just now. Please try again.'});}
});
// Password recovery uses single-use, hashed tokens. Email delivery requires Resend credentials in the deployment environment.
app.post('/api/auth/forgot-password',rateLimit,async(req,res)=>{
 const email=clean(req.body?.email).toLowerCase();
 if(!/^\S+@\S+\.\S+$/.test(email))return res.status(400).json({error:'Enter a valid email address.'});
 const user=store.users.find(u=>String(u.email||'').toLowerCase()===email&&u.active);
 const configured=Boolean(process.env.RESEND_API_KEY&&process.env.EMAIL_FROM&&(process.env.APP_URL||process.env.RENDER_EXTERNAL_URL));
 if(!configured)return res.status(503).json({error:'Password recovery email is not configured yet. The owner must add RESEND_API_KEY, EMAIL_FROM and APP_URL in the deployment settings.'});
 if(user&&user.role!=='admin'){
  const rawToken=crypto.randomBytes(32).toString('hex'),tokenHash=crypto.createHash('sha256').update(rawToken).digest('hex');
  store.passwordResets=(store.passwordResets||[]).filter(x=>x.userId!==user.id&&new Date(x.expiresAt).getTime()>Date.now());
  store.passwordResets.push({id:id(),userId:user.id,tokenHash,expiresAt:new Date(Date.now()+30*60*1000).toISOString(),createdAt:now()});
  await persist();
  const base=String(process.env.APP_URL||process.env.RENDER_EXTERNAL_URL).replace(/\/$/,'');
  const resetUrl=`${base}/?passwordReset=${rawToken}`;
  let mailOk=false;try{const mail=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.EMAIL_FROM,to:[user.email],subject:'Reset your Maison Événement password',html:`<p>We received a request to reset your Maison Événement password.</p><p><a href=\"${resetUrl}\">Choose a new password</a></p><p>This link expires in 30 minutes and can only be used once. If you did not request it, you can ignore this email.</p>`})});mailOk=mail.ok;if(!mail.ok)console.error('Password reset email provider returned:',mail.status);}catch(error){console.error('Password reset email delivery failed:',error.message);}
  if(!mailOk){store.passwordResets=store.passwordResets.filter(x=>x.tokenHash!==tokenHash);await persist();}
 }
 res.json({ok:true,message:'If an active account matches that address, password reset instructions will be sent.'});
});
app.post('/api/auth/reset-password',rateLimit,async(req,res)=>{
 const token=clean(req.body?.token),password=String(req.body?.password||'');
 if(!/^[a-f0-9]{64}$/i.test(token)||password.length<10)return res.status(400).json({error:'Use a valid reset link and a password with at least 10 characters.'});
 const tokenHash=crypto.createHash('sha256').update(token).digest('hex');
 const reset=(store.passwordResets||[]).find(x=>x.tokenHash===tokenHash&&new Date(x.expiresAt).getTime()>Date.now());
 if(!reset)return res.status(400).json({error:'This password reset link is invalid, expired or already used. Request a new one.'});
 const user=store.users.find(u=>u.id===reset.userId&&u.active);if(!user)return res.status(400).json({error:'This account is unavailable. Contact the business team for help.'});
 user.passwordHash=hashPassword(password);user.updatedAt=now();store.passwordResets=store.passwordResets.filter(x=>x.userId!==user.id);await revokeUserSessions(user.id);audit(user,'account.password_reset','user',user.id);await persist();res.json({ok:true,message:'Your password has been updated. Please sign in with your new password.'});
});
app.get('/api/auth/me',auth,(req,res)=>res.json({user:publicUser(req.user)}));
app.patch('/api/auth/me',auth,async(req,res)=>{
 const name=clean(req.body?.name),email=clean(req.body?.email).toLowerCase();
 if(name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return res.status(400).json({error:'Provide a name and valid email address.'});
 if(req.user.role==='admin' && email !== String(process.env.ADMIN_EMAIL||'').trim().toLowerCase())return res.status(400).json({error:'The business-owner email is managed by the deployment settings. Update ADMIN_EMAIL before changing it here.'});
 if(store.users.some(u=>u.id!==req.user.id&&String(u.email||'').toLowerCase()===email))return res.status(409).json({error:'That email address is already linked to another account.'});
 req.user.name=name.slice(0,100);req.user.email=email;audit(req.user,'account.profile_updated','user',req.user.id);await persist();res.json({user:publicUser(req.user)});
});
app.post('/api/auth/logout',auth,async(req,res)=>{const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');await revokeSession(token);res.json({ok:true});});

app.get('/api/admin/events',auth,permit('events.read.all'),(req,res)=>res.json({events:store.events.slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt))}));
app.get('/api/events',auth,(req,res)=>{const rows=req.user.role==='admin'||req.user.permissions?.includes('events.read.all')?store.events:store.events.filter(e=>e.customerId===req.user.id);res.json({events:rows});});
// Customers can request cancellation without silently deleting the event history.
app.patch('/api/events/:id/cancellation',auth,async(req,res)=>{
 const event=store.events.find(e=>e.id===req.params.id);
 if(!event)return res.status(404).json({error:'Event not found.'});
 if(event.customerId!==req.user.id)return res.status(403).json({error:'You can only request changes to your own event.'});
 if(event.status==='Cancellation requested')return res.status(409).json({error:'A cancellation request is already waiting for the team.'});
 if(!['Submitted','Under review','Quote prepared','Awaiting customer confirmation','Confirmed'].includes(event.status))return res.status(409).json({error:'This event can no longer be cancelled through the customer workspace. Please contact the business team.'});
 event.status='Cancellation requested';event.updatedAt=now();
 store.notifications.push({id:id(),userId:req.user.id,eventId:event.id,title:'Cancellation request received',body:`Your request to cancel ${event.name} has been sent to the team. The event is not cancelled until the team confirms it.`,createdAt:now(),read:false},{id:id(),userId:null,eventId:event.id,title:'Customer requested cancellation',body:`The customer has requested cancellation of ${event.name}. Please review and confirm the outcome.`,createdAt:now(),read:false});
 audit(req.user,'event.cancellation_requested','event',event.id);
 await persist();res.json({event,message:'Your cancellation request has been sent. The team must confirm the cancellation.'});
});
app.post('/api/events/drafts',auth,async(req,res)=>{
 const clientDraftId=clean(req.body?.clientDraftId).slice(0,120);
 if(clientDraftId){const existing=store.events.find(e=>e.customerId===req.user.id&&e.sourceDraftId===clientDraftId);if(existing)return res.json({event:existing,reused:true});}
 const name=clean(req.body?.name)||`Untitled ${clean(req.body?.type)||'event'}`;
 const event={id:id(),name:name.slice(0,120),type:clean(req.body?.type).slice(0,60)||'Other',person:clean(req.body?.person).slice(0,120),contact:clean(req.body?.contact).slice(0,180),date:validIsoDate(clean(req.body?.date))?clean(req.body.date):'',venue:clean(req.body?.venue).slice(0,240),notes:clean(req.body?.notes).slice(0,5000),budget:Math.max(0,Math.min(Number(req.body?.budget)||0,100000000000)),guestCount:Math.max(0,Math.min(parseInt(req.body?.guestCount,10)||0,100000)),selected:Array.isArray(req.body?.selected)?req.body.selected.slice(0,100):[],palette:clean(req.body?.palette).slice(0,80),style:clean(req.body?.style).slice(0,80),status:'Draft',createdAt:now(),updatedAt:now(),customerId:req.user.id,source:'customer-draft',...(clientDraftId?{sourceDraftId:clientDraftId}:{})};
 store.events.push(event);audit(req.user,'event.draft_saved','event',event.id);await persist();res.status(201).json({event});
});
app.patch('/api/events/:id/status',auth,permit('events.review'),async(req,res)=>{
 const allowed=['Under review','Quote prepared','Awaiting customer confirmation','Confirmed','Completed','Declined','Cancelled'];const status=clean(req.body?.status);if(!allowed.includes(status))return res.status(400).json({error:'Unsupported event status.'});
 const event=store.events.find(e=>e.id===req.params.id);if(!event)return res.status(404).json({error:'Event not found.'});if(status==='Cancelled'&&event.status!=='Cancellation requested')return res.status(409).json({error:'A customer cancellation request must be received before this event can be marked cancelled.'});event.status=status;event.updatedAt=now();audit(req.user,'event.status_changed','event',event.id);store.notifications.push({id:id(),userId:event.customerId,eventId:event.id,title:'Event status updated',body:`Your event is now marked: ${status}.`,createdAt:now(),read:false});await persist();res.json({event});
});
app.get('/api/availability',rateLimit,(req,res)=>{
 const date=clean(req.query.date);if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return res.status(400).json({error:'Provide a date in YYYY-MM-DD format.'});
 const blocked=store.events.filter(e=>e.date===date&&['Confirmed','Awaiting customer confirmation','Cancellation requested'].includes(e.status)).map(e=>({eventId:e.id,status:e.status}));res.json({date,availability:blocked.length?'needs-business-review':'no-confirmed-booking-recorded',note:'This is not a live availability guarantee. The business must verify venue, staff and stock before confirming.',conflicts:blocked.length});
});
// Customer mood boards are account-scoped. Guest boards remain in local storage until sign-in.
app.get('/api/moodboard',auth,(req,res)=>{
 const board=(store.moodBoards||[]).find(x=>x.userId===req.user.id);
 res.json({items:board?.items||[]});
});
app.put('/api/moodboard',auth,async(req,res)=>{
 const incoming=Array.isArray(req.body?.items)?req.body.items:[];
 if(incoming.length>80)return res.status(400).json({error:'A mood board can contain up to 80 saved ideas.'});
 const items=[];
 for(const raw of incoming){
  if(!raw||typeof raw!=='object')continue;
  const itemId=clean(raw.id).slice(0,120),title=clean(raw.title).slice(0,160),description=clean(raw.description).slice(0,1200);
  if(!itemId||!title)continue;
  let image='';
  const imageValue=clean(raw.image);
  if(imageValue.startsWith('/images/'))image=imageValue.slice(0,240);
  else if(imageValue){try{const url=new URL(imageValue);if(url.protocol==='https:')image=url.toString().slice(0,1000);}catch{}}
  items.push({id:itemId,kind:clean(raw.kind).slice(0,30)||'inspiration',title,description,type:clean(raw.type).slice(0,60),style:clean(raw.style).slice(0,80),palette:clean(raw.palette).slice(0,80),image,colors:Array.isArray(raw.colors)?raw.colors.filter(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)).slice(0,6):[],savedAt:clean(raw.savedAt).slice(0,40)||now()});
 }
 const existing=(store.moodBoards||[]).find(x=>x.userId===req.user.id);
 if(existing){existing.items=items;existing.updatedAt=now();}
 else store.moodBoards.push({userId:req.user.id,items,updatedAt:now()});
 audit(req.user,'moodboard.updated','moodboard',req.user.id);
 try{await persist();res.json({saved:true,items});}
 catch(error){console.error('Mood board could not be saved:',error.message);res.status(503).json({error:'Your mood board could not be saved. Please try again.'});}
});
app.get('/api/catalogue',(_,res)=>res.json({items:store.catalogue.filter(item=>item.active!==false)}));
app.post('/api/catalogue',auth,permit('catalogue.manage'),async(req,res)=>{const name=clean(req.body?.name),priceRaw=req.body?.price,price=priceRaw===''||priceRaw===null||priceRaw===undefined?null:Number(priceRaw),imageUrl=normaliseImageUrl(req.body?.imageUrl);if(!name||(price!==null&&(!Number.isFinite(price)||price<0))||imageUrl===null)return res.status(400).json({error:'Provide a name, a valid non-negative price when known, and an HTTPS image URL when supplied.'});const item={id:id(),name:name.slice(0,120),category:clean(req.body.category).slice(0,60),description:clean(req.body.description).slice(0,1000),price,imageUrl,currency:'MWK',active:true,createdAt:now(),updatedAt:now()};store.catalogue.push(item);audit(req.user,'catalogue.created','catalogue',item.id);await persist();res.status(201).json({item});});
app.patch('/api/catalogue/:id',auth,permit('catalogue.manage'),async(req,res)=>{const item=store.catalogue.find(x=>x.id===req.params.id);if(!item)return res.status(404).json({error:'Catalogue item not found.'});const name=clean(req.body?.name),priceRaw=req.body?.price,price=priceRaw===undefined?item.price:(priceRaw===''||priceRaw===null?null:Number(priceRaw)),imageUrl=req.body?.imageUrl===undefined?(item.imageUrl||''):normaliseImageUrl(req.body?.imageUrl);if(!name||(price!==null&&(!Number.isFinite(price)||price<0))||imageUrl===null)return res.status(400).json({error:'Provide a name, a valid non-negative price when known, and an HTTPS image URL when supplied.'});item.name=name.slice(0,120);item.category=clean(req.body.category).slice(0,60);item.description=clean(req.body.description).slice(0,1000);item.price=price;item.imageUrl=imageUrl;item.active=req.body.active!==false;item.updatedAt=now();audit(req.user,'catalogue.updated','catalogue',item.id);await persist();res.json({item});});
app.delete('/api/catalogue/:id',auth,permit('catalogue.manage'),async(req,res)=>{const item=store.catalogue.find(x=>x.id===req.params.id);if(!item)return res.status(404).json({error:'Catalogue item not found.'});item.active=false;item.updatedAt=now();audit(req.user,'catalogue.archived','catalogue',item.id);await persist();res.json({ok:true,item});});
app.get('/api/inventory',auth,permit('inventory.manage'),(req,res)=>res.json({items:store.inventory,reservations:store.inventoryReservations||[]}));
app.post('/api/inventory',auth,permit('inventory.manage'),async(req,res)=>{const name=clean(req.body?.name),quantity=Number(req.body?.quantity);if(!name||!Number.isInteger(quantity)||quantity<0)return res.status(400).json({error:'Provide an item name and a non-negative whole-number quantity.'});const item={id:id(),name:name.slice(0,120),catalogueId:clean(req.body.catalogueId)||null,quantity,unit:clean(req.body.unit).slice(0,30)||'units',location:clean(req.body.location).slice(0,120),createdAt:now(),updatedAt:now()};store.inventory.push(item);audit(req.user,'inventory.created','inventory',item.id);await persist();res.status(201).json({item});});
function activeReservations(itemId,startDate,endDate,excludeId){return (store.inventoryReservations||[]).filter(r=>r.inventoryId===itemId&&r.id!==excludeId&&r.status==='Active'&&r.startDate<=endDate&&r.endDate>=startDate);}
app.post('/api/inventory/:id/adjust',auth,permit('inventory.manage'),async(req,res)=>{const item=store.inventory.find(x=>x.id===req.params.id);if(!item)return res.status(404).json({error:'Inventory item not found.'});const delta=Number(req.body?.delta),reason=clean(req.body?.reason);if(!Number.isInteger(delta)||delta===0||!reason)return res.status(400).json({error:'Provide a non-zero whole-number adjustment and a reason.'});const active=(store.inventoryReservations||[]).filter(r=>r.inventoryId===item.id&&r.status==='Active');const maxReserved=active.reduce((m,r)=>Math.max(m,active.filter(x=>x.startDate<=r.startDate&&x.endDate>=r.startDate).reduce((sum,x)=>sum+x.quantity,0)),0);if(item.quantity+delta<maxReserved)return res.status(409).json({error:`Adjustment would put stock below the largest active reservation (${maxReserved} ${item.unit}).`});item.quantity+=delta;item.updatedAt=now();const movement={id:id(),inventoryId:item.id,delta,reason:reason.slice(0,240),createdBy:req.user.id,createdAt:now()};(store.inventoryMovements||=[]).push(movement);audit(req.user,'inventory.adjusted','inventory',item.id);await persist();res.json({item,movement});});
app.get('/api/inventory/movements',auth,permit('inventory.manage'),(req,res)=>res.json({movements:store.inventoryMovements||[]}));
app.post('/api/inventory/check',auth,permit('inventory.manage'),(req,res)=>{const startDate=clean(req.body?.startDate||req.body?.date),endDate=clean(req.body?.endDate||startDate),requests=Array.isArray(req.body?.items)?req.body.items:[];if(!validIsoDate(startDate)||!validIsoDate(endDate)||endDate<startDate||!requests.length)return res.status(400).json({error:'Provide a valid start date, end date and requested inventory items.'});const results=requests.map(r=>{const stock=store.inventory.find(x=>x.id===r.inventoryId),requested=Number(r.quantity),reserved=stock?activeReservations(stock.id,startDate,endDate).reduce((sum,x)=>sum+x.quantity,0):0,availableQty=Math.max(0,(stock?.quantity||0)-reserved);return {inventoryId:r.inventoryId,requested,onHand:stock?.quantity??0,reserved,availableQuantity:availableQty,available:!!stock&&Number.isInteger(requested)&&requested>0&&requested<=availableQty};});res.json({startDate,endDate,results,allAvailable:results.every(x=>x.available),note:'Availability includes active reservations recorded in this system. Confirmed dates, venue, staff and offline bookings must still be checked by the business.'});});
app.post('/api/inventory/reservations',auth,permit('inventory.manage'),async(req,res)=>{const event=store.events.find(e=>e.id===req.body?.eventId),inventoryId=clean(req.body?.inventoryId),item=store.inventory.find(x=>x.id===inventoryId),startDate=clean(req.body?.startDate),endDate=clean(req.body?.endDate||startDate),quantity=Number(req.body?.quantity);if(!event||!item)return res.status(404).json({error:'Choose an existing event and inventory item.'});if(!validIsoDate(startDate)||!validIsoDate(endDate)||endDate<startDate||!Number.isInteger(quantity)||quantity<1)return res.status(400).json({error:'Provide a valid date range and positive whole-number quantity.'});const overlaps=activeReservations(item.id,startDate,endDate),reserved=overlaps.reduce((sum,x)=>sum+x.quantity,0);if(quantity+reserved>item.quantity)return res.status(409).json({error:`Only ${Math.max(0,item.quantity-reserved)} ${item.unit} are available for those dates.`,availableQuantity:Math.max(0,item.quantity-reserved)});const reservation={id:id(),eventId:event.id,inventoryId:item.id,quantity,startDate,endDate,status:'Active',createdBy:req.user.id,createdAt:now()};(store.inventoryReservations||=[]).push(reservation);audit(req.user,'inventory.reserved','inventory-reservation',reservation.id);await persist();res.status(201).json({reservation,availableQuantity:item.quantity-reserved-quantity});});
app.patch('/api/inventory/reservations/:id',auth,permit('inventory.manage'),async(req,res)=>{const reservation=(store.inventoryReservations||[]).find(x=>x.id===req.params.id);if(!reservation)return res.status(404).json({error:'Reservation not found.'});const status=clean(req.body?.status);if(!['Released','Returned'].includes(status)||reservation.status!=='Active')return res.status(400).json({error:'Only active reservations can be released or marked returned.'});reservation.status=status;reservation.closedAt=now();reservation.closedBy=req.user.id;audit(req.user,`inventory.reservation_${status.toLowerCase()}`,'inventory-reservation',reservation.id);await persist();res.json({reservation});});
app.get('/api/quotes',auth,(req,res)=>{if(req.user.role!=='admin'&&!req.user.permissions?.includes('*')&&!req.user.permissions?.includes('quotes.read')&&req.user.role!=='customer')return res.status(403).json({error:'Your account does not have permission to view proposals.'});res.json({quotes:store.quotes.filter(q=>req.user.role==='admin'||req.user.permissions?.includes('*')||req.user.permissions?.includes('quotes.read')||q.customerId===req.user.id)});});
app.patch('/api/quotes/:id/status',auth,permit('quotes.manage'),async(req,res)=>{const quote=store.quotes.find(q=>q.id===req.params.id);if(!quote)return res.status(404).json({error:'Quote not found.'});const status=clean(req.body?.status);if(!['Sent','Withdrawn'].includes(status))return res.status(400).json({error:'Unsupported quote status.'});if(status==='Sent'&&quote.validUntil&&validIsoDate(quote.validUntil)&&quote.validUntil<new Date().toISOString().slice(0,10))return res.status(400).json({error:'This proposal has expired. Update its validity date by preparing a new proposal.'});quote.status=status;quote.updatedAt=now();store.notifications.push({id:id(),userId:quote.customerId,eventId:quote.eventId,title:'A proposal is ready',body:'Maison Événement has prepared a proposal for your event. Sign in to review it.',createdAt:now(),read:false});audit(req.user,'quote.status_changed','quote',quote.id);await persist();res.json({quote});});
app.patch('/api/quotes/:id/response',auth,async(req,res)=>{const quote=store.quotes.find(q=>q.id===req.params.id);if(!quote)return res.status(404).json({error:'Quote not found.'});if(req.user.role!=='admin'&&quote.customerId!==req.user.id)return res.status(403).json({error:'Not allowed.'});if(req.user.role==='admin')return res.status(403).json({error:'Only the customer can respond to this proposal.'});const status=clean(req.body?.status);if(!['Accepted','Declined'].includes(status)||quote.status!=='Sent')return res.status(400).json({error:'This proposal cannot be responded to in its current state.'});if(quote.validUntil&&validIsoDate(quote.validUntil)&&quote.validUntil<new Date().toISOString().slice(0,10))return res.status(400).json({error:'This proposal has expired. Please contact the team for an updated quotation.'});quote.status=status;quote.respondedAt=now();store.notifications.push({id:id(),userId:null,eventId:quote.eventId,title:'Customer responded to proposal',body:`A customer has ${status.toLowerCase()} a proposal.`,createdAt:now(),read:false});audit(req.user,'quote.customer_response','quote',quote.id);await persist();res.json({quote});});
app.post('/api/quotes',auth,permit('quotes.manage'),async(req,res)=>{const event=store.events.find(e=>e.id===req.body?.eventId);if(!event)return res.status(404).json({error:'Related event not found.'});const lines=Array.isArray(req.body.lines)?req.body.lines.slice(0,40):[];const validUntil=clean(req.body.validUntil);if(!lines.length||lines.some(x=>!clean(x.description)||!Number.isInteger(Number(x.quantity))||Number(x.quantity)<=0||Number(x.quantity)>100000||!Number.isFinite(Number(x.unitPrice))||Number(x.unitPrice)<0||Number(x.unitPrice)>100000000000))return res.status(400).json({error:'Add valid quote lines with a description, positive quantity and non-negative unit price.'});if(validUntil&&(!validIsoDate(validUntil)||validUntil<new Date().toISOString().slice(0,10)))return res.status(400).json({error:'The proposal validity date must be today or a future date.'});const total=lines.reduce((sum,x)=>sum+Number(x.quantity)*Number(x.unitPrice),0);if(!Number.isFinite(total)||total>1000000000000)return res.status(400).json({error:'The proposal total is outside the supported range.'});const quote={id:id(),eventId:event.id,customerId:event.customerId,lines:lines.map(x=>({description:clean(x.description).slice(0,180),quantity:Number(x.quantity),unitPrice:Number(x.unitPrice)})),total,status:'Draft',validUntil,terms:clean(req.body.terms).slice(0,2000),createdAt:now(),createdBy:req.user.id};store.quotes.push(quote);audit(req.user,'quote.created','quote',quote.id);await persist();res.status(201).json({quote});});
app.get('/api/messages/:eventId',auth,(req,res)=>{const event=store.events.find(e=>e.id===req.params.eventId);if(!event)return res.status(404).json({error:'Event not found.'});if(req.user.role!=='admin'&&event.customerId!==req.user.id&&!req.user.permissions?.includes('messages.read.all'))return res.status(403).json({error:'Not allowed.'});res.json({messages:store.messages.filter(m=>m.eventId===event.id)});});
app.post('/api/messages/:eventId',auth,async(req,res)=>{const event=store.events.find(e=>e.id===req.params.eventId);if(!event)return res.status(404).json({error:'Event not found.'});if(req.user.role!=='admin'&&event.customerId!==req.user.id&&!req.user.permissions?.includes('messages.read.all'))return res.status(403).json({error:'Not allowed.'});const body=clean(req.body?.body);if(!body||body.length>5000)return res.status(400).json({error:'Message must contain 1–5000 characters.'});const message={id:id(),eventId:event.id,senderId:req.user.id,body,createdAt:now()};store.messages.push(message);store.notifications.push({id:id(),userId:req.user.role==='admin'||req.user.permissions?.includes('messages.read.all')?event.customerId:null,eventId:event.id,title:'New event message',body:`A new message was added to ${event.name}.`,createdAt:now(),read:false});await persist();res.status(201).json({message});});
app.get('/api/notifications',auth,(req,res)=>res.json({notifications:store.notifications.filter(n=>n.userId===req.user.id||((req.user.role==='admin'||req.user.permissions?.includes('events.read.all'))&&n.userId===null)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))}));
app.patch('/api/notifications/read-all',auth,async(req,res)=>{store.notifications.forEach(n=>{if(n.userId===req.user.id||((req.user.role==='admin'||req.user.permissions?.includes('events.read.all'))&&n.userId===null))n.read=true;});await persist();res.json({ok:true});});
app.get('/api/team',auth,permit('team.manage'),(req,res)=>res.json({members:store.users.filter(u=>u.role!=='customer').map(publicUser)}));
app.post('/api/team',auth,permit('team.manage'),async(req,res)=>{const name=clean(req.body?.name),email=clean(req.body?.email).toLowerCase(),password=String(req.body?.temporaryPassword||'');const allowed=['events.read.all','events.review','catalogue.manage','inventory.manage','quotes.read','quotes.manage','messages.read.all','team.manage','reports.read'];const permissions=Array.isArray(req.body?.permissions)?[...new Set(req.body.permissions.filter(p=>allowed.includes(p)))]:[];if(name.length<2||!/^\S+@\S+\.\S+$/.test(email)||password.length<10)return res.status(400).json({error:'Provide a name, valid email and temporary password of at least 10 characters.'});if(store.users.some(u=>String(u.email||'').toLowerCase()===email))return res.status(409).json({error:'An account with this email already exists.'});const user={id:id(),name,email,passwordHash:hashPassword(password),role:'manager',permissions,active:true,createdAt:now()};store.users.push(user);audit(req.user,'team.member_created','user',user.id);await persist();res.status(201).json({member:publicUser(user)});});
app.get('/api/admin/summary',auth,permit('reports.read'),(req,res)=>res.json({events:store.events.length,submitted:store.events.filter(e=>e.status==='Submitted').length,confirmed:store.events.filter(e=>e.status==='Confirmed').length,customers:store.users.filter(u=>u.role==='customer').length,quotes:store.quotes.length}));
app.get('/api/admin/analytics',auth,permit('reports.read'),(req,res)=>{
 const rows=store.analytics||[],since=Date.now()-30*24*60*60*1000,recent=rows.filter(x=>new Date(x.createdAt).getTime()>=since);
 const visitorSessions=new Set(recent.filter(x=>x.event==='page_view').map(x=>x.sessionId)),enquirySessions=new Set(recent.filter(x=>x.event==='quote_request_submitted').map(x=>x.sessionId)),views=recent.filter(x=>x.event==='page_view').length;
 const count=name=>recent.filter(x=>x.event===name).length;
 const sources={};recent.filter(x=>x.event==='page_view').forEach(x=>{const key=x.campaign||x.source||'Direct / unknown';sources[key]=(sources[key]||0)+1;});
 res.json({periodDays:30,visitors:visitorSessions.size,pageViews:views,planningStarts:count('planning_started'),enquiries:count('quote_request_submitted'),enquirySessions:enquirySessions.size,registrations:count('account_registered'),acceptedQuotes:count('quote_accepted'),visitorToEnquiryRate:visitorSessions.size?Math.round(enquirySessions.size/visitorSessions.size*1000)/10:0,sources:Object.entries(sources).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([source,pageViews])=>({source,pageViews})),trackedEvents:rows.length,retentionNote:'Anonymous session-level counts; visitors may use multiple devices or clear session storage. Enquiry conversion is based on successful submissions tracked after analytics activation.'});
});
app.get('/api/admin/payment-readiness',auth,(req,res)=>{
 if(req.user.role!=='admin'&&!req.user.permissions?.includes('*'))return res.status(403).json({error:'Only the business owner can view payment configuration.'});
 const paychangu=Boolean(process.env.PAYCHANGU_PUBLIC_KEY&&process.env.PAYCHANGU_SECRET_KEY),paypal=Boolean(process.env.PAYPAL_CLIENT_ID&&process.env.PAYPAL_CLIENT_SECRET);
 res.json({providers:[{name:'PayChangu',region:'Malawi / supported markets',configured:paychangu,live:false,requirements:['PAYCHANGU_PUBLIC_KEY','PAYCHANGU_SECRET_KEY','Webhook verification and callback URL','End-to-end sandbox and live transaction tests']},{name:'PayPal',region:'International',configured:paypal,live:false,requirements:['PAYPAL_CLIENT_ID','PAYPAL_CLIENT_SECRET','Webhook verification and callback URL','End-to-end sandbox and live transaction tests']}],paymentRecords:(store.payments||[]).length,notice:'Credentials alone do not activate payment collection. No provider checkout, webhook verification, reconciliation or refund flow is enabled by this release.'});
});
// Serve the compiled React application from the same Render web service.
app.use(express.static(DIST_DIR,{index:false,maxAge:process.env.NODE_ENV==='production'?'1h':0}));
app.get('*',(req,res,next)=>{if(req.path.startsWith('/api'))return res.status(404).json({error:'API route not found.'});res.sendFile(path.join(DIST_DIR,'index.html'),error=>{if(error)next(error);});});
app.use((err,req,res,next)=>{console.error(err);if(res.headersSent)return next(err);res.status(500).json({error:'An unexpected server error occurred.'});});
initialise().then(()=>app.listen(PORT,'0.0.0.0',()=>console.log(`Maison Événement web service listening on ${PORT} (${pgPool?'PostgreSQL':'JSON fallback'})`))).catch(err=>{console.error('API startup failed:',err);process.exit(1);});

process.on('SIGTERM',async()=>{if(pgPool)await pgPool.end();process.exit(0);});
process.on('SIGINT',async()=>{if(pgPool)await pgPool.end();process.exit(0);});
