import fs from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), ts = require("typescript");
let membership = { role: "super_admin", active: true }, validSession = true;
let missingColumns = new Set(["asnaf", "planned_bags"]), functionAvailable = false, probesFail = false, emptyImportSucceeds = false, rpcForbidden = false;
let authCalls = 0, columnCalls = 0, rpcCalls = 0, metadataCalls = 0;
const client = {
  auth: { getUser: async token => { authCalls++; assert.equal(token, "test-token"); return { data: { user: validSession ? { id: "test-user" } : null }, error: validSession ? null : { message: "Invalid token" } }; } },
  from(table) {
    if (table === "cms_admins") return { select(columns) { assert.equal(columns, "role,active"); return this; }, eq(column, id) { assert.equal(column, "user_id"); assert.equal(id, "test-user"); return this; }, async maybeSingle() { return { data: membership, error: null }; } };
    assert.equal(table, "aid_recipients");
    return { select(column) {
      assert.ok(["asnaf", "planned_bags"].includes(column));
      return { async limit(value) {
        columnCalls++; assert.equal(value, 0, "Must never retrieve recipient records");
        if (probesFail) throw Error("Network unavailable");
        return { data: [], error: missingColumns.has(column) ? { code: "42703", message: "Column does not exist" } : null };
      } };
    } };
  },
  async rpc(name, args) {
    rpcCalls++;
    if (name === "aid_qurban_ready") { assert.equal(args, undefined); return functionAvailable ? { data: true, error: null } : { data: null, error: { code: "PGRST202" } }; }
    assert.equal(name, "aid_import_zakat_recipients"); assert.deepEqual(args, { p_rows: [] });
    if (probesFail) throw Error("Network unavailable");
    if (rpcForbidden) return { data: null, error: { code: "P0001", message: "AID_FORBIDDEN" } };
    if (functionAvailable && emptyImportSucceeds) return { data: { inserted: 0, skipped: 0 }, error: null };
    return { data: null, error: functionAvailable ? { code: "P0001", message: "Impor harus berisi 1 sampai 1.000 penerima (maksimal 2 MB data)." } : { code: "PGRST202", message: "Function does not exist" } };
  },
};
const originalFetch = globalThis.fetch;
const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL, originalKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abcdefghijklmnopqrst.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-publishable";
// Reproduce the real hosted gateway: public keys cannot access OpenAPI.
globalThis.fetch = async () => { metadataCalls++; return Response.json({ message: "Secret API key required" }, { status: 401 }); };
const compiled = ts.transpileModule(fs.readFileSync("app/api/backoffice/zakat-import/setup/route.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const m = { exports: {} };
new Function("require", "module", "exports", compiled)(name => name === "@supabase/supabase-js" ? { createClient: (url, key) => { assert.equal(key, "test-publishable"); return client; } } : require(name), m, m.exports);
const { GET } = m.exports;
const request = (token = "test-token") => new Request("http://localhost/api/backoffice/zakat-import/setup", { headers: token ? { Authorization: `Bearer ${token}` } : {} });
let count = 0;
const check = (label, fn) => { fn(); count++; console.log("PASS", label); };
try {
  const anonymous = await GET(request("")); check("Anonymous setup access denied before checks", () => { assert.equal(anonymous.status, 401); assert.equal(authCalls, 0); assert.equal(columnCalls, 0); assert.equal(rpcCalls, 0); });
  validSession = false; const invalid = await GET(request()); check("Invalid session denied", () => assert.equal(invalid.status, 401)); validSession = true;
  for (const value of [null, { role: "admin", active: false }, { role: "viewer", active: true }]) {
    membership = value; const response = await GET(request()); assert.equal(response.status, 403);
  }
  check("Inactive users and nonmembers cannot inspect setup", () => { assert.equal(columnCalls, 0); assert.equal(rpcCalls, 0); });
  membership = { role: "super_admin", active: true };
  const response = await GET(request()), missing = await response.json();
  check("Missing columns and function detected with zero-row queries", () => { assert.equal(missing.ready, false); assert.deepEqual(missing.missingColumns, ["asnaf", "planned_bags"]); assert.equal(missing.functionAvailable, false); assert.equal(missing.checksComplete, true); });
  check("Owner gets full migration even when OpenAPI is restricted", () => { assert.equal(missing.migrationSql, fs.readFileSync("supabase/zakat-recipient-import.sql", "utf8")); assert.ok(missing.migrationSql.includes("notify pgrst, 'reload schema'")); assert.equal(missing.sqlEditorUrl, "https://supabase.com/dashboard/project/abcdefghijklmnopqrst/sql/new"); });
  check("Setup is not cached and exposes no keys", () => { assert.equal(response.headers.get("cache-control"), "no-store"); assert.ok(!JSON.stringify(missing).includes("test-publishable")); assert.ok(!JSON.stringify(missing).includes("test-token")); });
  membership = { role: "admin", active: true }; const member = await GET(request());
  check("Delivery-only member cannot inspect import setup", () => assert.equal(member.status,403));
  membership = { role: "super_admin", active: true };
  missingColumns = new Set(); functionAvailable = true;
  const ready = await (await GET(request())).json();
  check("Empty-list validation confirms installed RPC without inserts", () => { assert.equal(ready.ready, true); assert.equal(ready.checksComplete, true); assert.deepEqual(ready.missingColumns, []); assert.equal(ready.migrationSql, null); });
  emptyImportSucceeds = true; const zero = await (await GET(request())).json();
  check("Zero-insert empty-list response is also recognized", () => assert.equal(zero.ready, true)); emptyImportSucceeds = false;
  functionAvailable = false; const noRpc = await (await GET(request())).json();
  check("Existing columns alone cannot falsely mark import ready", () => assert.equal(noRpc.ready, false));
  membership = { role: "super_admin", active: true }; probesFail = true;
  const offlineResponse = await GET(request()), offline = await offlineResponse.json();
  check("Probe failures preserve SQL activation buttons", () => { assert.equal(offlineResponse.status, 200); assert.equal(offline.ready, false); assert.equal(offline.checksComplete, false); assert.equal(offline.functionAvailable, null); assert.ok(offline.verificationWarning); assert.ok(offline.migrationSql.includes("create or replace function")); });
  probesFail = false; rpcForbidden = true; const forbidden = await (await GET(request())).json();
  check("RPC permission failure never claims readiness", () => { assert.equal(forbidden.ready, false); assert.equal(forbidden.checksComplete, false); });
  check("Restricted OpenAPI endpoint is never called", () => assert.equal(metadataCalls, 0));
  probesFail = false; rpcForbidden = false; functionAvailable = false; missingColumns = new Set();
  const qurbanRequest = () => new Request("http://localhost/api/backoffice/zakat-import/setup?program=qurban", { headers: { Authorization: "Bearer test-token" } });
  const qurbanMissing = await (await GET(qurbanRequest())).json();
  check("Qurban activation returns its own migration without requiring asnaf", () => { assert.equal(qurbanMissing.ready, false); assert.deepEqual(qurbanMissing.missingColumns, []); assert.equal(qurbanMissing.migrationSql, fs.readFileSync("supabase/qurban-management.sql", "utf8")); });
  functionAvailable = true; const qurbanReady = await (await GET(qurbanRequest())).json();
  check("Qurban readiness uses its read-only capability RPC", () => assert.equal(qurbanReady.ready, true));
  const invalidProgram = await GET(new Request("http://localhost/api/backoffice/zakat-import/setup?program=invalid", { headers: { Authorization: "Bearer test-token" } }));
  check("Unknown program is rejected", () => assert.equal(invalidProgram.status, 400));
  check("Only setup endpoint is exported", () => assert.deepEqual(Object.keys(m.exports), ["GET"]));
} finally {
  globalThis.fetch = originalFetch;
  if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL; else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
  if (originalKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = originalKey;
}
console.log(`\n${count} import setup checks passed.`);
