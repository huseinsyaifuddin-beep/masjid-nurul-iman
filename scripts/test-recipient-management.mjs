import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), ts = require("typescript");
const compile = file => ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const model = { exports: {} }; new Function("require", "module", "exports", compile("lib/aid/model.ts"))(require, model, model.exports);
const { recipientDeliveryProgress } = model.exports;
let count = 0; const check = (label, fn) => { fn(); count++; console.log("PASS", label); };
const recipient = { id: "r1", planned_bags: 2 };
check("Planned bags alone never imply a successful delivery", () => assert.deepEqual(recipientDeliveryProgress(recipient, []), { received: 0, target: 2, complete: false, partial: false }));
check("Partial deliveries sum actual entries and remain incomplete", () => assert.deepEqual(recipientDeliveryProgress(recipient, [{ recipient_id: "r1", quantity: 1 }, { recipient_id: "other", quantity: 10 }]), { received: 1, target: 2, complete: false, partial: true }));
check("Completing or exceeding the target marks success", () => { assert.equal(recipientDeliveryProgress(recipient, [{ recipient_id: "r1", quantity: 1 }, { recipient_id: "r1", quantity: 1 }]).complete, true); assert.equal(recipientDeliveryProgress(recipient, [{ recipient_id: "r1", quantity: 3 }]).received, 3); });
check("Unspecified target shows received only after an actual delivery", () => { assert.equal(recipientDeliveryProgress({ id: "r1" }, []).complete, false); assert.equal(recipientDeliveryProgress({ id: "r1" }, [{ recipient_id: "r1", quantity: 1 }]).complete, true); });

const { PGlite } = await import("../.test-tools/node_modules/@electric-sql/pglite/dist/index.js"); const db = new PGlite();
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
alter default privileges in schema public grant select,delete on tables to service_role;
create schema auth;create schema storage;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select null::uuid$$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);
create function storage.foldername(text) returns text[] language sql immutable as $$select string_to_array($1,'/')$$;`);
await db.exec(fs.readFileSync("supabase/schema.sql", "utf8")); await db.exec(fs.readFileSync("supabase/backoffice-v2.sql", "utf8"));
const used = "00000000-0000-4000-8000-000000000001", unused = "00000000-0000-4000-8000-000000000002", qurban = "00000000-0000-4000-8000-000000000003";
await db.query("insert into public.aid_recipients(id,program,name,address) values($1,'zakat','Riwayat','Tutul'),($2,'zakat','Belum disalurkan','Tutul'),($3,'qurban','Qurban','Tutul')", [used, unused, qurban]);
await db.exec(`with t as (insert into public.aid_teams(name) values('Tim') returning id), c as (insert into public.aid_couriers(name,team_id) select 'Petugas',id from t returning id,team_id), r as (insert into public.aid_receipts(program,kind,label,prepared_bags) values('zakat','fitrah','Beras',10) returning id), a as (insert into public.aid_allocations(receipt_id,team_id,courier_id,quantity) select r.id,c.team_id,c.id,3 from r,c returning id) insert into public.aid_deliveries(allocation_id,recipient_id,quantity) select id,'${used}',1 from a;`);
const period="00000000-0000-4000-8000-000000000010";await db.exec("alter table public.aid_recipients add column period_id uuid");await db.query("update public.aid_recipients set period_id=$1",[period]);
let membership = { role: "admin", active: true }, validSession = true, deleteQueries = 0;
const caller = { auth: { getUser: async token => { assert.equal(token, "test-token"); return { data: { user: validSession ? { id: "test-user" } : null }, error: null }; } }, from(table) { assert.equal(table, "cms_admins"); return { select() { return this; }, eq() { return this; }, async maybeSingle() { return { data: membership, error: null }; } }; } };
const server = { from(table) { assert.equal(table, "aid_recipients"); const filters = {}; return { delete() { return this; }, eq(key, value) { filters[key] = value; return this; }, async select(columns) {
  assert.equal(columns, "id"); assert.deepEqual(Object.keys(filters).sort(), ["id", "period_id", "program"]); deleteQueries++;
  try { await db.exec("set role service_role"); return { data: (await db.query("delete from public.aid_recipients where id=$1 and program=$2 and period_id=$3 returning id", [filters.id, filters.program, filters.period_id])).rows, error: null }; }
  catch (error) { return { data: null, error: { code: error.code } }; }
  finally { await db.exec("reset role"); }
} }; } };
const envKeys = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY"], saved = Object.fromEntries(envKeys.map(key => [key, process.env[key]]));
Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-public", SUPABASE_SECRET_KEY: "test-secret" }); delete process.env.SUPABASE_SERVICE_ROLE_KEY;
const route = { exports: {} }; new Function("require", "module", "exports", compile("app/api/backoffice/recipients/[id]/route.ts"))(name => name === "@supabase/supabase-js" ? { createClient: (url, key) => key === "test-public" ? caller : (assert.equal(key, "test-secret"), server) } : require(name), route, route.exports);
const remove = (id = unused, program = "zakat", token = "test-token") => route.exports.DELETE(new Request(`http://localhost/api/backoffice/recipients/${id}?program=${program}&period=${period}`, { method: "DELETE", headers: token ? { Authorization: `Bearer ${token}` } : {} }), { params: Promise.resolve({ id }) });
try {
  check("Anonymous delete rejected", () => assert.ok(true)); assert.equal((await remove(unused, "zakat", "")).status, 401);
  assert.equal((await remove("invalid")).status, 400); assert.equal((await remove(unused, "unknown")).status, 400);
  check("Invalid identifiers and program rejected before database writes", () => assert.equal(deleteQueries, 0));
  validSession = false; assert.equal((await remove()).status, 401); validSession = true;
  for (const value of [null, { role: "admin", active: false }, { role: "viewer", active: true }]) { membership = value; assert.equal((await remove()).status, 403); }
  check("Invalid sessions, inactive admins and nonmembers cannot delete", () => assert.equal(deleteQueries, 0));
  membership = { role: "admin", active: true }; assert.equal((await remove()).status,403);
  membership = { role: "super_admin", active: true };
  const mismatch = await remove(qurban); check("Program filter prevents cross-program deletion", () => assert.equal(mismatch.status, 404));
  const protectedRecipient = await remove(used); check("Actual database FK protects recipients with delivery history", () => assert.equal(protectedRecipient.status, 409));
  assert.equal((await db.query("select count(*)::int as count from public.aid_deliveries")).rows[0].count, 1);
  assert.equal((await db.query("select count(*)::int as count from public.aid_recipients where id=$1", [used])).rows[0].count, 1);
  const deleted = await remove(); check("Super admin can delete an unused recipient through the server", () => assert.equal(deleted.status, 200));
  assert.equal((await db.query("select count(*)::int as count from public.aid_recipients where id=$1", [unused])).rows[0].count, 0);
  assert.equal((await remove()).status, 404); check("Repeat deletion is reported as already missing", () => assert.ok(true));
  membership = { role: "super_admin", active: true }; assert.equal((await remove(qurban, "qurban")).status, 200); check("Super admin deletion is authorized too", () => assert.ok(true));
  delete process.env.SUPABASE_SECRET_KEY; assert.equal((await remove()).status, 503); check("Missing server credentials fail closed", () => assert.ok(true));
} finally { for (const key of envKeys) { if (saved[key] === undefined) delete process.env[key]; else process.env[key] = saved[key]; } await db.close(); }
console.log(`\n${count} recipient management checks passed.`);
