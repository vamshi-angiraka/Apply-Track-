// These are UI integration tests with a mocked API, not database-backed end-to-end tests.
import React from 'react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {cleanup, render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import {App} from '../main.jsx';

const response=(data,status=200)=>Promise.resolve({ok:status<400,status,json:async()=>data});
afterEach(()=>{cleanup();vi.restoreAllMocks()});
beforeEach(()=>window.history.replaceState({},'', '/'));
describe('ApplyTrack UI',()=>{
 it('validates mismatched registration passwords without submitting',async()=>{
  const fetch=vi.fn(()=>response({success:false,message:'Not signed in'},401));vi.stubGlobal('fetch',fetch);
  const user=userEvent.setup();window.history.replaceState({},'','/register');render(<App/>);
  await user.type(screen.getByLabelText('Full name'),'Taylor Test');await user.type(screen.getByLabelText('Email address'),'taylor@example.com');await user.type(screen.getByLabelText('Password',{exact:true}),'password123');await user.type(screen.getByLabelText('Confirm password'),'different123');await user.click(screen.getByRole('button',{name:/create your account/i}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match');expect(fetch.mock.calls.filter(([path])=>path==='/api/auth/register')).toHaveLength(0);
 });
 it('redirects an unauthenticated user from a protected route',async()=>{
  vi.stubGlobal('fetch',vi.fn(()=>response({success:false,message:'Sign in'},401)));window.history.replaceState({},'','/applications');render(<App/>);expect(await screen.findByRole('heading',{name:'Good to see you again.'})).toBeVisible();
 });
 it('creates an application through the form and opens its details',async()=>{
  const account={id:'u1',name:'Taylor Test',email:'taylor@example.com'};let created;
  vi.stubGlobal('fetch',vi.fn((url,options)=>{
   if(url==='/api/auth/me')return response({data:account});
   if(url==='/api/applications'&&options.method==='POST'){created={...JSON.parse(options.body),_id:'a1',createdAt:new Date().toISOString()};return response({data:created},201)}
   if(url==='/api/applications/a1')return response({data:created});
   if(url==='/api/interviews?applicationId=a1')return response({data:[]});
   return response({message:'Unknown route'},404);
  }));
  const user=userEvent.setup();window.history.replaceState({},'','/applications/new');render(<App/>);
  await user.type(await screen.findByLabelText('Company *'),'Acme');await user.type(screen.getByLabelText('Role *'),'Designer');await user.click(screen.getByRole('button',{name:'Add application'}));
  expect(await screen.findByText('APPLICATION DETAILS')).toBeVisible();expect(created).toMatchObject({company:'Acme',role:'Designer',status:'Applied'});expect(await screen.findByText('No interviews yet')).toBeVisible();
 });
 it('keeps the edit form hidden if loading the application fails',async()=>{
  vi.stubGlobal('fetch',vi.fn(url=>url==='/api/auth/me'?response({data:{id:'u1',name:'Taylor',email:'t@example.com'}}):response({message:'Application not found'},404)));
  window.history.replaceState({},'','/applications/missing/edit');render(<App/>);expect(await screen.findByRole('alert')).toHaveTextContent('Application not found');expect(screen.queryByLabelText('Company *')).not.toBeInTheDocument();
 });
 it('filters applications and clears the filters',async()=>{
  const account={id:'u1',name:'Taylor',email:'t@example.com'};
  const item={_id:'a1',company:'Acme',role:'Designer',status:'Applied',workMode:'Remote',appliedAt:'2026-01-01'};
  vi.stubGlobal('fetch',vi.fn(url=>{
   if(url==='/api/auth/me')return response({data:account});
   if(url.startsWith('/api/applications')){const query=new URL(url,'http://localhost').searchParams;const matched=!query.get('search')||item.company.toLowerCase().includes(query.get('search').toLowerCase());const items=matched?[item]:[];return response({data:items,meta:{total:items.length,page:1,pages:1}})}
   return response({message:'Unknown'},404);
  }));
  const user=userEvent.setup();window.history.replaceState({},'','/applications');render(<App/>);expect(await screen.findByText('Designer')).toBeVisible();await user.type(screen.getByLabelText('Search company or role'),'zzz');expect(await screen.findByText('No matching applications')).toBeVisible();await user.click(screen.getByRole('button',{name:'Clear filters'}));expect(await screen.findByText('Designer')).toBeVisible();
 });
 it('adds an interview on an application detail page',async()=>{
  const account={id:'u1',name:'Taylor',email:'t@example.com'},item={_id:'a1',company:'Acme',role:'Designer',status:'Applied',appliedAt:'2026-01-01',createdAt:'2026-01-01'};let interview=null;
  vi.stubGlobal('fetch',vi.fn((url,options)=>{
   if(url==='/api/auth/me')return response({data:account});if(url==='/api/applications/a1')return response({data:item});
   if(url==='/api/applications/a1/interviews'&&options.method==='POST'){interview={...JSON.parse(options.body),_id:'i1'};return response({data:interview},201)}
   if(url==='/api/interviews?applicationId=a1')return response({data:interview?[interview]:[]});return response({message:'Unknown'},404);
  }));
  const user=userEvent.setup();window.history.replaceState({},'','/applications/a1');render(<App/>);await user.click(await screen.findByRole('button',{name:'Add interview'}));await user.type(screen.getByLabelText('Round / title *'),'Technical round');await user.type(screen.getByLabelText('Date & time *'),'2099-01-01T10:00');await user.click(screen.getByRole('button',{name:'Save interview'}));expect(await screen.findByText('Technical round')).toBeVisible();expect(interview.round).toBe('Technical round');
 });

 it('shows a retryable session error rather than redirecting during an outage',async()=>{
  vi.stubGlobal('fetch',vi.fn(()=>Promise.reject(new Error('offline'))));window.history.replaceState({},'','/dashboard');render(<App/>);
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to connect');expect(screen.getByRole('button',{name:'Try again'})).toBeVisible();expect(screen.queryByRole('heading',{name:'Good to see you again.'})).not.toBeInTheDocument();
 });
 it('renders database-derived analytics and empty denominators',async()=>{
  vi.stubGlobal('fetch',vi.fn(url=>url==='/api/auth/me'?response({data:{id:'u1',name:'Taylor',email:'t@example.com'}}):response({data:{total:0,counts:{},sources:{},modes:{},monthly:{},interviews:0,interviewedApplications:0,interviewedOffers:0}})));
  window.history.replaceState({},'','/analytics');render(<App/>);expect(await screen.findByRole('heading',{name:'Analytics'})).toBeVisible();expect(await screen.findByText('Offers ÷ applications')).toBeVisible();expect(screen.getAllByText('No data for this period yet.')).toHaveLength(4);
 });

 it('saves a pipeline status change through the API',async()=>{
  const account={id:'u1',name:'Taylor',email:'t@example.com'};let item={_id:'a1',company:'Acme',role:'Designer',status:'Applied',appliedAt:'2026-01-01'};
  const fetchMock=vi.fn((url,options)=>{
   if(url==='/api/auth/me')return response({data:account});
   if(url==='/api/applications/a1'&&options.method==='PATCH'){item={...item,...JSON.parse(options.body)};return response({data:item})}
   if(url.startsWith('/api/applications?'))return response({data:[item],meta:{total:1,page:1,pages:1}});
   return response({message:'Unknown'},404);
  });vi.stubGlobal('fetch',fetchMock);const user=userEvent.setup();window.history.replaceState({},'','/pipeline');render(<App/>);
  const select=await screen.findByLabelText('Change status for Designer at Acme');await user.selectOptions(select,'Interview');await waitFor(()=>expect(item.status).toBe('Interview'));expect(fetchMock.mock.calls.some(([url,options])=>url==='/api/applications/a1'&&options.method==='PATCH')).toBe(true);
 });
 it('creates a follow-up through the application page',async()=>{
  const account={id:'u1',name:'Taylor',email:'t@example.com'},item={_id:'a1',company:'Acme',role:'Designer',status:'Applied',appliedAt:'2026-01-01',createdAt:'2026-01-01'};let task;
  vi.stubGlobal('fetch',vi.fn((url,options)=>{
   if(url==='/api/auth/me')return response({data:account});if(url==='/api/applications/a1')return response({data:item});
   if(url==='/api/applications/a1/followups'&&options.method==='POST'){task=JSON.parse(options.body);return response({data:task},201)}
   if(url.startsWith('/api/applications/a1/activity')||url==='/api/interviews?applicationId=a1')return response({data:[]});return response({message:'Unknown'},404);
  }));const user=userEvent.setup();window.history.replaceState({},'','/applications/a1');render(<App/>);
  await user.click(await screen.findByRole('button',{name:'Add follow-up'}));await user.type(screen.getByLabelText('Task *'),'Send thank you');await user.type(screen.getByLabelText('Due date and time *'),'2099-01-01T10:00');await user.click(screen.getByRole('button',{name:'Save follow-up'}));await waitFor(()=>expect(task?.title).toBe('Send thank you'));
 });

});
