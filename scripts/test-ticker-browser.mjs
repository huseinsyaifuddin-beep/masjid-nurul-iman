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
    if (route === "/auth/v1/user") return response(user);
    if (route === "/rest/v1/cms_admins") return response({ user_id: id, role: "super_admin", active: true, display_name: "Pengujian", email: user.email });
    if (route === "/rest/v1/cms_sites") return response({ id: "main", revision: 0, document: JSON.parse(localStorage.getItem("__ticker-public") || "null") || seed });
    if (route === "/rest/v1/cms_drafts") return response({ id: "main", revision: 0, document: JSON.parse(localStorage.getItem("__ticker-draft") || "null") || seed });
    if (route === "/rest/v1/cms_versions" || route.startsWith("/storage/v1/object/list/")) return response([]);
    if (route === "/rest/v1/rpc/cms_save_draft" || route === "/rest/v1/rpc/cms_publish") { const body = JSON.parse(init.body); localStorage.setItem(route.endsWith("cms_publish") ? "__ticker-public" : "__ticker-draft", JSON.stringify(body.p_document)); return response(1); }
    throw Error("Unexpected Supabase call blocked: " + route);
  };
}
const base = fs.readFileSync("scripts/test-submenu-images.mjs", "utf8"), connect = new Function(base.slice(base.indexOf("async function connect"), base.indexOf("function crc32")) + ";return connect")();
const version = await (await fetch("http://127.0.0.1:9223/json/version")).json(), browser = await connect(version.webSocketDebuggerUrl), { browserContextId } = await browser.send("Target.createBrowserContext"); let client;
try {
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId }), targets = await (await fetch("http://127.0.0.1:9223/json/list")).json(); client = await connect(targets.find(t => t.id === targetId).webSocketDebuggerUrl);
  const { send } = client, pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const ev = async expression => { const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  async function wait(expression) { for (let i = 0; i < 200; i++) { if (await ev("!!(" + expression + ")")) return; await pause(150); } throw Error("Timeout: " + expression + " " + await ev("document.querySelector('.bo-error')?.textContent||document.body.innerText.slice(-500)")); }
  async function input(selector, value) { await ev(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));})()`); await pause(100); }
  async function clickText(selector, text) { await ev(`[...document.querySelectorAll(${JSON.stringify(selector)})].find(el=>el.textContent.includes(${JSON.stringify(text)})).click()`); await pause(150); }
  await send("Page.enable"); await send("Runtime.enable"); await send("Page.addScriptToEvaluateOnNewDocument", { source: "(" + bootstrap.toString() + ")(" + JSON.stringify({ url, seed }) + ")" });
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1050, deviceScaleFactor: 1, mobile: false }); await send("Page.navigate", { url: "http://localhost:3000/backoffice" });
  await wait("(()=>{if(document.querySelector('.bo-workspace')?.dataset.panel==='ticker')return true;[...document.querySelectorAll('.bo-sidebar button')].find(el=>el.textContent.includes('Teks berjalan'))?.click();return false;})()");
  await wait("document.querySelector('.bo-ticker-message textarea')");
  await input(".bo-ticker-message textarea", "Pengumuman jamaah: kajian Ahad pagi."); await input(".bo-ticker-message input:not([type=checkbox])", "Pengurus Masjid Nurul Iman");
  await wait("document.querySelector('.bo-ticker-preview').textContent.includes('Pengumuman jamaah: kajian Ahad pagi.')");
  await input(".bo-ticker-speed input", "60"); assert.equal(await ev("document.querySelector('.bo-ticker-preview .ticker-track').style.animationDuration"), "60s");
  await clickText(".bo-ticker-editor button", "Tambah pesan"); await wait("document.querySelectorAll('.bo-ticker-message').length===3");
  await input(".bo-ticker-message:last-child textarea", "Pesan tambahan untuk jamaah"); await clickText(".bo-ticker-message:last-child button", "Naik");
  assert.ok(await ev("document.querySelectorAll('.bo-ticker-message textarea')[1].value.includes('Pesan tambahan')"));
  console.log("PASS Backoffice menu edits messages, sources, order and animation duration with live preview");
  await input(".bo-ticker-countdown input[type=datetime-local]", "2028-02-01T19:30");
  await ev("document.querySelector('.bo-ticker-countdown .bo-toggle input').click()"); await pause(150); assert.equal(await ev("document.querySelector('.bo-ticker-preview .ticker-countdown')"), null);
  await ev("document.querySelector('.bo-ticker-countdown .bo-toggle input').click()"); await wait("document.querySelector('.bo-ticker-preview .ticker-countdown')?.textContent.includes('hari')");
  const before = await ev("document.querySelector('.bo-ticker-preview .ticker-countdown').textContent"); await pause(1200); const after = await ev("document.querySelector('.bo-ticker-preview .ticker-countdown').textContent"); assert.notEqual(after, before);
  console.log("PASS Countdown target is editable and updates each second; visibility can be toggled");
  for (const width of [390, 320]) { await send("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: true }); await pause(200); assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth"), "Editor overflow " + width); }
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1050, deviceScaleFactor: 1, mobile: false });
  await clickText(".bo-toolbar-actions button", "Simpan draf"); await wait("document.querySelector('.bo-feedback')?.textContent.includes('Draf tersimpan')");
  assert.equal(await ev("JSON.parse(localStorage.getItem('__ticker-draft')).home.ticker.durationSeconds"), 60); assert.equal(await ev("localStorage.getItem('__ticker-public')"), null);
  console.log("PASS Saving draft preserves ticker settings without publishing them");
  const rect=await ev("(()=>{const r=document.querySelector('.bo-ticker-editor').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height,scale:1};})()");
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:rect});fs.writeFileSync('.test-tools/ticker-editor.png',Buffer.from(shot.data,'base64'));
  await clickText(".bo-toolbar-actions button", "Pratinjau"); await wait("document.querySelector('.bo-preview-stage iframe')?.contentDocument.querySelector('.ticker-window')?.textContent.includes('Pengumuman jamaah')");
  await ev("document.querySelector('[aria-label=\"Tutup pratinjau\"]').click()"); await clickText(".bo-toolbar-actions button", "Terbitkan"); await wait("document.querySelector('.bo-feedback')?.textContent.includes('diterbitkan')");
  await send("Page.navigate", { url: "http://localhost:3000/" }); await wait("document.querySelector('.ticker-window')?.textContent.includes('Pengumuman jamaah')");
  assert.equal(await ev("document.querySelector('.ticker-track').style.animationDuration"), "60s"); assert.ok(await ev("document.querySelector('.ticker-window').textContent.includes('Pengurus Masjid Nurul Iman')"));
  console.log("PASS Draft preview and published homepage use the configured ticker");
  for (const width of [390, 320]) { await send("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: true }); await pause(200); assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth"), "Homepage overflow " + width); }
  await ev("(()=>{const d=JSON.parse(localStorage.getItem('__ticker-public'));d.home.ticker.enabled=false;localStorage.setItem('__ticker-public',JSON.stringify(d));window.dispatchEvent(new Event('cms-published'));})()"); await wait("!document.querySelector('.topline')");
  console.log("PASS Disabled ticker leaves no empty strip; editor and homepage fit mobile screens");
  assert.deepEqual(client.errors, []); console.log("PASS No runtime or hydration errors; no live Supabase data was changed");
} finally { client?.close(); await browser.send("Target.disposeBrowserContext", { browserContextId }); browser.close(); }
