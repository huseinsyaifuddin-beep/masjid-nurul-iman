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
const base=fs.readFileSync('scripts/test-submenu-images.mjs','utf8'),connect=new Function(base.slice(base.indexOf('async function connect'),base.indexOf('function crc32'))+';return connect')();
const version=await(await fetch('http://127.0.0.1:9223/json/version')).json(),browser=await connect(version.webSocketDebuggerUrl),{browserContextId}=await browser.send('Target.createBrowserContext');let client;
try{
 const {targetId}=await browser.send('Target.createTarget',{url:'about:blank',browserContextId}),targets=await(await fetch('http://127.0.0.1:9223/json/list')).json();client=await connect(targets.find(t=>t.id===targetId).webSocketDebuggerUrl);
 const {send}=client,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function ev(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 async function wait(expression){for(let i=0;i<200;i++){if(await ev('!!('+expression+')'))return;await pause(150);}throw Error('Timeout: '+expression+' '+await ev('document.body.innerText.slice(-700)'));}
 async function set(expression,value){await ev(`(()=>{const el=${expression};Object.getOwnPropertyDescriptor(el instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el instanceof HTMLSelectElement?'change':'input',{bubbles:true}));})()`);await pause(100);}
 async function clickText(selector,text){await ev(`[...document.querySelectorAll(${JSON.stringify(selector)})].find(el=>el.textContent.includes(${JSON.stringify(text)})).click()`);await pause(150);}
 async function create(name,username,password,role='admin',email=''){
  await set("document.querySelectorAll('.bo-user-create input')[0]",name);await set("document.querySelectorAll('.bo-user-create input')[1]",username);await set("document.querySelectorAll('.bo-user-create input')[2]",email);await set("document.querySelector('.bo-user-create select')",role);await set("document.querySelector('.bo-user-create .bo-password-input')",password);await ev("document.querySelector('.bo-user-create button.bo-primary').click()");
 }
 async function login(identifier,password){await wait("document.querySelector('.bo-login form')");await set("document.querySelector('.bo-login input[autocomplete=username]')",identifier);await set("document.querySelector('.bo-login .bo-password-input')",password);await ev("document.querySelector('.bo-login form .bo-primary').click()");}
 await send('Page.enable');await send('Runtime.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+bootstrap.toString()+')('+JSON.stringify({url,seed})+')'});await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:'http://localhost:3000/backoffice'});
 await login('owner@example.test','owner-password-123');await wait("document.querySelector('.bo-workspace')");await wait("(()=>{if(document.querySelector('.bo-workspace')?.dataset.panel==='users')return true;[...document.querySelectorAll('.bo-sidebar button')].find(el=>el.textContent.includes('Akun admin'))?.click();return false;})()");await wait("document.querySelectorAll('.bo-users tbody>tr').length===2");
 console.log('PASS Existing email owner login remains available');
 await create('Tim Remas','ReMas01','remas-password-123');await wait("document.querySelector('.bo-users .bo-feedback')?.textContent.includes('berhasil dibuat')");assert.ok(await ev("document.querySelector('.bo-users tbody').textContent.includes('Username: remas01')"));assert.ok(await ev("!document.body.innerText.includes('.invalid')"));assert.equal(await ev("JSON.parse(localStorage.getItem('__accounts-fixture')).find(a=>a.username==='remas01').email"),'');
 await create('Pengurus kedua','pengurus02','owner2-password-123','super_admin','kontak@example.test');await wait("document.querySelector('.bo-users tbody')?.textContent.includes('Username: pengurus02')");assert.equal(await ev("JSON.parse(localStorage.getItem('__accounts-fixture')).find(a=>a.username==='pengurus02').role"),'super_admin');assert.equal(await ev("localStorage.getItem('__accounts-current')"),'00000000-0000-4000-8000-000000000099');
 console.log('PASS Username admin needs no email; additional super admin can be created without replacing current session');
 await create('Duplikat','remas01','duplicate-password-123');await wait("document.querySelector('.bo-users [role=alert]')?.textContent.includes('Username sudah digunakan')");
 await ev("[...document.querySelectorAll('.bo-users tbody>tr')].find(r=>r.textContent.includes('Username: remas01')).querySelector('button:last-child').click()");await wait("document.querySelector('.bo-user-reset-row')");await set("document.querySelectorAll('.bo-user-reset-row input')[0]",'new-remas-password-456');await set("document.querySelectorAll('.bo-user-reset-row input')[1]",'not-the-same-password');assert.ok(await ev("document.querySelector('.bo-user-reset-row .bo-primary').disabled"));await set("document.querySelectorAll('.bo-user-reset-row input')[1]",'new-remas-password-456');await ev("document.querySelector('.bo-user-reset-row .bo-primary').click()");await wait("document.querySelector('.bo-users .bo-feedback')?.textContent.includes('berhasil diubah')");assert.equal(await ev("JSON.parse(localStorage.getItem('__accounts-fixture')).find(a=>a.username==='remas01').password"),'new-remas-password-456');
 assert.ok(await ev("![...document.querySelectorAll('.bo-users tbody tr')].find(r=>r.textContent.includes('Akun Anda')).querySelector('button')"));
 console.log('PASS Duplicate usernames show feedback; inline password reset validates confirmation and protects own account');
 const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/accounts-desktop.png',Buffer.from(shot.data,'base64'));
 for(const width of [390,320]){await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:true});await pause(200);assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'Account editor overflow '+width);}
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});await clickText('.bo-account button','Keluar');await wait("document.querySelector('.bo-login form')");await login('REMAS01','remas-password-123');await wait("document.querySelector('.bo-login [role=alert]')?.textContent.includes('tidak sesuai')");await login('REMAS01','new-remas-password-456');await wait("document.querySelector('.member-dashboard .bo-account')?.textContent.includes('Tim Remas')");assert.ok(await ev("!document.querySelector('.bo-sidebar')&&!document.body.innerText.includes('Buat akun pengurus')"));
 console.log('PASS Username login accepts case variations; old password stops working after reset; ordinary admins get member workspace');
 await clickText('.bo-account button','Keluar');await login('pengurus02','owner2-password-123');await wait("document.querySelector('.bo-workspace')");await clickText('.bo-sidebar button','Akun admin');await wait("document.querySelector('.bo-user-create')");assert.ok(await ev("document.querySelector('.bo-account').textContent.includes('Pengurus kedua')&&!document.querySelector('.bo-account').textContent.includes('.invalid')"));
 for(const width of [390,320]){await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:true});await pause(200);assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'Username owner overflow '+width);}
 assert.deepEqual(client.errors,[]);console.log('PASS New super admin logs in and manages accounts; desktop/mobile fit; no runtime or hydration errors; no real accounts changed');
}catch(error){if(client){console.log(client.errors);const shot=await client.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/accounts-failure.png',Buffer.from(shot.data,'base64'));}throw error;}finally{client?.close();await browser.send('Target.disposeBrowserContext',{browserContextId});browser.close();}
