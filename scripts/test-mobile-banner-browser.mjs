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
function bootstrap({ url, seed }) {
  const id = "00000000-0000-4000-8000-000000000099", now = Math.floor(Date.now() / 1000), token = "eyJhbGciOiJIUzI1NiJ9." + btoa(JSON.stringify({ sub: id, role: "authenticated", aud: "authenticated", exp: now + 3600 })).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_") + ".test";
  const user = { id, email: "preview-test@example.test", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
  localStorage.setItem("sb-" + new URL(url).hostname.split(".")[0] + "-auth-token", JSON.stringify({ access_token: token, refresh_token: "test-refresh", token_type: "bearer", expires_in: 3600, expires_at: now + 3600, user }));
  const original = window.fetch;
  window.fetch = async (input, init) => {
    const address = typeof input === "string" ? input : input.url || String(input); if (!address.startsWith(url)) return original(input, init);
    const route = new URL(address).pathname, response = data => Response.json(data);
    if (route.startsWith('/storage/v1/object/cms-media/')) { const file=init.body instanceof FormData?[...init.body.values()].find(value=>value instanceof Blob):init.body;const image=await createImageBitmap(file);localStorage.setItem('__banner-upload',JSON.stringify({width:image.width,height:image.height}));image.close();return response({Key:'test'}); }
    if (route === "/auth/v1/user") return response(user);
    if (route === "/rest/v1/cms_admins") return response({ user_id: id, role: "super_admin", active: true, display_name: "Pengujian", email: user.email });
    if (route === "/rest/v1/cms_sites") return response({ id: "main", revision: 0, document: JSON.parse(localStorage.getItem("__ticker-public") || "null") || seed });
    if (route === "/rest/v1/cms_drafts") return response({ id: "main", revision: 0, document: JSON.parse(localStorage.getItem("__ticker-draft") || "null") || seed });
    if (route === "/rest/v1/cms_versions" || route.startsWith("/storage/v1/object/list/")) return response([]);
    if (route === "/rest/v1/rpc/cms_save_draft" || route === "/rest/v1/rpc/cms_publish") { const body = JSON.parse(init.body); localStorage.setItem(route.endsWith("cms_publish") ? "__ticker-public" : "__ticker-draft", JSON.stringify(body.p_document)); return response(1); }
    throw Error("Unexpected Supabase call blocked: " + route);
  };
}
const base=fs.readFileSync('scripts/test-submenu-images.mjs','utf8'),connect=new Function(base.slice(base.indexOf('async function connect'),base.indexOf('function crc32'))+';return connect')();
const version=await(await fetch('http://127.0.0.1:9223/json/version')).json(),browser=await connect(version.webSocketDebuggerUrl),{browserContextId}=await browser.send('Target.createBrowserContext');let client;
try{
 const {targetId}=await browser.send('Target.createTarget',{url:'about:blank',browserContextId}),targets=await(await fetch('http://127.0.0.1:9223/json/list')).json();client=await connect(targets.find(t=>t.id===targetId).webSocketDebuggerUrl);
 const {send}=client,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms)),frame="document.querySelector('.ve iframe')?.contentDocument";
 async function ev(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 async function wait(expression){for(let i=0;i<200;i++){if(await ev('!!('+expression+')'))return;await pause(150);}throw Error('Timeout: '+expression+' '+await ev("document.querySelector('.bo-feedback')?.textContent||document.body.innerText.slice(-500)"));}
 async function clickText(selector,text){await ev(`[...document.querySelectorAll(${JSON.stringify(selector)})].find(el=>el.textContent.includes(${JSON.stringify(text)})).click()`);await pause(180);}
 async function field(label,value){await ev(`(()=>{const el=[...document.querySelectorAll('.he-settings label')].find(el=>el.querySelector(':scope>span')?.childNodes[0]?.textContent.trim()===${JSON.stringify(label)}).querySelector('input,textarea,select');Object.getOwnPropertyDescriptor(el instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el instanceof HTMLSelectElement?'change':'input',{bubbles:true}));})()`);await pause(250);}
 async function openHome(){await wait("(()=>{if(document.querySelector('.bo-workspace')?.dataset.panel==='home')return true;[...document.querySelectorAll('.bo-sidebar button')].find(el=>el.textContent.includes('Beranda & navbar'))?.click();return false;})()");await wait(`(${frame})?.querySelector('.cms-home .service-card')&&(${frame}).documentElement.classList.contains('cms-visual-edit')`);await pause(500);}
 async function mobile(){await clickText('.he-banner-devices button','Mobile');await wait(`(${frame})?.defaultView.innerWidth===390`);await pause(350);}
 async function square(){return ev(`(()=>{const d=${frame},r=d.querySelector('.hero-slides').getBoundingClientRect();return{width:r.width,height:r.height,fit:d.defaultView.getComputedStyle(d.querySelector('.hero-slide.is-visible')).backgroundSize}})()`);}
 await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+bootstrap.toString()+')('+JSON.stringify({url,seed})+')'});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:'http://localhost:3000/backoffice'});await openHome();await clickText('.he-tabs button','Banner & slide');await mobile();
 let size=await square();assert.ok(Math.abs(size.width-size.height)<1,JSON.stringify(size));assert.equal(size.fit,'contain');
 assert.equal(await ev("document.querySelector('.ve-screen [aria-label=\"Tampilan ponsel\"]').getAttribute('aria-pressed')"),'true');
 console.log('PASS Mobile editor automatically opens a square phone preview; old desktop poster remains intact');
 const root=await send('DOM.getDocument'),{nodeId}=await send('DOM.querySelector',{nodeId:root.root.nodeId,selector:'.he-banner-image-editor input[type=file]'});
 await send('DOM.setFileInputFiles',{nodeId,files:[path.resolve('public/logo-masjid-nurul-iman.png')]});await wait("document.querySelector('.bo-crop-stage img')?.naturalWidth>0");
 const crop=await ev("(()=>{const r=document.querySelector('.bo-crop-stage').getBoundingClientRect();return{width:r.width,height:r.height}})()");assert.ok(Math.abs(crop.width-crop.height)<1);
 await clickText('.bo-crop-dialog>footer .bo-primary','Gunakan');await wait("!document.querySelector('.bo-crop-dialog')");assert.deepEqual(await ev("JSON.parse(localStorage.getItem('__banner-upload'))"),{width:1080,height:1080});
 console.log('PASS Laptop upload offers square cropping and exports a 1080 by 1080 mobile image');
 await field('URL atau path gambar','/logo-masjid-nurul-iman.png');await field('Cara gambar mobile ditampilkan','cover');await field('Posisi gambar mobile kiri–kanan','25');await field('Posisi gambar mobile atas–bawah','70');
 await wait(`(${frame}).defaultView.getComputedStyle((${frame}).querySelector('.hero-slide.is-visible')).backgroundPosition==='25% 70%'`);assert.equal((await square()).fit,'cover');
 assert.ok(await ev(`(${frame}).defaultView.getComputedStyle((${frame}).querySelector('.hero-slide.is-visible')).backgroundImage.includes('logo-masjid')`));
 await clickText('.he-banner-image-editor .bo-toggle','Poster mobile');await field('Lapisan penutup khusus mobile','0.2');
 await wait(`(${frame}).defaultView.getComputedStyle((${frame}).querySelector('.hero-shade')).opacity==='0.2'`);assert.notEqual(await ev(`(${frame}).defaultView.getComputedStyle((${frame}).querySelector('.hero-copy')).display`),'none');
 await clickText('.he-banner-devices button','Desktop');await wait(`(${frame}).defaultView.innerWidth===1280`);await pause(300);
 assert.equal(await ev(`(${frame}).defaultView.getComputedStyle((${frame}).querySelector('.hero-copy')).display`),'none');assert.ok(await ev(`!(${frame}).defaultView.getComputedStyle((${frame}).querySelector('.hero-slide.is-visible')).backgroundImage.includes('logo-masjid')`));
 assert.equal(await ev(`(${frame}).querySelector('.hero').getBoundingClientRect().height`),548);
 await mobile();await clickText('.he-banner-image-editor .bo-toggle','Poster mobile');await wait(`!(${frame}).querySelector('.hero-copy')||(${frame}).defaultView.getComputedStyle((${frame}).querySelector('.hero-copy')).display==='none'`);
 console.log('PASS Mobile image, position, fill and shade update independently; desktop image and height stay unchanged');
 await clickText('.bo-toolbar-actions button','Simpan draf');await wait("document.querySelector('.bo-feedback')?.textContent.includes('Draf tersimpan')");
 assert.equal(await ev("JSON.parse(localStorage.getItem('__ticker-draft')).home.slides[0].mobileImage"),'/logo-masjid-nurul-iman.png');assert.equal(await ev("localStorage.getItem('__ticker-public')"),null);
 await send('Page.reload');await openHome();await clickText('.he-tabs button','Banner & slide');await mobile();assert.equal((await square()).fit,'cover');assert.equal(await ev("document.querySelector('.he-banner-image-editor .bo-field input:not([type=range])').value"),'/logo-masjid-nurul-iman.png');
 const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/mobile-banner-editor.png',Buffer.from(shot.data,'base64'));
 await clickText('.bo-toolbar-actions button','Terbitkan');await wait("document.querySelector('.bo-feedback')?.textContent.includes('diterbitkan')");
 await send('Page.navigate',{url:'http://localhost:3000/'});await wait("document.querySelector('.hero-slide')?.style.getPropertyValue('--slide-mobile-image').includes('logo-masjid')");
 await ev("document.querySelector('.hero-carousel').dispatchEvent(new PointerEvent('pointerover',{bubbles:true}))");
 for(const width of [320,360,390,430,768]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:true});await pause(250);
  const result=await ev("(()=>{const area=document.querySelector('.hero-slides').getBoundingClientRect(),actions=document.querySelector('.hero-actions-fixed').getBoundingClientRect(),card=document.querySelector('.countdown-card').getBoundingClientRect(),hit=document.querySelector('.hero-side-zone').getBoundingClientRect(),dots=document.querySelector('.hero-pagination').getBoundingClientRect();return{width:area.width,height:area.height,overflow:document.documentElement.scrollWidth>innerWidth,actionsBelow:actions.top>=area.bottom,cardBelow:card.top>=actions.bottom,hitHeight:hit.height,dotsInside:dots.top>=area.top&&dots.bottom<=area.bottom}})()");
  assert.ok(Math.abs(result.width-result.height)<1,JSON.stringify(result));assert.equal(result.overflow,false);assert.equal(result.actionsBelow,true);assert.equal(result.cardBelow,true);assert.ok(Math.abs(result.hitHeight-result.height)<1);assert.equal(result.dotsInside,true);
 }
 await ev("document.querySelector('.hero-slide-next').click()");await pause(1100);assert.equal(await ev("document.querySelector('.hero-pagination [aria-current=true]').getAttribute('aria-label').startsWith('Slide 2:')"),true);
 assert.deepEqual(client.errors,[]);console.log('PASS Saved mobile settings survive reload and publication; square banners and controls fit 320 to 768px with no runtime errors');
}catch(error){if(client){const shot=await client.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('.test-tools/mobile-banner-failure.png',Buffer.from(shot.data,'base64'));console.log(client.errors);}throw error;}finally{client?.close();await browser.send('Target.disposeBrowserContext',{browserContextId});browser.close();}
