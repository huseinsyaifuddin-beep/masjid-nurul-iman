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
const base=fs.readFileSync('scripts/test-submenu-images.mjs','utf8'),connect=new Function(base.slice(base.indexOf('async function connect'),base.indexOf('function crc32'))+';return connect')();
const version=await(await fetch('http://127.0.0.1:9223/json/version')).json(),browser=await connect(version.webSocketDebuggerUrl),{browserContextId}=await browser.send('Target.createBrowserContext');let client;
try{
 const {targetId}=await browser.send('Target.createTarget',{url:'about:blank',browserContextId}),targets=await(await fetch('http://127.0.0.1:9223/json/list')).json();client=await connect(targets.find(t=>t.id===targetId).webSocketDebuggerUrl);
 const {send}=client,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function ev(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 async function wait(expression){for(let i=0;i<180;i++){if(await ev('!!('+expression+')'))return;await pause(150);}throw Error('Timeout '+expression+' '+await ev('document.body.innerText.slice(-1000)'));}
 async function set(expression,value){await ev(`(()=>{const el=${expression};Object.getOwnPropertyDescriptor(el instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el instanceof HTMLSelectElement?'change':'input',{bubbles:true}));})()`);await pause(100);}
 async function click(selector,text){await ev(`(()=>{const el=[...document.querySelectorAll(${JSON.stringify(selector)})].find(el=>el.textContent.includes(${JSON.stringify(text)}));if(el.closest("details"))el.closest("details").open=true;el.click();})()`);await pause(120);}

 await send('Page.enable');await send('Runtime.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+bootstrap.toString()+')('+JSON.stringify({url,seed})+');('+periodFixture.toString()+')('+JSON.stringify({url})+')'});await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:'http://localhost:3000/backoffice'});
 await wait("document.querySelector('.bo-login form')");await set("document.querySelector('.bo-login input[autocomplete=username]')",'owner@example.test');await set("document.querySelector('.bo-login .bo-password-input')",'owner-password-123');await ev("document.querySelector('.bo-login .bo-primary').click()");await wait("document.querySelector('.bo-sidebar')");await click('.bo-sidebar button','Kontrol zakat');await wait("document.querySelector('.aid-period-controls select')?.value==='zakat-2027'");await wait("document.querySelector('.bo-stats strong')?.textContent==='0'");
 assert.ok(await ev("document.querySelector('.aid-period-picker').getBoundingClientRect().height<110"),'Compact desktop period bar too tall');assert.ok(await ev("!document.querySelector('.aid-workspace>.bo-panel-heading')&&!document.querySelector('.aid-period-heading')"));await ev("document.querySelector('.aid-period-options summary').click()");assert.ok(await ev("document.querySelector('.aid-period-options').open"));await ev("document.querySelector('.aid-period-options summary').focus()");await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});assert.ok(await ev("!document.querySelector('.aid-period-options').open"));console.log('PASS Compact single-row period bar; duplicate headings removed; options keyboard accessible');const desktop=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/compact-periods-desktop.png',Buffer.from(desktop.data,'base64'));
 await set("document.querySelector('.aid-period-controls select')",'zakat-2026');await wait("document.querySelector('.bo-stats strong')?.textContent==='60'");assert.ok(await ev("document.querySelector('.aid-period-readonly').disabled"));await click('.aid-tabs button','Riwayat');await wait("document.querySelector('.aid-workspace').textContent.includes('Siti Lama')");assert.ok(await ev("document.querySelectorAll('.aid-period-readonly button:not(:disabled)').length===0"));console.log('PASS Archived stock and history visible while mutations disabled');
 await set("document.querySelector('.aid-period-controls select')",'zakat-2027');await click('.aid-period-buttons button','Salin penerima');await set("document.querySelector('.aid-period-form select')",'zakat-2026');await click('.aid-period-form button','Salin penerima');await wait("document.querySelector('.aid-period-picker .bo-feedback')?.textContent.includes('1 penerima disalin')");await click('.aid-tabs button','Data penerima');await wait("document.querySelector('.aid-recipients-table')||document.querySelector('.bo-data-table')");assert.ok(await ev("document.querySelector('.aid-workspace').textContent.includes('Siti Lama')"));assert.ok(await ev("[...document.querySelectorAll('.bo-stats strong')].every(v=>v.textContent==='0')"));console.log('PASS Recipient copy stays in target year with zero received and zero inherited stock');
 await click('.aid-period-buttons button','Periode baru');await set("document.querySelector('.aid-period-form input')",'2028');await click('.aid-period-form button','Buat & aktifkan');await wait("document.querySelector('.aid-period-controls select')?.value==='zakat-2028'");await wait("document.querySelector('.bo-stats strong')?.textContent==='0'");assert.ok(await ev("!JSON.parse(localStorage.getItem('__annual-fixture')).recipients.some(r=>r.period_id==='zakat-2028')"));console.log('PASS Creating year activates empty stocks and retains previous-year recipients');
 const fill=async(label,value)=>{const expression=`[...document.querySelectorAll('.aid-workspace label')].find(el=>el.textContent.includes(${JSON.stringify(label)})).querySelector('input')`;await set(expression,value);};await fill('Nama / keterangan','Beras baru');await fill('Kantong siap dibagikan','25');await click('.aid-workspace button','Simpan penerimaan');await wait("document.querySelector('.bo-stats strong')?.textContent==='25'");assert.equal(await ev("JSON.parse(localStorage.getItem('__annual-fixture')).receipts.find(r=>r.period_id==='zakat-2028').prepared_bags"),25);
 await set("document.querySelector('.aid-period-controls select')",'zakat-2026');await wait("document.querySelector('.bo-stats strong')?.textContent==='60'");await click('.aid-period-buttons button','Aktifkan periode ini');await wait("!document.querySelector('.aid-period-readonly').disabled");console.log('PASS New receipt uses chosen year; historical reactivation restores exact stock');
 for(const width of [390,320]){await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:true});await pause(200);assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'Annual controls overflow '+width);assert.ok(await ev("document.querySelector('.aid-period-controls select').getBoundingClientRect().right<=innerWidth"));await ev("document.querySelector('.aid-period-options summary').click()");assert.ok(await ev("(()=>{const r=document.querySelector('.aid-period-menu').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;})()"));await ev("document.querySelector('.aid-period-options summary').click()");}const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/annual-periods-mobile.png',Buffer.from(shot.data,'base64'));
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await click('.bo-sidebar button','Kontrol qurban');await wait("document.querySelector('.aid-period-controls select')?.value==='qurban-2027'");assert.ok(await ev("document.querySelector('.aid-workspace').textContent.includes('stok global')&&!document.querySelector('.aid-workspace').textContent.includes('Beras 2026')"));console.log('PASS Qurban period independent and annual controls fit 320/390px');
 await send('Page.navigate',{url:'http://localhost:3000/program/zakat'});await wait("document.querySelector('.aid-public-period select')");await wait("document.querySelector('.aid-public-summary article strong')?.textContent==='100'");await set("document.querySelector('.aid-public-period select')",'zakat-2028');await wait("document.querySelector('.aid-public-summary article strong')?.textContent==='25'");assert.ok(await ev("!document.querySelector('.aid-public-summary').textContent.includes('Siti Lama')"));assert.deepEqual(client.errors,[]);console.log('PASS Public historical selector updates correct-year totals without personal data');
}catch(error){if(client){console.log(client.errors);const shot=await client.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/annual-periods-failure.png',Buffer.from(shot.data,'base64'));}throw error;}finally{client?.close();await browser.send('Target.disposeBrowserContext',{browserContextId});browser.close();}
