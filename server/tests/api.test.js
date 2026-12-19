import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
process.env.JWT_SECRET='a-long-test-secret-with-at-least-32-characters';
test('health reports unavailable when MongoDB is disconnected',async()=>{const r=await request(app).get('/api/health');assert.equal(r.status,503);assert.equal(r.body.data.database,'disconnected');});
test('protected resources reject missing, invalid and expired sessions',async()=>{for(const cookie of [undefined,'applytrack=bad','applytrack='+jwt.sign({sub:'abc'},process.env.JWT_SECRET,{expiresIn:-1})]){const req=request(app).get('/api/applications');if(cookie)req.set('Cookie',cookie);const r=await req;assert.equal(r.status,401);assert.equal(r.body.success,false);}});
test('registration validates fields before accessing the database',async()=>{const r=await request(app).post('/api/auth/register').send({name:'',email:'bad',password:'short'});assert.equal(r.status,400);assert.match(r.body.message,/name|email|password/);});
test('login rejects malformed input',async()=>{const r=await request(app).post('/api/auth/login').send({email:'not-email',password:''});assert.equal(r.status,400);});
test('logout clears the HTTP-only cookie',async()=>{const r=await request(app).post('/api/auth/logout');assert.equal(r.status,200);assert.match(r.headers['set-cookie'][0],/applytrack=;/);assert.match(r.headers['set-cookie'][0],/HttpOnly/);});
test('unknown routes and malformed JSON return safe errors',async()=>{const notFound=await request(app).get('/api/nope');assert.equal(notFound.status,404);const malformed=await request(app).post('/api/auth/login').set('Content-Type','application/json').send('{');assert.equal(malformed.status,400);assert.equal(malformed.body.message,'Invalid JSON body');});

test('search strings escape MongoDB regex metacharacters literally',async()=>{const {escapeSearch}=await import('../src/app.js');const search='a.b[c]\\(test)';const escaped=escapeSearch(search);assert.equal(escaped,'a\\.b\\[c\\]\\\\\\(test\\)');assert.ok(new RegExp(escaped,'i').test(search));assert.equal(new RegExp(escaped,'i').test('axbctest'),false)});
test('registration rejects a password longer than bcrypt byte limit',async()=>{const r=await request(app).post('/api/auth/register').send({name:'Test',email:'test@example.test',password:'é'.repeat(40)});assert.equal(r.status,400);assert.match(r.body.message,/72 UTF-8 bytes/)});

test('CSV export escapes quotes, newlines and spreadsheet formulas',async()=>{const {csvCell}=await import('../src/features/workspace.js');assert.equal(csvCell('Hello, "world"\nnext'),'"Hello, ""world""\nnext"');assert.equal(csvCell('=SUM(A1:A2)'), '"\'=SUM(A1:A2)"');assert.equal(csvCell('  @cmd'), '"\'  @cmd"');});
test('new private feature routes require a session',async()=>{for(const path of ['/api/followups','/api/analytics','/api/export/applications.csv','/api/applications/507f1f77bcf86cd799439011/activity']){const r=await request(app).get(path);assert.equal(r.status,401,path);}});
test('state-changing browser requests reject untrusted origins',async()=>{const r=await request(app).post('/api/auth/logout').set('Origin','https://untrusted.example');assert.equal(r.status,403);assert.match(r.body.message,/origin/i);});
