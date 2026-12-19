import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app,{User,Application,Interview} from '../src/app.js';
import { Activity, FollowUp } from '../src/features/workspace.js';
process.env.JWT_SECRET='integration-test-secret-with-32-or-more-characters';
const uri=process.env.TEST_MONGODB_URI;
after(async()=>{if(mongoose.connection.readyState) await mongoose.disconnect()});
test('database-backed account, ownership, application, interview and dashboard workflow',{skip:!uri},async()=>{
 await mongoose.connect(uri); const suffix=Date.now()+Math.random().toString(36).slice(2);const emails=[`a${suffix}@example.test`,`b${suffix}@example.test`];
 const a=request.agent(app),b=request.agent(app);let ids=[];
 try{
  for(const [agent,email] of [[a,emails[0]],[b,emails[1]]]){const r=await agent.post('/api/auth/register').send({name:'Test User',email,password:'password123'});assert.equal(r.status,201);ids.push(r.body.data.id)}
  assert.equal((await request(app).post('/api/auth/register').send({name:'Test',email:emails[0],password:'password123'})).status,409);
  assert.equal((await request(app).post('/api/auth/login').send({email:emails[0],password:'incorrect'})).status,401);
  const login=await request(app).post('/api/auth/login').send({email:emails[0],password:'password123'});assert.equal(login.status,200);
  let summary=await a.get('/api/dashboard/summary');assert.equal(summary.body.data.total,0);
  assert.equal((await a.post('/api/applications').send({company:'Co',role:'Role',status:'invalid',appliedAt:'2026-01-01'})).status,400);
  const created=await a.post('/api/applications').send({company:'Example Co',role:'Engineer',status:'Applied',appliedAt:'2026-01-01'});assert.equal(created.status,201);const id=created.body.data._id;
  assert.equal((await b.get('/api/applications/'+id)).status,404);assert.equal((await b.patch('/api/applications/'+id).send({role:'Stolen'})).status,404);assert.equal((await b.delete('/api/applications/'+id)).status,404);assert.equal((await b.post('/api/applications/'+id+'/interviews').send({round:'Call',scheduledAt:'2099-01-01T12:00:00Z'})).status,404);
  assert.equal((await a.get('/api/applications?search=example&status=Applied')).body.meta.total,1);assert.equal((await b.get('/api/applications')).body.meta.total,0);
  assert.equal((await a.patch('/api/applications/'+id).send({status:'Interview'})).body.data.status,'Interview');
  const interview=await a.post('/api/applications/'+id+'/interviews').send({round:'Call',scheduledAt:'2099-01-01T12:00:00Z'});assert.equal(interview.status,201);const iid=interview.body.data._id;
  assert.equal((await b.patch('/api/interviews/'+iid).send({round:'Other'})).status,404);assert.equal((await b.delete('/api/interviews/'+iid)).status,404);assert.equal((await b.get('/api/interviews')).body.data.length,0);
  assert.equal((await a.patch('/api/interviews/'+iid).send({round:'Screen'})).body.data.round,'Screen');assert.equal((await a.get('/api/interviews?upcoming=true')).body.data.length,1);
  summary=await a.get('/api/dashboard/summary');assert.equal(summary.body.data.total,1);assert.equal(summary.body.data.counts.Interview,1);assert.equal(summary.body.data.upcoming.length,1);
  const task=await a.post('/api/applications/'+id+'/followups').send({title:'Follow up',dueAt:'2099-01-01T12:00:00Z'});assert.equal(task.status,201);const taskId=task.body.data._id;assert.equal((await b.patch('/api/followups/'+taskId).send({completed:true})).status,404);assert.equal((await a.patch('/api/followups/'+taskId).send({completed:true})).body.data.completed,true);assert.ok((await a.get('/api/applications/'+id+'/activity')).body.data.length>=3);assert.equal((await b.get('/api/applications/'+id+'/activity')).status,404);const analytics=await a.get('/api/analytics');assert.equal(analytics.body.data.total,1);assert.equal(analytics.body.data.interviews,1);const csv=await a.get('/api/export/applications.csv');assert.match(csv.text,/Example Co/);assert.doesNotMatch((await b.get('/api/export/applications.csv')).text,/Example Co/);assert.equal((await a.delete('/api/followups/'+taskId)).status,200);assert.equal((await a.delete('/api/applications/'+id)).status,409);assert.equal((await a.delete('/api/interviews/'+iid)).status,200);assert.equal((await a.delete('/api/applications/'+id)).status,200);
  await a.post('/api/auth/logout');assert.equal((await a.get('/api/auth/me')).status,401);
 }finally{await Activity.deleteMany({userId:{$in:ids}});await FollowUp.deleteMany({userId:{$in:ids}});await Interview.deleteMany({userId:{$in:ids}});await Application.deleteMany({userId:{$in:ids}});await User.deleteMany({email:{$in:emails}})}
});
