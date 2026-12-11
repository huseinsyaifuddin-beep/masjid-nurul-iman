import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
let role='super_admin',active=true,valid=true,authChecks=0;
const client={auth:{getUser:async()=>{authChecks++;return{data:{user:valid?{id:'test-user'}:null},error:null};}},from:()=>({select(){return this;},eq(){return this;},async maybeSingle(){return{data:{role,active}};}})};
const m={exports:{}};
new Function('require','module','exports',ts.transpileModule(fs.readFileSync('app/api/backoffice/delivery/setup/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>name==='@supabase/supabase-js'?{createClient:()=>client}:require(name),m,m.exports);
const old={...process.env};process.env.NEXT_PUBLIC_SUPABASE_URL='https://abcdefghijklmnopqrst.supabase.co';process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='test-key';
const request=token=>new Request('http://localhost/api/backoffice/delivery/setup',{headers:token?{Authorization:'Bearer test-token'}:{}});
try{
 assert.equal((await m.exports.GET(request(false))).status,401);assert.equal(authChecks,0);
 valid=false;assert.equal((await m.exports.GET(request(true))).status,401);valid=true;
 role='admin';assert.equal((await m.exports.GET(request(true))).status,403);
 role='super_admin';active=false;assert.equal((await m.exports.GET(request(true))).status,403);active=true;
 const response=await m.exports.GET(request(true)),body=await response.json();assert.equal(response.status,200);assert.equal(body.sql,fs.readFileSync('supabase/member-delivery-access.sql','utf8'));assert.equal(body.sqlEditorUrl,'https://supabase.com/dashboard/project/abcdefghijklmnopqrst/sql/new');assert.equal(response.headers.get('cache-control'),'no-store');assert.ok(!JSON.stringify(body).includes('test-key'));assert.ok(!JSON.stringify(body).includes('test-token'));assert.deepEqual(Object.keys(m.exports),['GET']);
 console.log('PASS Delivery activation is read-only, super-admin-only, not cached, and returns the complete tested migration without keys');
}finally{for(const key of ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']){if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];}}
