// Run against local Next.js and a headless Chromium CDP endpoint on port 9223.
// A separate browser context keeps test drafts/publications out of the user's browser.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { deflateSync } from 'node:zlib';
import { randomFillSync } from 'node:crypto';

async function connect(url){
 const socket=new WebSocket(url);await new Promise(resolve=>socket.addEventListener('open',resolve,{once:true}));
 let id=0;const pending=new Map(),errors=[];
 const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});socket.send(JSON.stringify({id:key,method,params}));});
 socket.addEventListener('message',({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p?.reject(Error(m.error.message));else p?.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error'){const text=m.params.args.map(v=>v.value||v.description||'').join(' ');if(/hydrat|didn't match/i.test(text))errors.push(text);}if(m.method==='Page.javascriptDialogOpening')void send('Page.handleJavaScriptDialog',{accept:true});});
 return {send,errors,close:()=>socket.close()};
}
function crc32(bytes){let c=0xffffffff;for(const value of bytes){c^=value;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),n=Buffer.alloc(4),crc=Buffer.alloc(4);n.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([t,data])));return Buffer.concat([n,t,data,crc]);}
function photo(){const width=420,height=300,stride=width*3+1,raw=Buffer.alloc(stride*height);for(let y=0;y<height;y++)randomFillSync(raw,y*stride+1,width*3);const header=Buffer.alloc(13);header.writeUInt32BE(width);header.writeUInt32BE(height,4);header[8]=8;header[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);}
const version=await(await fetch('http://127.0.0.1:9223/json/version')).json(),browser=await connect(version.webSocketDebuggerUrl);
const {browserContextId}=await browser.send('Target.createBrowserContext');
const fixture=path.join(os.tmpdir(),`nurul-iman-submenu-${Date.now()}.png`);fs.writeFileSync(fixture,photo());
let client;
try{
 const {targetId}=await browser.send('Target.createTarget',{url:'about:blank',browserContextId});
 const targets=await(await fetch('http://127.0.0.1:9223/json/list')).json();client=await connect(targets.find(t=>t.id===targetId).webSocketDebuggerUrl);
 const {send}=client,pause=ms=>new Promise(r=>setTimeout(r,ms));
 async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
 async function wait(expression){for(let i=0;i<180;i++){if(await evaluate('!!('+expression+')'))return;await pause(150);}const debug=await evaluate("JSON.stringify({panel:document.querySelector('.bo-workspace')?.dataset.panel,frame:document.querySelector('.ve iframe')?.getAttribute('src'),frameText:document.querySelector('.ve iframe')?.contentDocument?.body.innerText.slice(0,500),notice:document.querySelector('.bo-feedback')?.textContent})");throw Error('Timeout: '+expression+' '+debug);}
 async function click(selector){await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);await pause(120);}
 async function change(selector,value){await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(e instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event(e instanceof HTMLSelectElement?'change':'input',{bubbles:true}));})()`);await pause(150);}
 const frame="document.querySelector('.ve iframe')?.contentDocument";
 async function openPage(route,selector){await change('.ve-page-picker select',route);await wait(`(${frame})?.querySelector(${JSON.stringify(selector)})&&!document.querySelector('.ve-loading')`);await pause(450);}
 async function selectImage(selector){await evaluate(`(${frame}).querySelector(${JSON.stringify(selector)}).click()`);await wait("document.querySelector('.ve-properties .bo-image-field')");}
 async function apply(){await click('.ve-property-actions .bo-primary');await wait("!document.querySelector('.ve-properties')");await pause(200);}
 await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'http://localhost:3000/backoffice'});await wait("document.querySelector('.bo-sidebar')");await pause(1200);
 assert.ok(await evaluate("document.querySelector('.bo-local-notice')?.textContent.includes('mode lokal')"),'This test must only run in local mode');
 await wait("(()=>{if(document.querySelector('.bo-workspace')?.dataset.panel==='content')return true;[...document.querySelectorAll('.bo-sidebar button')].find(b=>b.textContent.includes('Isi submenu'))?.click();return false;})()");await wait(`(${frame})?.querySelector('.history-photo-main')`);await pause(500);await selectImage('.history-photo-main');
 const root=await send('DOM.getDocument'),{nodeId}=await send('DOM.querySelector',{nodeId:root.root.nodeId,selector:'.ve-properties input[type=file]'});
 await send('DOM.setFileInputFiles',{nodeId,files:[fixture]});await wait("document.querySelector('.bo-crop-stage img')?.naturalWidth===420");await click('.bo-crop-dialog>footer .bo-primary');await wait("!document.querySelector('.bo-crop-dialog')");
 const uploaded=await evaluate("document.querySelector('.ve-properties .bo-image-preview img').getAttribute('src')");assert.ok(uploaded.length>10000,'Use a real photo larger than the old text limit');
 await apply();await wait(`(${frame}).querySelector('.history-photo-main').style.backgroundImage.includes('data:image/')`);
 console.log('PASS Laptop photo larger than 10 KB applies to the real history preview');

 await openPage('/tentang/fasilitas','.facility-feature-photo');await selectImage('.facility-feature-photo');
 const mediaId=await evaluate("document.querySelector('.bo-image-actions select').options[1].value");await change('.bo-image-actions select',mediaId);await apply();await wait(`(${frame}).querySelector('.facility-feature-photo').style.backgroundImage.includes('data:image/')`);
 console.log('PASS Choosing an uploaded photo from the media library updates another submenu');

 await openPage('/kegiatan','.agenda-page');await evaluate("[...document.querySelectorAll('.ve-context-bar button')].find(b=>b.textContent.includes('Daftar kegiatan')).click()");await wait("document.querySelector('.ve-collection')");await click('.ve-record-actions button');await wait("document.querySelector('.ve-properties .bo-image-field')");await change('.bo-image-actions select',mediaId);await apply();await click('.ve-collection>header>button');
 console.log('PASS Agenda poster changes apply through the record editor');

 // Invalid images must stay in the panel with a useful error rather than disappearing.
 await openPage('/tentang/sejarah','.history-photo-main');await selectImage('.history-photo-main');await change('.ve-properties .bo-image-field .bo-field input','javascript:alert(1)');await click('.ve-property-actions .bo-primary');await wait("document.querySelector('.ve-properties [role=alert]')?.textContent.includes('belum diterapkan')");await click('.ve-property-heading button');
 console.log('PASS Failed image validation is visible beside the selected field');

 await evaluate("[...document.querySelectorAll('.bo-toolbar-actions button')].find(b=>b.textContent.trim()==='Simpan draf').click()");await wait("document.querySelector('.bo-feedback')?.textContent.includes('Draf tersimpan')");
 const draft=await evaluate("JSON.parse(localStorage.getItem('nurul-iman-cms-v1:draft')).document");assert.equal(draft.content.history.mainPhotoUrl,uploaded);assert.equal(draft.content.facilities.photoUrl,uploaded);assert.equal(draft.content.agenda[0].poster,uploaded);assert.equal(await evaluate("localStorage.getItem('nurul-iman-cms-v1:published')"),null);
 await send('Page.navigate',{url:'http://localhost:3000/backoffice'});await wait("document.querySelector('.bo-sidebar')");await pause(1200);await evaluate("[...document.querySelectorAll('.bo-sidebar button')].find(b=>b.textContent.includes('Isi submenu')).click()");await wait(`(${frame})?.querySelector('.history-photo-main')?.style.backgroundImage.includes('data:image/')`);
 console.log('PASS Reload restores saved images while draft changes stay private');
 await evaluate("[...document.querySelectorAll('.bo-toolbar-actions button')].find(b=>b.textContent.includes('Terbitkan')).click()");await wait("document.querySelector('.bo-feedback')?.textContent.includes('Perubahan diterapkan')");
 for(const [route,selector] of [['/tentang/sejarah','.history-photo-main'],['/tentang/fasilitas','.facility-feature-photo']]){await send('Page.navigate',{url:'http://localhost:3000'+route});await wait(`document.querySelector(${JSON.stringify(selector)})?.style.backgroundImage.includes('data:image/')`);assert.ok(await evaluate(`document.querySelector(${JSON.stringify(selector)}).style.backgroundImage.includes(${JSON.stringify(uploaded)})`));}
 console.log('PASS Published images are visible on public submenu pages');
 assert.deepEqual(client.errors,[]);console.log('PASS No runtime or hydration errors');
}finally{client?.close();await browser.send('Target.disposeBrowserContext',{browserContextId});browser.close();fs.unlinkSync(fixture);}
