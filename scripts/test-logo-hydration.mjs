import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), ts = require("typescript"), cache = new Map();
function source(file) {
  file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;
  const compiledModule={exports:{}};cache.set(file,compiledModule);
  new Function("require","module","exports",ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(p=>p.startsWith(".")?source(path.resolve(path.dirname(file),p+".ts")):require(p),compiledModule,compiledModule.exports);
  return compiledModule.exports;
}
const fixture=source("lib/cms/defaults.ts").freshSite();
fixture.identity={...fixture.identity,name:"Masjid Pengujian Logo",tagline:"Identitas dari backoffice",footerLogoWhite:false,logoUrl:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jJ1sAAAAASUVORK5CYII="};
const initial=source("lib/cms/defaults.ts").freshSite(),{createSiteStore}=source("lib/cms/site-store.ts"),store=createSiteStore(initial);
let notifications=0;const unsubscribe=store.subscribe(()=>notifications++);
store.setDocument(fixture);
assert.equal(store.getServerSnapshot(),initial,"Late hydration must retain the server's original document");
assert.equal(store.getSnapshot(),fixture,"Hydrated components must receive the saved identity");
store.setDocument(fixture);assert.equal(notifications,1,"Identical snapshots must not trigger updates");
unsubscribe();store.setDocument(initial);assert.equal(notifications,1,"Unmounted listeners must be removed");
assert.equal(createSiteStore(initial).getSnapshot(),initial,"Provider instances must not share browser settings");
console.log("PASS Consistent server snapshot, cached updates, cleanup and provider isolation");
const targets=await(await fetch("http://localhost:9223/json/list")).json();const target=targets.find(t=>t.type==="page");assert.ok(target);
const socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>socket.addEventListener("open",r,{once:true}));
let id=0;const pending=new Map(),errors=[];
socket.addEventListener("message",({data})=>{const m=JSON.parse(data);if(m.id){const entry=pending.get(m.id);pending.delete(m.id);if(m.error)entry?.reject(Error(m.error.message));else entry?.resolve(m.result);}if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.method==="Runtime.consoleAPICalled"&&m.params.type==="error"){const message=m.params.args.map(a=>a.value||a.description||"").join(" ");if(/hydrat|server rendered|didn't match/i.test(message))errors.push(message);}});
function send(method,params={}){return new Promise((resolve,reject)=>{const current=++id;pending.set(current,{resolve,reject});socket.send(JSON.stringify({id:current,method,params}));});}
async function evaluate(expression){const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(expression){for(let i=0;i<150;i++){if(await evaluate(expression))return;await pause(100);}throw Error("Timed out: "+expression);}
await send("Page.enable");await send("Runtime.enable");await send("Network.enable");
await send("Page.addScriptToEvaluateOnNewDocument",{source:`if(location.origin==='http://localhost:3000'){localStorage.setItem('nurul-iman-cms-v1:published',${JSON.stringify(JSON.stringify({document:fixture,revision:1}))});sessionStorage.setItem('nurul-iman-cms-preview',${JSON.stringify(JSON.stringify(fixture))});}`});
const results=[];
for(const width of [1440,390]){
 await send("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<800});
 for(const route of ["/","/tentang/sejarah","/kontak","/kegiatan/galeri","/jadwal-salat","/backoffice/preview?path=%2Ftentang%2Fsejarah"]){
  errors.length=0;
  await send("Page.navigate",{url:"http://localhost:3000"+route});await wait("document.readyState==='complete'");
  await wait(`document.querySelector('.brand img')?.getAttribute('src')===${JSON.stringify(fixture.identity.logoUrl)}`);
  await pause(800);
  const result=await evaluate(`({logos:[...document.querySelectorAll('.brand')].map(el=>({name:el.getAttribute('aria-label'),className:el.className,src:el.querySelector('img')?.getAttribute('src')})),overlay:[...document.querySelectorAll('nextjs-portal')].map(p=>p.shadowRoot?.querySelector('[data-nextjs-dialog]')?.innerText).filter(Boolean)})`);
  const mismatches=result.logos.filter(l=>l.src!==fixture.identity.logoUrl||!l.className.includes("brand-logo-natural")||l.name!==fixture.identity.name+", beranda");
  results.push({route,width,logos:result.logos.length,errors:[...errors],overlay:result.overlay,mismatches});
  console.log(JSON.stringify({route,width,logos:result.logos.length,errors:errors.length,overlay:result.overlay.length,mismatches:mismatches.length}));
 }
}
assert.ok(results.every(r=>r.logos>0&&r.errors.length===0&&r.overlay.length===0&&r.mismatches.length===0),"Every logo must update without hydration errors");
// Preview messages must also update live identity without a full reload.
const updated={...fixture,identity:{...fixture.identity,name:"Masjid Pratinjau Baru",footerLogoWhite:true,logoUrl:"/logo-masjid-nurul-iman.png"}};
await evaluate(`window.postMessage({type:'cms-preview',document:${JSON.stringify(updated)}},location.origin)`);
await wait("document.querySelector('.brand')?.getAttribute('aria-label')==='Masjid Pratinjau Baru, beranda'");
assert.equal(await evaluate("document.querySelector('.brand').classList.contains('brand-logo-natural')"),false);
console.log("PASS Live preview switches logo and color setting");
console.log("PASS 12 logo hydration scenarios");
await send("Browser.close");socket.close();
