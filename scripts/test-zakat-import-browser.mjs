// Uses an isolated browser context with mocked Supabase responses. No cloud writes.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import writeXlsxFile from "write-excel-file/node";
const require = createRequire(import.meta.url), ts = require("typescript"), cache = new Map();
function source(file) {
  file = path.resolve(file); if (cache.has(file)) return cache.get(file).exports;
  const m = { exports: {} }; cache.set(file, m);
  new Function("require", "module", "exports", ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(p => p.startsWith(".") ? source(path.resolve(path.dirname(file), p + ".ts")) : require(p), m, m.exports); return m.exports;
}
require("@next/env").loadEnvConfig(process.cwd(), true);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL; if (!url) throw Error("Test requires configured public Supabase URL; every request to it is mocked.");
const seed = source("lib/cms/defaults.ts").freshSite();
function bootstrap({ url, seed }) {
  const id = "00000000-0000-4000-8000-000000000099", now = Math.floor(Date.now() / 1000);
  const payload = btoa(JSON.stringify({ sub: id, role: "authenticated", aud: "authenticated", iat: now, exp: now + 3600 })).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_");
  const user = { id, email: "preview-test@example.test", aud: "authenticated", role: "authenticated", app_metadata: { provider: "email" }, user_metadata: {} };
  localStorage.setItem("sb-" + new URL(url).hostname.split(".")[0] + "-auth-token", JSON.stringify({ access_token: "eyJhbGciOiJIUzI1NiJ9." + payload + ".test", refresh_token: "test", token_type: "bearer", expires_in: 3600, expires_at: now + 3600, user }));
  const original = window.fetch;
  window.__importCalls = []; window.__recipientWrites = []; window.__failImport = false; window.__databaseReady = false; window.__checksFail = true;
  window.__recipients = [{ id: "00000000-0000-4000-8000-000000000001", program: "zakat", name: "Penerima Lama", address: "Tutul RT 01", recipient_no: "1", asnaf: "fakir", household_size: 2, notes: "Catatan lama", house_photo_path: "", active: true }];
  window.__aid = { teams: [], couriers: [], receipts: [], allocations: [], deliveries: [] }; window.__deletedRecipients = [];
  window.fetch = async (input, init) => {
    const address = typeof input === "string" ? input : input.url || String(input);
    if (new URL(address, location.origin).pathname.startsWith('/api/backoffice/recipients/')) {
      const id = new URL(address, location.origin).pathname.split('/').pop();
      if (window.__aid.deliveries.some(delivery => delivery.recipient_id === id)) return Response.json({error:'Penerima sudah memiliki riwayat penyaluran. Gunakan Nonaktifkan agar riwayat tetap tersimpan.'},{status:409});
      window.__deletedRecipients.push(id); window.__recipients = window.__recipients.filter(row=>row.id!==id); return Response.json({ok:true});
    }
    if (new URL(address,location.origin).pathname === '/api/backoffice/zakat-import/setup') return new Response(JSON.stringify({ready:window.__databaseReady, checksComplete:!window.__checksFail, verificationWarning:window.__checksFail?'Sebagian pemeriksaan belum berhasil. Anda tetap dapat menyalin dan menjalankan SQL aktivasi, lalu klik Periksa lagi.':null, missingColumns:window.__checksFail||window.__databaseReady?[]:['asnaf','planned_bags'], functionAvailable:window.__checksFail?null:window.__databaseReady, canManageSetup:true, sqlEditorUrl:'https://supabase.com/dashboard', migrationSql:window.__databaseReady?null:'-- Isolated test migration\nbegin;\ncommit;'}),{status:200,headers:{'Content-Type':'application/json'}});
    if (!address.startsWith(url)) return original(input, init);
    const route = new URL(address).pathname;
    const response = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
    if (route === "/auth/v1/user") return response(user);
    if (route === "/rest/v1/cms_admins") return response({ user_id: id, role: "super_admin", active: true, display_name: "Pengujian", email: user.email });
    if (route === "/rest/v1/cms_sites" || route === "/rest/v1/cms_drafts") return response({ id: "main", revision: 0, document: seed });
    if (route === "/rest/v1/cms_versions" || route.startsWith("/storage/v1/object/list/")) return response([]);
    if (route === "/rest/v1/aid_recipients") {
      if (init?.method === "POST") {
        const body = JSON.parse(init.body), row = { id: crypto.randomUUID(), household_size: 1, house_photo_path: "", active: true, ...body };
        window.__recipientWrites.push(body); window.__recipients.push(row); return response({ id: row.id });
      }
      if (init?.method === "PATCH") {
        const body = JSON.parse(init.body), id = new URL(address).searchParams.get('id')?.replace(/^eq\./, '');
        const row = window.__recipients.find(row => row.id === id); Object.assign(row, body); window.__recipientWrites.push(body); return response({ id: row.id });
      }
      return response(window.__recipients);
    }
    const aidKey = Object.keys(window.__aid).find(name => route === "/rest/v1/aid_" + name);
    if (aidKey) return response(window.__aid[aidKey]);
    if (route === "/rest/v1/rpc/aid_import_zakat_recipients" || route === "/rest/v1/rpc/aid_import_qurban_recipients") {
      if (window.__failImport) return response({ code: "PGRST202", message: "Missing RPC" }, 404);
      const body = JSON.parse(init.body); window.__importCalls.push(body);
      for (const row of body.p_rows) window.__recipients.push({ ...row, id: crypto.randomUUID(), program: route.includes('qurban') ? "qurban" : "zakat", household_size: 1, notes: row.notes || "", house_photo_path: "", active: true });
      return response({ inserted: body.p_rows.length, skipped: 0 });
    }
    if (route === '/rest/v1/rpc/aid_receive') {
      const b=JSON.parse(init.body), id=crypto.randomUUID();window.__aid.receipts.push({id,program:b.p_program,kind:b.p_kind,label:b.p_label,donor:b.p_donor,animal_count:b.p_animals,prepared_bags:b.p_bags,created_at:new Date().toISOString()});return response(id);
    }
    if (route === '/rest/v1/rpc/aid_prepare_qurban_global') {
      const b=JSON.parse(init.body), id=crypto.randomUUID();window.__aid.receipts.push({id,program:'qurban',kind:'campuran',label:b.p_label,donor:'',animal_count:0,prepared_bags:b.p_bags,created_at:new Date().toISOString()});return response(id);
    }
    if (route === '/rest/v1/rpc/aid_allocate_qurban_global') {
      const b=JSON.parse(init.body), id=crypto.randomUUID(), group=crypto.randomUUID(), receipt=window.__aid.receipts.find(r=>r.program==='qurban'&&r.kind==='campuran');window.__aid.allocations.push({id,group_id:group,receipt_id:receipt.id,team_id:b.p_team,courier_id:b.p_courier,quantity:b.p_quantity,returned_quantity:0,closed:false,created_at:new Date().toISOString()});return response(group);
    }
    if (route === '/rest/v1/rpc/aid_deliver_qurban_global') {
      const b=JSON.parse(init.body), a=window.__aid.allocations.find(a=>a.group_id===b.p_group), id=crypto.randomUUID();window.__aid.deliveries.push({id,group_id:crypto.randomUUID(),allocation_id:a.id,recipient_id:b.p_recipient,quantity:b.p_quantity,notes:b.p_notes,created_at:new Date().toISOString()});return response(id);
    }
    if (route === '/rest/v1/rpc/aid_close_qurban_allocation') {
      const b=JSON.parse(init.body);for(const a of window.__aid.allocations.filter(a=>a.group_id===b.p_group)){a.closed=true;a.returned_quantity=a.quantity-window.__aid.deliveries.filter(d=>d.allocation_id===a.id).reduce((s,d)=>s+d.quantity,0);}return response(null);
    }
    throw Error("Unexpected Supabase request blocked: " + route);
  };
}
const fixturePath = path.resolve(".test-tools/zakat-recipients-test.xlsx");
const values = [["nama penerima", "status", "alamat"], ["Penerima Lama", "Fakir", "Tutul RT 01"], ["Penerima Baru", "MUALLAF", "Tutul RT 02"], ["Penerima Baru", "muallaf", "Tutul RT 02"], ["Ibu Siti", "belum ditentukan", "Tutul RT 03"]];
await writeXlsxFile(values.map(row => row.map(value => ({ value, type: typeof value === "number" ? Number : String })))).toFile(fixturePath);
const base = fs.readFileSync("scripts/test-submenu-images.mjs", "utf8");
const connect = new Function(base.slice(base.indexOf("async function connect"), base.indexOf("function crc32")) + ";return connect")();
const version = await (await fetch("http://127.0.0.1:9223/json/version")).json(), browser = await connect(version.webSocketDebuggerUrl);
const { browserContextId } = await browser.send("Target.createBrowserContext"); let client;
try {
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId }), targets = await (await fetch("http://127.0.0.1:9223/json/list")).json();
  client = await connect(targets.find(target => target.id === targetId).webSocketDebuggerUrl);
  const { send } = client, pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const ev = async expression => { const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  async function wait(expression) { for (let i = 0; i < 200; i++) { if (await ev("!!(" + expression + ")")) return; await pause(150); } throw Error("Timeout " + expression + " " + await ev("document.body.innerText.slice(-1600)")); }
  async function clickText(selector, text) { await ev(`[...document.querySelectorAll(${JSON.stringify(selector)})].find(el=>el.textContent.includes(${JSON.stringify(text)}))?.click()`); await pause(200); }
  async function input(selector, value) { await ev(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:el instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el instanceof HTMLSelectElement?'change':'input',{bubbles:true}));})()`); await pause(150); }
  async function upload() { const { root } = await send("DOM.getDocument"); const { nodeId } = await send("DOM.querySelector", { nodeId: root.nodeId, selector: ".zakat-import input[type=file]" }); await send("DOM.setFileInputFiles", { nodeId, files: [fixturePath] }); }
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "(" + bootstrap.toString() + ")(" + JSON.stringify({ url, seed }) + ")" });
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1050, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: "http://localhost:3000/backoffice" });
  await wait("document.querySelector('.bo-sidebar')");
  await wait("(()=>{if(document.querySelector('.bo-workspace')?.dataset.panel==='zakat')return true;[...document.querySelectorAll('.bo-sidebar button')].find(b=>b.textContent.includes('Kontrol zakat'))?.click();return false;})()");
  await clickText(".aid-tabs button", "Data penerima"); await wait("document.querySelector('.zakat-import input:not(:disabled)')");
  await wait("document.querySelector('.zakat-setup-diagnosis')?.textContent.includes('Sebagian pemeriksaan')");
  assert.ok(await ev("[...document.querySelectorAll('.zakat-setup button')].some(button=>button.textContent.includes('Salin SQL aktivasi'))"));
  assert.ok(await ev("document.querySelector('.zakat-setup a')?.textContent.includes('Buka SQL Editor')"));
  assert.ok(!await ev("document.querySelector('.zakat-setup .bo-error')"));
  console.log('PASS Failed setup probes preserve SQL activation actions instead of trapping the user behind a metadata error');
  await ev('window.__checksFail=false'); await clickText('.zakat-setup button','Periksa lagi');
  await wait("document.querySelector('.zakat-setup-diagnosis')?.textContent.includes('fungsi impor Excel')");
  await clickText('.zakat-setup button','Lihat SQL');
  assert.ok(await ev("document.querySelector('.zakat-setup-sql textarea').readOnly"));
  assert.ok(await ev("document.querySelector('.zakat-setup-sql textarea').value.includes('begin;')"));
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:true}); await pause(200);
  assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'));
  await ev("document.querySelector('.zakat-setup').scrollIntoView({block:'start'})");
  const setupScreenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false}); fs.writeFileSync('.test-tools/zakat-import-activation.png',Buffer.from(setupScreenshot.data,'base64'));
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});
  const recipientForm = ".aid-workspace>.bo-panel:not(.zakat-import) form";
  assert.ok(!await ev(`document.querySelector(${JSON.stringify(recipientForm)})?.textContent.match(/Jumlah anggota keluarga|No penerima|Foto rumah/)`));
  assert.ok(await ev(`document.querySelector(${JSON.stringify(recipientForm)})?.textContent.includes('Jumlah kantong yang akan diterima')`));
  console.log("PASS Manual zakat form removes family, number and photo fields; planned bags are available");
  assert.equal(await ev("document.querySelector('.zakat-import-heading a').getAttribute('href')"), "/templates/penerima-zakat.xlsx");
  await upload(); await wait("document.querySelectorAll('.zakat-import-table tbody tr').length===4");
  assert.equal(await ev("document.querySelector('.zakat-import-confirm button').disabled"), true);
  assert.equal(await ev("document.querySelectorAll('.zakat-import-table tr.is-skipped').length"), 2);
  assert.equal(await ev("document.querySelector('[aria-label=\"Status penerima baris 3\"]').value"), "mualaf");
  assert.ok(await ev("document.querySelector('.zakat-import-table tbody tr td:last-child').getBoundingClientRect().width>=180"));
  console.log("PASS Real .xlsx upload, automatic aliases, duplicate detection and invalid-row blocking");
  await ev("(()=>{const select=document.querySelector('[aria-label=\"Status penerima baris 5\"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(select,'miskin');select.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await wait("document.querySelector('.zakat-import-counts')?.textContent.includes('0 perlu diperbaiki')");
  assert.equal(await ev("document.querySelector('.zakat-import-confirm button').disabled"),true);
  await ev('window.__databaseReady=true');await clickText('.zakat-setup button','Periksa lagi');
  await wait("!document.querySelector('.zakat-import-confirm button').disabled");
  assert.equal(await ev("document.querySelectorAll('.zakat-import-table tbody tr').length"),4);
  console.log('PASS Missing schema shows activation SQL; rechecking enables import without losing the selected file');
  await input('[aria-label="Alamat penerima baris 5"]', '   ');
  assert.equal(await ev("document.querySelector('.zakat-import-confirm button').disabled"), true);
  await input('[aria-label="Alamat penerima baris 5"]', 'Tutul RT 03, Ambulu');
  await input('[aria-label="Jumlah kantong baris 5"]', '0');
  assert.equal(await ev("document.querySelector('.zakat-import-confirm button').disabled"), true);
  await input('[aria-label="Jumlah kantong baris 5"]', '3');
  await input('[aria-label="Catatan penerima baris 5"]', 'Pemeriksaan alamat selesai');
  await input('[aria-label="Alamat penerima baris 4"]', 'Tutul RT 04');
  assert.equal(await ev("document.querySelectorAll('.zakat-import-table tr.is-skipped').length"), 1);
  await input('[aria-label="Alamat penerima baris 4"]', 'Tutul RT 02');
  assert.equal(await ev("document.querySelectorAll('.zakat-import-table tr.is-skipped').length"), 2);
  console.log("PASS Address crosscheck, optional bag counts and notes are editable; errors and duplicates recalculate");
  assert.equal(await ev("window.__importCalls.length"), 0);
  for (const width of [390, 320]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: true }); await pause(300);
    assert.ok(await ev("document.documentElement.scrollWidth<=innerWidth"), "Page overflow at " + width);
    assert.ok(await ev("document.querySelector('.zakat-import .bo-table-scroll').scrollWidth>document.querySelector('.zakat-import .bo-table-scroll').clientWidth"));
  }
  console.log("PASS Preview scrolls within its table on 320px/390px mobile screens");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1050, deviceScaleFactor: 1, mobile: false });
  await ev("window.__failImport=true"); await clickText(".zakat-import-confirm button", "Impor");
  await wait("document.querySelector('.zakat-import .bo-error')?.textContent.includes('zakat-recipient-import.sql')"); assert.equal(await ev("window.__recipients.length"), 1);
  console.log("PASS Missing migration is explained without claiming data was saved");
  await ev("window.__failImport=false"); await clickText(".zakat-import-confirm button", "Impor");
  await wait("document.querySelector('.zakat-import .bo-feedback')?.textContent.includes('2 penerima berhasil')");
  assert.equal(await ev("window.__importCalls.length"), 1); assert.equal(await ev("window.__recipients.length"), 3);
  assert.equal(await ev("window.__importCalls[0].p_rows[1].asnaf"), "miskin");
  assert.equal(await ev("window.__importCalls[0].p_rows[1].address"), "Tutul RT 03, Ambulu");
  assert.equal(await ev("window.__importCalls[0].p_rows[1].planned_bags"), 3);
  assert.equal(await ev("window.__importCalls[0].p_rows[1].notes"), "Pemeriksaan alamat selesai");
  assert.equal(await ev("window.__importCalls[0].p_rows[0].planned_bags"), null);
  assert.equal(await ev("'recipient_no' in window.__importCalls[0].p_rows[0]"), false);
  assert.ok(await ev("[...document.querySelectorAll('.aid-workspace .bo-panel')].some(p=>p.textContent.includes('Daftar penerima')&&p.textContent.includes('Ibu Siti')&&p.textContent.includes('Mualaf'))"));
  console.log("PASS Confirm imports only ready records; list refreshes with no duplicate writes");
  values[4][1] = 'Miskin'; values[4][2] = 'Tutul RT 03, Ambulu';
  await writeXlsxFile(values.map(row => row.map(value => ({ value, type: String })))).toFile(fixturePath);
  await upload(); await wait("document.querySelector('.zakat-import-counts')?.textContent.includes('4 duplikat')"); assert.equal(await ev("document.querySelector('.zakat-import-confirm button').disabled"), true);
  console.log("PASS Reuploading same file is safely skipped");
  await input(recipientForm + ' .bo-two input', 'Penerima Manual');
  await input(recipientForm + ' .bo-two select', 'fakir');
  await input(recipientForm + ' textarea', 'Alamat manual RT 07');
  await clickText(recipientForm + ' button', 'Simpan penerima');
  await wait("window.__recipientWrites.length===1 && window.__recipients.some(row=>row.name==='Penerima Manual')");
  const manual = await ev("window.__recipientWrites[0]");
  assert.equal(manual.planned_bags, null); assert.equal(manual.notes, '');
  for (const hidden of ['household_size', 'recipient_no', 'house_photo_path']) assert.equal(hidden in manual, false);
  await wait("[...document.querySelectorAll('.bo-data-table tr')].some(row=>row.textContent.includes('Penerima Manual'))");
  await ev("[...document.querySelectorAll('.bo-data-table tr')].find(row=>row.textContent.includes('Penerima Manual')).querySelector('button').click()");
  await wait("document.querySelector('.aid-recipients-table .is-editing')");
  assert.ok(!await ev(`document.querySelector(${JSON.stringify(recipientForm)}).closest('section').querySelector('h3').textContent.includes('Edit')`));
  await input('.aid-recipients-table .is-editing input[type=number]', '2');
  await input('.aid-recipients-table .is-editing textarea[aria-label^="Alamat"]', 'Alamat diperiksa RT 08');
  await clickText('.aid-recipients-table .is-editing button', 'Simpan');
  await wait("window.__recipientWrites.length===2 && window.__recipients.find(row=>row.name==='Penerima Manual').planned_bags===2");
  assert.equal(await ev("window.__recipients.find(row=>row.name==='Penerima Manual').address"),'Alamat diperiksa RT 08');
  console.log("PASS Recipient editing stays in the table; corrected address and bag target persist");
  await ev("(()=>{const r=crypto.randomUUID(),a=crypto.randomUUID(),recipient=window.__recipients.find(row=>row.name==='Penerima Manual');window.__aid.receipts=[{id:r,program:'zakat',kind:'fitrah',label:'Beras',prepared_bags:10,animal_count:0}];window.__aid.allocations=[{id:a,receipt_id:r,quantity:5,returned_quantity:0,closed:false}];window.__aid.deliveries=[{id:crypto.randomUUID(),allocation_id:a,recipient_id:recipient.id,quantity:1}];})()");
  await wait("[...document.querySelectorAll('.aid-recipients-table tr')].find(row=>row.textContent.includes('Penerima Manual'))?.querySelector('.is-partial')?.textContent.includes('1 kantong')");
  assert.ok(!await ev("[...document.querySelectorAll('.aid-recipients-table tr')].find(row=>row.textContent.includes('Penerima Manual'))?.classList.contains('is-delivered')"));
  console.log('PASS An external member delivery is picked up automatically and partial amounts stay incomplete');
  await ev("(()=>{const first=window.__aid.deliveries[0];window.__aid.deliveries.push({...first,id:crypto.randomUUID(),quantity:1});window.dispatchEvent(new Event('focus'));})()");
  await wait("[...document.querySelectorAll('.aid-recipients-table tr')].find(row=>row.textContent.includes('Penerima Manual'))?.querySelector('.is-success')?.textContent.includes('2 kantong')");
  assert.ok(await ev("[...document.querySelectorAll('.aid-recipients-table tr')].find(row=>row.textContent.includes('Penerima Manual')).textContent.includes('Terkirim lengkap')"));
  console.log('PASS Received quantity sums deliveries and turns green when the planned target is met');
  const manualRow="[...document.querySelectorAll('.aid-recipients-table tr')].find(row=>row.textContent.includes('Penerima Manual'))";
  for (const width of [390,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
    await ev(`([...(${manualRow}).querySelectorAll('button')].find(button=>button.getAttribute('aria-label')?.startsWith('Edit penerima '))).click()`);
    await wait("document.querySelector('.aid-recipients-table .is-editing')");
    await input('.aid-recipients-table .is-editing textarea[aria-label^="Catatan"]','Draf tetap di baris');
    await ev("window.dispatchEvent(new Event('focus'))"); await pause(350);
    assert.equal(await ev("document.querySelector('.aid-recipients-table .is-editing textarea[aria-label^=\"Catatan\"]').value"),'Draf tetap di baris');
    assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'));
    await clickText('.aid-recipients-table .is-editing button','Batal');
  }
  console.log('PASS Inline editing fits mobile screens and survives background refresh without losing the draft');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});
  const panelRect=await ev("(()=>{const r=document.querySelector('.aid-recipients-panel').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height,scale:1};})()");
  const panelShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:panelRect}); fs.writeFileSync('.test-tools/aid-recipients-table.png',Buffer.from(panelShot.data,'base64'));
  await ev(`([...(${manualRow}).querySelectorAll('button')].find(button=>button.getAttribute('aria-label')?.startsWith('Hapus penerima '))).click()`);
  await clickText('.aid-recipient-delete-confirm button','Ya, hapus'); await wait("document.querySelector('.aid-recipient-error')?.textContent.includes('riwayat penyaluran')");
  assert.equal(await ev('window.__deletedRecipients.length'),0); await clickText('.aid-recipient-delete-confirm button','Batal');
  console.log('PASS Deletion with delivery history is rejected without losing any delivery records');
  const oldRow="[...document.querySelectorAll('.aid-recipients-table tr')].find(row=>row.textContent.includes('Penerima Lama'))";
  await ev(`([...(${oldRow}).querySelectorAll('button')].find(button=>button.getAttribute('aria-label')?.startsWith('Hapus penerima '))).click()`); await clickText('.aid-recipient-delete-confirm button','Batal');
  assert.equal(await ev('window.__deletedRecipients.length'),0);
  await ev(`([...(${oldRow}).querySelectorAll('button')].find(button=>button.getAttribute('aria-label')?.startsWith('Hapus penerima '))).click()`); await clickText('.aid-recipient-delete-confirm button','Ya, hapus');
  await wait("window.__deletedRecipients.length===1 && ![...document.querySelectorAll('.aid-recipients-table tr')].some(row=>row.textContent.includes('Penerima Lama'))");
  console.log('PASS Delete confirmation can be canceled; confirmed unused recipient is removed in place');
  for (const width of [390, 320]) { await send('Emulation.setDeviceMetricsOverride', { width, height:844, deviceScaleFactor:1, mobile:true }); await pause(200); assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth')); }
  await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1050, deviceScaleFactor:1, mobile:false });
  await ev(`document.querySelector(${JSON.stringify(recipientForm)}).scrollIntoView({block:'center'})`); await pause(200);
  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false }); fs.writeFileSync(".test-tools/zakat-import-desktop.png", Buffer.from(screenshot.data, "base64"));
  await ev("(()=>{const team=crypto.randomUUID(),courier=crypto.randomUUID();window.__aid.teams.push({id:team,name:'Tim Qurban',active:true});window.__aid.couriers.push({id:courier,team_id:team,name:'Petugas Qurban',active:true});})()");
  await clickText(".bo-sidebar button", "Kontrol qurban"); await wait("document.querySelector('.aid-workspace .bo-panel-heading h2')?.textContent.includes('qurban')");
  await wait("document.querySelector('.zakat-setup-ready')?.textContent.includes('qurban')");
  const animalForm='.aid-workspace>.bo-two>.bo-panel:first-child form', packagingForm='.aid-workspace>.bo-two>.bo-panel:nth-child(2) form';
  await input(animalForm+' select','sapi'); await input(animalForm+' input[type=text]','Sapi jamaah'); await input(animalForm+' input[type=number]','2'); await clickText(animalForm+' button','Simpan penerimaan');
  await wait("window.__aid.receipts.some(r=>r.program==='qurban'&&r.kind==='sapi'&&r.animal_count===2)");
  await input(animalForm+' select','kambing'); await input(animalForm+' input[type=text]','Kambing jamaah'); await input(animalForm+' input[type=number]','3'); await clickText(animalForm+' button','Simpan penerimaan');
  await wait("window.__aid.receipts.some(r=>r.program==='qurban'&&r.kind==='kambing'&&r.animal_count===3)");
  await input(packagingForm+' input[type=number]','5'); await clickText(packagingForm+' button','Tambah stok');
  await wait("window.__aid.receipts.some(r=>r.program==='qurban'&&r.kind==='campuran'&&r.prepared_bags===5)");
  console.log('PASS Animal receipts distinguish cows/goats while packaging goes into one global bag stock');
  await clickText(".aid-tabs button", "Data penerima");
  assert.equal(await ev("document.querySelector('.aid-workspace').textContent.includes('Status penerima zakat')"), false);
  assert.equal(await ev("document.querySelector('.aid-recipients-table thead').textContent.includes('Status penerima')"),false);
  const qurbanValues=[['nama penerima','alamat','jumlah kantong'],['Penerima Qurban','Tutul RT 09',2]];
  await writeXlsxFile(qurbanValues.map(row=>row.map(value=>({value,type:typeof value==='number'?Number:String})))).toFile(fixturePath);
  await upload(); await wait("document.querySelectorAll('.zakat-import-table tbody tr').length===1");
  assert.equal(await ev("document.querySelector('.zakat-import-table [aria-label^=\"Status penerima\"]')"),null);
  await clickText('.zakat-import-confirm button','Impor'); await wait("window.__recipients.some(r=>r.program==='qurban'&&r.name==='Penerima Qurban')");
  assert.equal(await ev("window.__recipients.find(r=>r.program==='qurban').asnaf"),null);
  await ev("document.querySelector('.aid-recipients-table [aria-label^=\"Edit penerima\"]').click()"); await wait("document.querySelector('.aid-recipients-table .is-editing')");
  assert.equal(await ev("document.querySelector('.aid-recipients-table .is-editing select')"),null);
  await input('.aid-recipients-table .is-editing input[type=number]','3'); await clickText('.aid-recipients-table .is-editing button','Simpan');
  await wait("window.__recipients.find(r=>r.program==='qurban').planned_bags===3");
  assert.ok(!await ev("document.querySelector('.aid-recipients-panel').textContent.includes('Penerima Manual')"));
  console.log('PASS Qurban recipients support Excel and inline editing without asnaf, and remain separate from zakat');
  for(const width of [390,320]){await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});await pause(150);assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth'));}
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});
  await clickText('.aid-tabs button','Penyaluran');
  assert.equal(await ev("document.querySelectorAll('.aid-workspace>.bo-two>.bo-panel:first-child form select').length"),2);
  await input(animalForm+' select',await ev("window.__aid.teams.find(t=>t.name==='Tim Qurban').id"));
  await input(animalForm+' label:nth-of-type(2) select',await ev("window.__aid.couriers.find(c=>c.name==='Petugas Qurban').id"));
  await input(animalForm+' input[type=number]','4'); await clickText(animalForm+' button','Catat alokasi');
  await wait("window.__aid.allocations.some(a=>a.group_id&&window.__aid.receipts.some(r=>r.id===a.receipt_id&&r.program==='qurban'))");
  await input(packagingForm+' select',await ev("window.__aid.allocations.find(a=>a.group_id).group_id"));
  await input(packagingForm+' label:nth-of-type(2) select',await ev("window.__recipients.find(r=>r.program==='qurban').id"));
  await input(packagingForm+' input[type=number]','3'); await clickText(packagingForm+' button','Simpan penyerahan');
  await wait("window.__aid.deliveries.some(d=>d.recipient_id===window.__recipients.find(r=>r.program==='qurban').id&&d.quantity===3)");
  await ev('window.confirm=()=>true'); await clickText('.aid-workspace>.bo-panel button','Tutup / kembalikan sisa');
  await wait("window.__aid.allocations.some(a=>a.group_id&&a.closed&&a.returned_quantity===1)");
  await clickText('.aid-tabs button','Data penerima'); await wait("document.querySelector('.aid-recipients-table .is-success')?.textContent.includes('3 kantong')");
  const qurbanRect=await ev("(()=>{const r=document.querySelector('.aid-recipients-panel').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height,scale:1};})()");
  const qurbanShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:qurbanRect}); fs.writeFileSync('.test-tools/qurban-recipients-table.png',Buffer.from(qurbanShot.data,'base64'));
  console.log('PASS Global qurban allocation, delivery, return and green recipient status follow actual bag quantities');
  await clickText('.aid-tabs button','Riwayat'); await wait("document.querySelector('.aid-workspace>.bo-panel')?.textContent.includes('Penerima Qurban')");
  assert.ok(await ev("document.querySelector('.aid-workspace>.bo-panel').textContent.includes('3 kantong')"));
  assert.deepEqual(client.errors, []); console.log("PASS No runtime/hydration errors; all Supabase data was mocked");
} finally { client?.close(); await browser.send("Target.disposeBrowserContext", { browserContextId }); browser.close(); }
