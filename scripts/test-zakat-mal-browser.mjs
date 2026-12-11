// Isolated preview and publication test; Supabase is fully mocked, no cloud writes.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), ts = require("typescript"), cache = new Map();
function source(file) { file = path.resolve(file); if (cache.has(file)) return cache.get(file).exports; const m = { exports: {} }; cache.set(file, m); new Function("require", "module", "exports", ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(p => p.startsWith(".") ? source(path.resolve(path.dirname(file), p + ".ts")) : require(p), m, m.exports); return m.exports; }
require("@next/env").loadEnvConfig(process.cwd(), true);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL; if (!url) throw Error("Configured public Supabase URL required; network requests to it are mocked.");
const seed = source("lib/cms/defaults.ts").freshSite();
function bootstrap({url,seed}){
 const owner='00000000-0000-4000-8000-000000000099',legacy='00000000-0000-4000-8000-000000000002';
 if(!localStorage.getItem('__accounts-fixture'))localStorage.setItem('__accounts-fixture',JSON.stringify([
  {user_id:owner,role:'super_admin',active:true,display_name:'Pengelola utama',email:'owner@example.test',username:'',authEmail:'owner@example.test',password:'owner-password-123'},
  {user_id:legacy,role:'admin',active:true,display_name:'Admin lama',email:'legacy@example.test',username:'',authEmail:'legacy@example.test',password:'legacy-password-123'}
 ]));
 const accounts=()=>JSON.parse(localStorage.getItem('__accounts-fixture'));
 const save=value=>localStorage.setItem('__accounts-fixture',JSON.stringify(value));
 const current=()=>accounts().find(a=>a.user_id===localStorage.getItem('__accounts-current'));
 const user=a=>({id:a.user_id,email:a.authEmail,role:'authenticated',aud:'authenticated',app_metadata:{},user_metadata:{}});
 const publicAccount=a=>{const{authEmail,password,...rest}=a;return{...rest,login_type:a.username?'username':'email',is_self:a.user_id===current()?.user_id};};
 const original=window.fetch;
 window.fetch=async(input,init)=>{
  const address=new URL(typeof input==='string'?input:input.url||String(input),location.origin),method=(init?.method||'GET').toUpperCase();
  const response=(value,status=200)=>Response.json(value,{status});
  if(address.origin===location.origin&&address.pathname==='/api/backoffice/users'){
   if(current()?.role!=='super_admin')return response({error:'Not authorized'},403);
   if(method==='GET')return response({users:accounts().map(publicAccount)});
   const body=JSON.parse(init.body);
   if(method==='POST'){
    const list=accounts(),username=body.username.trim().toLowerCase();
    if(list.some(a=>a.username===username))return response({error:'Username sudah digunakan. Pilih username lain.'},400);
    const account={user_id:crypto.randomUUID(),role:body.role,active:true,display_name:body.name,username,email:body.email||'',authEmail:username+'@accounts.masjid-nurul-iman.invalid',password:body.password};
    list.push(account);save(list);return response({user:publicAccount(account)},201);
   }
   if(method==='PATCH'){
    const list=accounts(),target=list.find(a=>a.user_id===body.user_id);
    if(!target||target.user_id===current().user_id)return response({error:'Invalid target'},400);
    if(body.action==='reset_password')target.password=body.password;else target.active=body.active;
    save(list);return response({ok:true});
   }
   throw Error('Unexpected local user operation blocked');
  }
  if(address.origin===location.origin&&address.pathname.startsWith('/api/backoffice/'))throw Error('Unexpected local backoffice request blocked: '+address.pathname);
  if(!address.href.startsWith(url))return original(input,init);
  const route=address.pathname;
  if(route==='/auth/v1/token'){
   const body=JSON.parse(init.body),account=accounts().find(a=>a.authEmail===body.email&&a.password===body.password);
   if(!account)return response({error:'invalid_grant',error_code:'invalid_credentials',msg:'Invalid login credentials'},400);
   localStorage.setItem('__accounts-current',account.user_id);
   const now=Math.floor(Date.now()/1000),token='eyJhbGciOiJIUzI1NiJ9.'+btoa(JSON.stringify({sub:account.user_id,role:'authenticated',aud:'authenticated',exp:now+3600})).replaceAll('=','').replaceAll('+','-').replaceAll('/','_')+'.test';
   return response({access_token:token,refresh_token:'test-refresh',token_type:'bearer',expires_in:3600,expires_at:now+3600,user:user(account)});
  }
  if(route==='/auth/v1/user')return current()?response(user(current())):response({msg:'No user'},401);
  if(route==='/auth/v1/logout'){localStorage.removeItem('__accounts-current');return new Response(null,{status:204});}
  if(route==='/rest/v1/rpc/aid_delivery_team_settings')return response({teams:[],members:accounts().filter(a=>a.role==='admin').map(a=>({user_id:a.user_id,name:a.display_name,active:a.active})),assignments:[]});
  if(route==='/rest/v1/rpc/aid_period_delivery_workspace')return response({period:{id:"period-active",name:"Zakat Ramadan 2027",program:"zakat",active:true,year:2027},teams:[],recipients:[],history:[]});
  if(route==='/rest/v1/cms_admins')return response(current()?publicAccount(current()):null);
  if(route==='/rest/v1/cms_sites'||route==='/rest/v1/cms_drafts')return response({id:'main',revision:0,document:seed});
  if(route==='/rest/v1/cms_versions'||route.startsWith('/storage/v1/object/list/')||(route.startsWith('/rest/v1/aid_')&&method==='GET'))return response([]);
  throw Error('Unexpected Supabase request blocked: '+route);
 };
}
﻿function periodFixture({url}){
 const key='__annual-fixture';
 const period=(program,year)=>({id:program+'-'+year,program,year,name:(program==='zakat'?'Zakat Ramadan ':'Qurban ')+year,active:year===2027,legacy:false,created_at:'2026-12-09T00:00:00Z'});
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({periods:['zakat','qurban'].flatMap(p=>[period(p,2026),period(p,2027)]),recipients:[{id:'r-old',period_id:'zakat-2026',program:'zakat',name:'Siti Lama',address:'Dusun Tutul',asnaf:'miskin',active:true,planned_bags:2,notes:''}],receipts:[{id:'s-old',period_id:'zakat-2026',program:'zakat',kind:'fitrah',label:'Beras 2026',prepared_bags:100,animal_count:0,created_at:'2026-01-01T00:00:00Z'}],allocations:[{id:'a-old',period_id:'zakat-2026',receipt_id:'s-old',team_id:'t',courier_id:'c',quantity:40,returned_quantity:0,closed:false}],deliveries:[{id:'d-old',period_id:'zakat-2026',allocation_id:'a-old',recipient_id:'r-old',quantity:2,notes:'Diterima 2026',created_at:'2026-01-01T00:00:00Z'}]}));
 const data=()=>JSON.parse(localStorage.getItem(key)),save=d=>localStorage.setItem(key,JSON.stringify(d)),old=window.fetch;
 window.__periodQueries=[];
 window.fetch=async(input,init)=>{
  const address=new URL(typeof input==='string'?input:input.url||String(input),location.origin),route=address.pathname,body=JSON.parse(init?.body||'{}');
  if(!address.href.startsWith(url)||!route.startsWith('/rest/v1/aid_')&&!route.startsWith('/rest/v1/rpc/aid_'))return old(input,init);
  const d=data(),response=(value,status=200)=>Response.json(value,{status}),name=route.split('/').pop();
  if(name==='aid_cash_public_summary')return response({received:0,available:0,inTransit:0,delivered:0,recipients:0});
  if(name==='aid_list_periods')return response(d.periods.filter(p=>p.program===body.p_program).sort((a,b)=>Number(b.active)-Number(a.active)||b.year-a.year));
  if(name==='aid_create_period'){
   if(d.periods.some(p=>p.program===body.p_program&&p.year===body.p_year))return response({message:'Periode tahun ini sudah ada'},400);
   d.periods.filter(p=>p.program===body.p_program).forEach(p=>p.active=false);const p=period(body.p_program,body.p_year);p.active=true;d.periods.push(p);save(d);return response(p.id);
  }
  if(name==='aid_activate_period'){const p=d.periods.find(p=>p.id===body.p_period);d.periods.filter(q=>q.program===p.program).forEach(q=>q.active=q.id===p.id);save(d);return response(null);}
  if(name==='aid_copy_period_recipients'){let inserted=0,skipped=0;for(const r of d.recipients.filter(r=>r.period_id===body.p_source)){if(d.recipients.some(q=>q.period_id===body.p_target&&q.name===r.name&&q.address===r.address))skipped++;else{d.recipients.push({...r,id:crypto.randomUUID(),period_id:body.p_target});inserted++;}}save(d);return response({inserted,skipped});}
  if(name==='aid_period_receive'){d.receipts.push({id:crypto.randomUUID(),period_id:body.p_period,program:body.p_program,kind:body.p_kind,label:body.p_label,prepared_bags:body.p_bags,animal_count:body.p_animals,created_at:new Date().toISOString()});save(d);return response(d.receipts.at(-1).id);}
  if(name==='aid_period_public_summary'){const p=d.periods.find(p=>p.program===body.p_program&&(body.p_period?p.id===body.p_period:p.active));const receipts=d.receipts.filter(r=>r.period_id===p.id),allocations=d.allocations.filter(a=>a.period_id===p.id),deliveries=d.deliveries.filter(v=>v.period_id===p.id);const prepared=receipts.reduce((n,r)=>n+r.prepared_bags,0),assigned=allocations.reduce((n,a)=>n+a.quantity,0),delivered=deliveries.reduce((n,v)=>n+v.quantity,0);return response({period:p,prepared,available:prepared-assigned,inTransit:assigned-delivered,delivered,recipients:new Set(deliveries.map(v=>v.recipient_id)).size,cows:0,goats:0});}
  if(route.startsWith('/rest/v1/rpc/'))throw Error('Unmocked annual RPC '+name);
  if(name==='aid_teams')return response([{id:'t',name:'Remas01',area:'Tutul',active:true}]);
  if(name==='aid_couriers')return response([{id:'c',name:'Petugas',team_id:'t',active:true}]);
  const pid=address.searchParams.get('period_id');if(!pid)throw Error('Unscoped private data query '+name);window.__periodQueries.push({table:name,period:pid});
  return response((d[name.replace('aid_','')]||[]).filter(r=>'eq.'+r.period_id===pid));
 };
}
function cashFixture({url}){
 const key='__cash-fixture';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({receipts:[],allocations:[],deliveries:[]}));
 const data=()=>JSON.parse(localStorage.getItem(key)),save=d=>localStorage.setItem(key,JSON.stringify(d)),annual=()=>JSON.parse(localStorage.getItem('__annual-fixture')),old=window.fetch;
 window.fetch=async(input,init)=>{
  const address=new URL(typeof input==='string'?input:input.url||String(input),location.origin),route=address.pathname,name=route.split('/').pop(),body=JSON.parse(init?.body||'{}'),method=(init?.method||'GET').toUpperCase();
  if(!address.href.startsWith(url))return old(input,init);
  const response=(value,status=200)=>Response.json(value,{status}),d=data(),year=annual(),period=year.periods.find(p=>p.program==='zakat'&&(body.p_period?p.id===body.p_period:p.active));
  if(name==='aid_recipients'&&['POST','PATCH'].includes(method)){
   if(method==='POST'){const r={id:crypto.randomUUID(),planned_bags:null,planned_amount:null,notes:'',created_at:new Date().toISOString(),...body};year.recipients.push(r);localStorage.setItem('__annual-fixture',JSON.stringify(year));return response({id:r.id});}
   const r=year.recipients.find(r=>'eq.'+r.id===address.searchParams.get('id')&&'eq.'+r.period_id===address.searchParams.get('period_id'));Object.assign(r,body);localStorage.setItem('__annual-fixture',JSON.stringify(year));return response({id:r.id});
  }
  if(!name.startsWith('aid_cash_'))return old(input,init);
  if(localStorage.getItem('__cash-missing'))return response({code:'PGRST205',message:'Missing cash table'},404);
  const receiptRemain=r=>r.amount-d.allocations.filter(a=>a.receipt_id===r.id).reduce((n,a)=>n+a.amount-a.returned_amount,0),allocationRemain=a=>a.amount-a.returned_amount-d.deliveries.filter(v=>v.allocation_id===a.id).reduce((n,v)=>n+v.amount,0);
  if(route.startsWith('/rest/v1/rpc/')){
   if(name==='aid_cash_public_summary'){const r=d.receipts.filter(r=>r.period_id===period.id),a=d.allocations.filter(a=>a.period_id===period.id),v=d.deliveries.filter(v=>v.period_id===period.id);return response({received:r.reduce((n,r)=>n+r.amount,0),available:r.reduce((n,r)=>n+receiptRemain(r),0),inTransit:a.reduce((n,a)=>n+allocationRemain(a),0),delivered:v.reduce((n,v)=>n+v.amount,0),recipients:new Set(v.map(v=>v.recipient_id)).size});}
   if(name==='aid_cash_delivery_workspace'){const a=d.allocations.filter(a=>a.period_id===period.id),v=d.deliveries.filter(v=>v.period_id===period.id),carried=a.reduce((n,a)=>n+a.amount-a.returned_amount,0),delivered=v.reduce((n,v)=>n+v.amount,0);return response({period,teams:[{id:'t',name:'Remas01',carried,delivered,remaining:carried-delivered}],recipients:year.recipients.filter(r=>r.period_id===period.id).map(r=>({...r,planned_bags:r.planned_amount??null,received:v.filter(v=>v.recipient_id===r.id).reduce((n,v)=>n+v.amount,0)})),history:v.map(v=>({...v,id:v.request_id,quantity:v.amount,recipient:year.recipients.find(r=>r.id===v.recipient_id).name,address:'Tutul',team_id:'t',team:'Remas01'}))});}
   if(name==='aid_cash_receive'){d.receipts.push({id:crypto.randomUUID(),period_id:body.p_period,label:body.p_label,donor:body.p_donor,amount:body.p_amount,created_at:new Date().toISOString()});save(d);return response(d.receipts.at(-1).id);}
   if(name==='aid_cash_allocate'){d.allocations.push({id:crypto.randomUUID(),period_id:body.p_period,receipt_id:body.p_receipt,team_id:body.p_team,courier_id:body.p_courier,amount:body.p_amount,returned_amount:0,closed:false,created_at:new Date().toISOString()});save(d);return response(d.allocations.at(-1).id);}
   if(name==='aid_cash_deliver'||name==='aid_cash_record_team_delivery'){
    if(d.deliveries.some(v=>v.request_id===body.p_request))return response(body.p_request);
    const a=d.allocations.find(a=>a.period_id===body.p_period&&(body.p_allocation?a.id===body.p_allocation:a.team_id===body.p_team));if(!a||body.p_amount>allocationRemain(a))return response({message:'Saldo tidak cukup'},400);
    d.deliveries.push({id:crypto.randomUUID(),period_id:body.p_period,allocation_id:a.id,recipient_id:body.p_recipient,amount:body.p_amount,notes:body.p_notes,request_id:body.p_request,created_at:new Date().toISOString()});save(d);return response(body.p_request);
   }
   throw Error('Unmocked cash RPC '+name);
  }
  const pid=address.searchParams.get('period_id');if(!pid)throw Error('Cash query missing period');return response((d[name.replace('aid_cash_','')]||[]).filter(r=>'eq.'+r.period_id===pid));
 };
}
const base=fs.readFileSync('scripts/test-submenu-images.mjs','utf8'),connect=new Function(base.slice(base.indexOf('async function connect'),base.indexOf('function crc32'))+';return connect')();
const version=await(await fetch('http://127.0.0.1:9223/json/version')).json(),browser=await connect(version.webSocketDebuggerUrl),{browserContextId}=await browser.send('Target.createBrowserContext');let client;
try{
 const {targetId}=await browser.send('Target.createTarget',{url:'about:blank',browserContextId}),targets=await(await fetch('http://127.0.0.1:9223/json/list')).json();client=await connect(targets.find(t=>t.id===targetId).webSocketDebuggerUrl);
 const {send}=client,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function ev(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 async function wait(expression){for(let i=0;i<180;i++){if(await ev('!!('+expression+')'))return;await pause(150);}throw Error('Timeout '+expression+' '+await ev('document.body.innerText.slice(-1000)'));}
 async function set(expression,value){await ev(`(()=>{const el=${expression};Object.getOwnPropertyDescriptor(el instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el instanceof HTMLSelectElement?'change':'input',{bubbles:true}));})()`);await pause(100);}
 async function click(selector,text){await ev(`(()=>{const el=[...document.querySelectorAll(${JSON.stringify(selector)})].find(el=>el.textContent.includes(${JSON.stringify(text)}));el.click();})()`);await pause(100);}
 async function login(user,password){await wait("document.querySelector('.bo-login form')");await set("document.querySelector('.bo-login input[autocomplete=username]')",user);await set("document.querySelector('.bo-login .bo-password-input')",password);await ev("document.querySelector('.bo-login .bo-primary').click()");}
 await send('Page.enable');await send('Runtime.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+bootstrap.toString()+')('+JSON.stringify({url,seed})+');('+periodFixture.toString()+')('+JSON.stringify({url})+');('+cashFixture.toString()+')('+JSON.stringify({url})+')'});await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:'http://localhost:3000/backoffice'});
 await login('owner@example.test','owner-password-123');await wait("document.querySelector('.bo-sidebar')");await click('.bo-sidebar button','Kontrol zakat');await wait("document.querySelector('.zakat-type-switch')");await click('.zakat-type-switch button','Zakat mal');await wait("document.querySelector('.cash-stats strong')?.textContent==='Rp 0'");assert.ok(await ev("!document.querySelector('.zakat-cash-workspace').textContent.includes('Kantong siap')"));
 const field=label=>`[...document.querySelectorAll('.zakat-cash-workspace label')].find(el=>el.textContent.includes(${JSON.stringify(label)})).querySelector('input')`;
 await set(field('Keterangan penerimaan'),'Mal dari donatur');await set("document.querySelector('.aid-money-input input')",'5000000');assert.equal(await ev("document.querySelector('.aid-money-input input').value"),'5.000.000');await set("document.querySelector('.aid-money-input input')",'-10');assert.equal(await ev("document.querySelector('.aid-money-input input').value"),'5.000.000');await click('.zakat-cash-workspace button','Simpan penerimaan');await wait("document.querySelector('.cash-stats strong')?.textContent==='Rp 5.000.000'");assert.equal(await ev("JSON.parse(localStorage.getItem('__cash-fixture')).receipts[0].amount"),5000000);console.log('PASS Cash receipt uses formatted whole rupiah, blocks negatives, stores exact money without bags');
 await click('.zakat-cash-workspace .aid-tabs button','Data penerima');await wait("document.querySelector('.zakat-cash-workspace form')");assert.ok(await ev("!document.querySelector('.zakat-import').textContent.includes('Opsional: jumlah kantong')"));await set(field('Nama penerima'),'Siti Mal');await set("document.querySelector('.zakat-cash-workspace form select')",'miskin');await ev("(()=>{const el=document.querySelector('.zakat-cash-workspace form textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,'Tutul');el.dispatchEvent(new Event('input',{bubbles:true}));})()");await set("document.querySelector('.zakat-cash-workspace .aid-money-input input')",'1000000');await click('.zakat-cash-workspace button','Simpan penerima');await wait("document.querySelector('.aid-recipients-table').textContent.includes('Rp 1.000.000')");assert.equal(await ev("JSON.parse(localStorage.getItem('__annual-fixture')).recipients.find(r=>r.name==='Siti Mal').planned_amount"),1000000);
 await click('.zakat-cash-workspace .aid-tabs button','Penyaluran');await wait("document.querySelector('.zakat-cash-workspace form select')");let ids=await ev("({r:JSON.parse(localStorage.getItem('__cash-fixture')).receipts[0].id,p:JSON.parse(localStorage.getItem('__annual-fixture')).recipients.find(r=>r.name==='Siti Mal').id})");await set("document.querySelectorAll('.zakat-cash-workspace .bo-two form')[0].querySelectorAll('select')[0]",ids.r);await set("document.querySelectorAll('.zakat-cash-workspace .bo-two form')[0].querySelectorAll('select')[1]",'t');await set("document.querySelectorAll('.zakat-cash-workspace .bo-two form')[0].querySelectorAll('select')[2]",'c');await set("document.querySelectorAll('.zakat-cash-workspace .aid-money-input input')[0]",'3000000');await click('.zakat-cash-workspace button','Catat alokasi dana');await wait("JSON.parse(localStorage.getItem('__cash-fixture')).allocations.length===1");const allocation=await ev("JSON.parse(localStorage.getItem('__cash-fixture')).allocations[0].id");await set("document.querySelectorAll('.zakat-cash-workspace .bo-two form')[1].querySelectorAll('select')[0]",allocation);await set("document.querySelectorAll('.zakat-cash-workspace .bo-two form')[1].querySelectorAll('select')[1]",ids.p);await set("document.querySelectorAll('.zakat-cash-workspace .aid-money-input input')[1]",'500000');await click('.zakat-cash-workspace button','Simpan penyerahan');await wait("JSON.parse(localStorage.getItem('__cash-fixture')).deliveries.length===1");await click('.zakat-cash-workspace .aid-tabs button','Data penerima');await wait("document.querySelector('.aid-recipient-delivery').textContent.includes('Rp 500.000')");console.log('PASS Allocation and confirmed receipt use money; independent planned cash and actual cash update in recipient table');
 const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/zakat-mal-desktop.png',Buffer.from(shot.data,'base64'));
 for(const width of [390,320]){await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:true});await pause(180);assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'Cash admin overflow '+width);}
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});await click('.bo-account button','Keluar');await login('legacy@example.test','legacy-password-123');await wait("document.querySelector('.zakat-type-switch')");await click('.zakat-type-switch button','Zakat mal');await wait("document.querySelector('.delivery-cash [data-stat=remaining]')?.textContent.includes('Rp 2.500.000')");await set("document.querySelector('.delivery-confirmation [role=combobox]')",'Siti Mal');await wait("document.querySelector('.delivery-search-results [role=option]')");await ev("document.querySelector('.delivery-search-results [role=option]').click()");await set("document.querySelector('.delivery-cash .aid-money-input input')",'500000');await ev("document.querySelector('.delivery-confirmation .bo-primary').click()");await wait("document.querySelector('.delivery-cash [data-stat=remaining]')?.textContent.includes('Rp 2.000.000')");assert.ok(await ev("document.querySelector('.delivery-cash [data-stat=delivered]').textContent.includes('Rp 1.000.000')"));assert.ok(await ev("!document.querySelector('.delivery-cash').textContent.includes('kantong')"));console.log('PASS Assigned member confirms rupiah; balance drops exactly and bag labels are absent');
 for(const width of [390,320]){await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:true});await pause(180);assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'Cash member overflow '+width);}const mobile=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/zakat-mal-mobile.png',Buffer.from(mobile.data,'base64'));
 await send('Page.navigate',{url:'http://localhost:3000/program/zakat'});await wait("document.querySelector('.aid-cash-public')?.textContent.includes('Rp 1.000.000')");assert.ok(await ev("document.querySelector('.aid-public-summary').textContent.includes('Zakat fitrah')&&!document.querySelector('.aid-public-summary').textContent.includes('Siti Mal')"));assert.deepEqual(client.errors,[]);console.log('PASS Public cash totals are separate from fitrah and omit personal data; desktop and mobile layouts fit');
}catch(error){if(client){console.log(client.errors);const shot=await client.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/zakat-mal-failure.png',Buffer.from(shot.data,'base64'));}throw error;}finally{client?.close();await browser.send('Target.disposeBrowserContext',{browserContextId});browser.close();}
