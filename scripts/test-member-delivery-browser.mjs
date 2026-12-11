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
function deliveryFixture({url}){
 if(!localStorage.getItem('__delivery-fixture'))localStorage.setItem('__delivery-fixture',JSON.stringify({teams:[{id:crypto.randomUUID(),name:'Tim A'},{id:crypto.randomUUID(),name:'Tim B'}],assignments:[],recipients:['zakat','qurban'].flatMap(program=>[{id:crypto.randomUUID(),name:'Penerima '+program,address:'Dusun Tutul, Tegalsari',program,planned_bags:12},{id:crypto.randomUUID(),name:'Penerima lainnya '+program,address:'Ambulu',program,planned_bags:null}]),history:[]}));
 const data=()=>JSON.parse(localStorage.getItem('__delivery-fixture')),save=d=>localStorage.setItem('__delivery-fixture',JSON.stringify(d)),current=()=>JSON.parse(localStorage.getItem('__accounts-fixture')).find(a=>a.user_id===localStorage.getItem('__accounts-current'));
 window.__rawAidReads=0;
 const oldFetch=window.fetch;
 window.fetch=async(input,init)=>{
  const address=new URL(typeof input==='string'?input:input.url||String(input),location.origin),route=address.pathname;
  if(address.href.startsWith(url)&&route.startsWith('/rest/v1/aid_'))window.__rawAidReads++;
  if(!address.href.startsWith(url)||!route.startsWith('/rest/v1/rpc/aid_'))return oldFetch(input,init);
  const d=data(),account=current(),body=JSON.parse(init?.body||'{}'),response=(value,status=200)=>Response.json(value,{status});
  if(!account)return response({message:'AID_FORBIDDEN'},403);
  if(localStorage.getItem('__delivery-missing'))return response({code:'PGRST202',message:'Function missing'},404);
  if(route.endsWith('/aid_delivery_team_settings'))return account.role==='super_admin'?response({teams:d.teams,members:JSON.parse(localStorage.getItem('__accounts-fixture')).filter(a=>a.role==='admin').map(a=>({user_id:a.user_id,name:a.display_name,active:a.active})),assignments:d.assignments}):response({message:'AID_FORBIDDEN'},403);
  if(route.endsWith('/aid_set_delivery_teams')){
   if(account.role!=='super_admin')return response({message:'AID_FORBIDDEN'},403);
   d.assignments=d.assignments.filter(a=>a.user_id!==body.p_user);d.assignments.push(...body.p_teams.map(team_id=>({user_id:body.p_user,team_id})));save(d);return response(null);
  }
  const year=Number(localStorage.getItem('__delivery-year-'+body.p_program)||2027),periodId='period-'+body.p_program+'-'+year;
  const allowed=d.teams.filter(t=>account.role==='super_admin'||d.assignments.some(a=>a.user_id===account.user_id&&a.team_id===t.id));
  if(route.endsWith('/aid_period_delivery_workspace')){
   const history=d.history.filter(h=>h.program===body.p_program&&(h.year||2027)===year&&allowed.some(t=>t.id===h.team_id));
   return response({period:{id:periodId,name:(body.p_program==="zakat"?"Zakat Ramadan ":"Qurban ")+year,program:body.p_program,active:true,year},teams:allowed.map(t=>{const delivered=history.filter(h=>h.team_id===t.id).reduce((n,h)=>n+h.quantity,0);return{...t,carried:year===2027?82:0,delivered,remaining:(year===2027?82:0)-delivered};}),recipients:allowed.length&&year===2027?d.recipients.filter(r=>r.program===body.p_program).map(r=>({...r,received:d.history.filter(h=>h.recipient_id===r.id).reduce((n,h)=>n+h.quantity,0)})):[],history:history.map(h=>({...h,team:d.teams.find(t=>t.id===h.team_id).name,recipient:d.recipients.find(r=>r.id===h.recipient_id).name,address:d.recipients.find(r=>r.id===h.recipient_id).address}))});
  }
  if(route.endsWith('/aid_period_record_team_delivery')){
   if(body.p_period!==periodId)return response({message:'AID_PERIOD_ARCHIVED'},400);
   if(!allowed.some(t=>t.id===body.p_team))return response({message:'AID_FORBIDDEN'},403);
   if(d.history.some(h=>h.id===body.p_request))return response(body.p_request);
   const delivered=d.history.filter(h=>h.program===body.p_program&&h.team_id===body.p_team).reduce((n,h)=>n+h.quantity,0);
   if(body.p_quantity>82-delivered)return response({message:'Sisa kantong tim tidak mencukupi'},400);
   d.history.push({id:body.p_request,year,program:body.p_program,team_id:body.p_team,recipient_id:body.p_recipient,quantity:body.p_quantity,notes:body.p_notes,created_at:new Date().toISOString()});save(d);return response(body.p_request);
  }
  throw Error('Unexpected delivery RPC blocked: '+route);
 };
}
const base=fs.readFileSync('scripts/test-submenu-images.mjs','utf8'),connect=new Function(base.slice(base.indexOf('async function connect'),base.indexOf('function crc32'))+';return connect')();
const version=await(await fetch('http://127.0.0.1:9223/json/version')).json(),browser=await connect(version.webSocketDebuggerUrl),{browserContextId}=await browser.send('Target.createBrowserContext');let client;
try{
 const {targetId}=await browser.send('Target.createTarget',{url:'about:blank',browserContextId}),targets=await(await fetch('http://127.0.0.1:9223/json/list')).json();client=await connect(targets.find(t=>t.id===targetId).webSocketDebuggerUrl);
 const {send}=client,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function ev(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 async function wait(expression){for(let i=0;i<200;i++){if(await ev('!!('+expression+')'))return;await pause(150);}throw Error('Timeout: '+expression+' '+await ev('document.body.innerText.slice(-700)'));}
 async function set(expression,value){await ev(`(()=>{const el=${expression};Object.getOwnPropertyDescriptor(el instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el instanceof HTMLSelectElement?'change':'input',{bubbles:true}));})()`);await pause(120);}
 async function clickText(selector,text){await ev(`[...document.querySelectorAll(${JSON.stringify(selector)})].find(el=>el.textContent.includes(${JSON.stringify(text)})).click()`);await pause(150);}
 async function login(identifier,password){await wait("document.querySelector('.bo-login form')");await set("document.querySelector('.bo-login input[autocomplete=username]')",identifier);await set("document.querySelector('.bo-login .bo-password-input')",password);await ev("document.querySelector('.bo-login form .bo-primary').click()");}
 await send('Page.enable');await send('Runtime.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+bootstrap.toString()+')('+JSON.stringify({url,seed})+');('+deliveryFixture.toString()+')('+JSON.stringify({url})+')'});await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:'http://localhost:3000/backoffice'});
 await login('owner@example.test','owner-password-123');await wait("document.querySelector('.bo-workspace')");await wait("(()=>{if(document.querySelector('.bo-workspace')?.dataset.panel==='users')return true;[...document.querySelectorAll('.bo-sidebar button')].find(el=>el.textContent.includes('Akun admin'))?.click();return false;})()");await wait("document.querySelector('.bo-user-team-assignment')");await ev("document.querySelector('.bo-user-team-assignment').open=true");const assignedTeam=await ev("JSON.parse(localStorage.getItem('__delivery-fixture')).teams[0].id");await set("document.querySelector('.bo-user-team-assignment select')",assignedTeam);await clickText('.bo-user-team-assignment button','Simpan penugasan');await wait("document.querySelector('.delivery-team-access .bo-feedback')?.textContent.includes('diperbarui')");
 console.log('PASS Super admin can assign an existing member to a team');
 await clickText('.bo-account button','Keluar');await login('legacy@example.test','legacy-password-123');await wait("document.querySelector('.delivery-team-card')");assert.equal(await ev("document.querySelectorAll('.delivery-team-card').length"),1);assert.ok(await ev("!document.body.innerText.includes('Penerimaan & stok')&&!document.body.innerText.includes('Tim & pengantar')&&!document.body.innerText.includes('Catat alokasi')&&!document.querySelector('.bo-sidebar')"));assert.equal(await ev('window.__rawAidReads'),0);
 assert.equal(await ev("document.querySelectorAll('.delivery-confirmation select').length"),0);assert.equal(await ev("document.querySelector('.delivery-form-heading>span').textContent"),'Tim A');
 await set("document.querySelector('.delivery-confirmation [role=combobox]')",'Tidak terdaftar');await wait("document.querySelector('.delivery-search-results')?.textContent.includes('Tidak ada penerima')");assert.ok(await ev("document.querySelector('.delivery-confirmation .bo-primary').disabled"));
 await set("document.querySelector('.delivery-confirmation [role=combobox]')",'Tutul');await wait("document.querySelectorAll('.delivery-search-results [role=option]').length===1");await ev("document.querySelector('.delivery-confirmation [role=combobox]').focus()");await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown'});await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter'});await wait("document.querySelector('.delivery-selected-recipient')");assert.ok(await ev("document.querySelector('.delivery-selected-recipient').textContent.includes('Penerima zakat')"));assert.equal(await ev("document.querySelector('.delivery-bags input').value"),'');
 assert.equal(await ev("document.querySelector('.delivery-bags input').type"),'text');await set("document.querySelector('.delivery-bags input')",'-1');assert.equal(await ev("document.querySelector('.delivery-bags input').value"),'');await set("document.querySelector('.delivery-bags input')",'1.5');assert.equal(await ev("document.querySelector('.delivery-bags input').value"),'');await set("document.querySelector('.delivery-bags input')",'0');assert.ok(await ev("document.querySelector('.delivery-confirmation .bo-primary').disabled"));await set("document.querySelector('.delivery-bags input')",'13');assert.ok(await ev("document.querySelector('.delivery-confirmation .bo-primary').disabled"));await set("document.querySelector('.delivery-bags input')",'12');await ev("document.querySelector('.delivery-bags input').focus()");await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowUp',code:'ArrowUp'});assert.equal(await ev("document.querySelector('.delivery-bags input').value"),'12');assert.ok(await ev("document.querySelector('.delivery-notes textarea').getBoundingClientRect().height<90"));
 await ev("document.querySelector('.delivery-confirmation .bo-primary').click();document.querySelector('.delivery-confirmation .bo-primary').click()");await wait("document.querySelector('[data-stat=remaining]')?.firstChild.textContent.trim()==='70'");assert.equal(await ev("document.querySelector('[data-stat=delivered]').firstChild.textContent.trim()"),'12');assert.equal(await ev("JSON.parse(localStorage.getItem('__delivery-fixture')).history.length"),1);assert.ok(await ev("document.querySelector('.delivery-workspace [role=status]')?.textContent.includes('berhasil disalurkan')"));
 console.log('PASS Automatic assigned team, searchable registered recipients, keyboard selection, typed positive whole bags and compact notes');
 console.log('PASS Member sees only delivery fields; 12 confirmed bags update 82 carried into 70 pending and 12 delivered');
 const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/member-delivery-desktop.png',Buffer.from(shot.data,'base64'));
 await ev("(()=>{const d=JSON.parse(localStorage.getItem('__delivery-fixture')),r=d.recipients.find(r=>r.program==='zakat'&&r.planned_bags===null);d.history.push({id:crypto.randomUUID(),program:'zakat',team_id:d.teams[0].id,recipient_id:r.id,quantity:3,notes:'',created_at:new Date().toISOString()});localStorage.setItem('__delivery-fixture',JSON.stringify(d));window.dispatchEvent(new Event('focus'));})()");await wait("document.querySelector('[data-stat=remaining]')?.firstChild.textContent.trim()==='67'");
 await clickText('.member-navigation a','Pengantaran qurban');await wait("location.pathname==='/panitia/stok/qurban'&&document.querySelector('.member-navigation [aria-current=page]')?.textContent.includes('qurban')");await wait("document.querySelector('[data-stat=remaining]')?.firstChild.textContent.trim()==='82'");await set("document.querySelector('.delivery-confirmation [role=combobox]')",'Penerima qurban');await wait("document.querySelector('.delivery-search-results [role=option]')");await ev("document.querySelector('.delivery-search-results [role=option]').click()");await set("document.querySelector('.delivery-bags input')",'5');await ev("document.querySelector('.delivery-confirmation .bo-primary').click()");await wait("document.querySelector('[data-stat=remaining]')?.firstChild.textContent.trim()==='77'");assert.equal(await ev("document.querySelector('[data-stat=delivered]').firstChild.textContent.trim()"),'5');
 console.log('PASS Focus refresh gets other confirmations and qurban uses its own global bag balance');
 for(const route of ['/panitia/stok/qurban','/panitia/stok/zakat','/panitia/stok']){await send('Page.navigate',{url:'http://localhost:3000'+route});await wait("document.querySelector('.delivery-team-card')");assert.ok(await ev("!document.body.innerText.includes('Penerimaan & stok')&&!document.querySelector('.aid-workspace')"));}
 for(const width of [1024,768,390,320]){await send('Emulation.setDeviceMetricsOverride',{width,height:980,deviceScaleFactor:1,mobile:true});await pause(200);await set("document.querySelector('.delivery-confirmation [role=combobox]')",'Ambulu');await wait("document.querySelector('.delivery-search-results [role=option]')");assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'Delivery overflow '+width);if(width<=600)assert.ok(await ev("(()=>{const links=document.querySelectorAll('.member-navigation a');return links[1].getBoundingClientRect().top>=links[0].getBoundingClientRect().bottom;})()"),'Program links should be separate rows on mobile');assert.ok(await ev("document.querySelector('.delivery-search-results').getBoundingClientRect().right<=innerWidth"));}
 const mobile=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/member-delivery-mobile.png',Buffer.from(mobile.data,'base64'));
 await ev("document.querySelector('.delivery-search-results [role=option]').click()");await set("document.querySelector('.delivery-bags input')",'1');await ev("localStorage.setItem('__delivery-year-zakat','2028');document.querySelector('.delivery-confirmation .bo-primary').click()");await wait("document.querySelector('.delivery-workspace [role=alert]')?.textContent.includes('Periode telah berubah')");await ev("window.dispatchEvent(new Event('focus'))");await wait("document.querySelector('.delivery-period-label')?.textContent.includes('2028')");assert.equal(await ev("document.querySelector('.delivery-confirmation [role=combobox]').value"),'');assert.equal(await ev("document.querySelector('[data-stat=remaining]').firstChild.textContent.trim()"),'0');assert.equal(await ev("document.querySelector('.delivery-bags input').value"),'');console.log('PASS Stale member form rejected; year refresh clears fields and exposes zero new-year balance');
 await ev("(()=>{const d=JSON.parse(localStorage.getItem('__delivery-fixture')),user_id=localStorage.getItem('__accounts-current');d.assignments=d.teams.map(t=>({user_id,team_id:t.id}));localStorage.setItem('__delivery-fixture',JSON.stringify(d));window.dispatchEvent(new Event('focus'));})()");await wait("document.body.innerText.includes('Penugasan tim perlu diperbarui')");assert.ok(await ev("!document.querySelector('.delivery-confirmation')"));
 await ev("(()=>{const d=JSON.parse(localStorage.getItem('__delivery-fixture'));d.assignments=[];localStorage.setItem('__delivery-fixture',JSON.stringify(d));window.dispatchEvent(new Event('focus'));})()");await wait("document.body.innerText.includes('Belum ada tim yang ditugaskan')");assert.ok(await ev("!document.querySelector('.delivery-confirmation')&&!document.querySelector('.delivery-team-card')"));
 await ev("localStorage.setItem('__delivery-missing','1');window.dispatchEvent(new Event('focus'))");await wait("document.querySelector('.delivery-workspace [role=alert]')?.textContent.includes('belum diaktifkan')");assert.equal(await ev('window.__rawAidReads'),0);assert.deepEqual(client.errors,[]);
 console.log('PASS Direct stock URLs remain delivery-only, revoked teams remove access, missing migration fails closed, and 320/390px layouts fit');
}catch(error){if(client){console.log(client.errors);const shot=await client.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/member-delivery-failure.png',Buffer.from(shot.data,'base64'));}throw error;}finally{client?.close();await browser.send('Target.disposeBrowserContext',{browserContextId});browser.close();}
