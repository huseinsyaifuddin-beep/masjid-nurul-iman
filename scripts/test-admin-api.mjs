import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript'),cache=new Map();
const owner='00000000-0000-4000-8000-000000000001',memberId='00000000-0000-4000-8000-000000000002',superId='00000000-0000-4000-8000-000000000003';
let role='super_admin',active=true,valid=true,serviceCalls=0,createCalls=0,rollbackCalls=0,insertError=false,rollbackError=false,authReadError=false,weakPassword=false,resetError=false;
const authUsers=new Map([[owner,{id:owner,email:'owner@example.test'}],[memberId,{id:memberId,email:'old@example.test'}],[superId,{id:superId,email:'owner2@example.test'}]]);
const members=new Map([[owner,{user_id:owner,role:'super_admin',active:true,display_name:'Pemilik',email:'owner@example.test'}],[memberId,{user_id:memberId,role:'admin',active:true,display_name:'Anggota lama',email:'old@example.test'}],[superId,{user_id:superId,role:'super_admin',active:true,display_name:'Pemilik kedua',email:'owner2@example.test'}]]);
const creations=[],resets=[];
const caller={auth:{getUser:async()=>valid?{data:{user:{id:owner}}}:{data:{user:null},error:{message:'invalid'}}},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{role,active}})})})})};
class Query{
 constructor(update){this.updateValue=update;this.filters=[];}
 eq(key,value){this.filters.push([key,value]);return this;}
 select(){if(this.updateValue){const data=[];for(const [id,m]of members)if(this.filters.every(([k,v])=>m[k]===v)){members.set(id,{...m,...this.updateValue});data.push({user_id:id});}return Promise.resolve({data});}return this;}
 order(){return Promise.resolve({data:[...members.values()]});}
 maybeSingle(){return Promise.resolve({data:[...members.values()].find(m=>this.filters.every(([k,v])=>m[k]===v))||null});}
}
const service={auth:{admin:{
 getUserById:async id=>({data:{user:authUsers.get(id)||null},error:authReadError?{message:'unavailable'}:null}),
 createUser:async body=>{createCalls++;creations.push(body);if(weakPassword)return{error:{code:'weak_password'},data:{user:null}};if([...authUsers.values()].some(u=>u.email===body.email))return{error:{code:'email_exists'},data:{user:null}};const id='00000000-0000-4000-8000-'+String(createCalls+100).padStart(12,'0');const user={id,...body};authUsers.set(id,user);return{data:{user}};},
 deleteUser:async id=>{rollbackCalls++;if(!rollbackError)authUsers.delete(id);return{error:rollbackError?{message:'failed'}:null};},
 updateUserById:async(id,body)=>{resets.push({id,...body});if(resetError)return{error:{message:'failed'}};authUsers.set(id,{...authUsers.get(id),...body});return{data:{user:authUsers.get(id)}};}
}},from:()=>({insert:async body=>{if(insertError)return{error:{message:'failed'}};members.set(body.user_id,body);return{error:null};},select:()=>new Query(),update:body=>new Query(body)})};
function source(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const m={exports:{}};cache.set(file,m);new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>name==='@supabase/supabase-js'?{createClient:(_url,key)=>{if(key==='test_secret'){serviceCalls++;return service;}return caller;}}:name.startsWith('.')?source(path.resolve(path.dirname(file),name+'.ts')):require(name),m,m.exports);return m.exports;}
const api=source('app/api/backoffice/users/route.ts'),helpers=source('lib/auth/accounts.ts');
const old={...process.env};process.env.NEXT_PUBLIC_SUPABASE_URL='https://test.supabase.co';process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='public_test';process.env.SUPABASE_SECRET_KEY='test_secret';
let count=0;
async function check(label,method,body,status,token=true){const request=new Request('http://localhost/api/backoffice/users',{method,headers:{...(token?{Authorization:'Bearer testtoken'}:{}),'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});const response=await api[method](request);assert.equal(response.status,status,label);count++;console.log('PASS',label);return response;}
try{
 await check('No bearer token denied','GET',undefined,401,false);assert.equal(serviceCalls,0);
 valid=false;await check('Invalid session denied','GET',undefined,401);assert.equal(serviceCalls,0);valid=true;
 role='admin';await check('Ordinary admin cannot create a super admin','POST',{name:'A',username:'new-owner',password:'safe-password-123',role:'super_admin'},403);assert.equal(createCalls,0);assert.equal(serviceCalls,0);
 await check('Ordinary admin cannot reset another password','PATCH',{action:'reset_password',user_id:superId,password:'safe-password-123'},403);assert.equal(resets.length,0);
 role='super_admin';active=false;await check('Inactive super admin denied','GET',undefined,403);active=true;
 delete process.env.SUPABASE_SECRET_KEY;await check('Missing server secret explains setup','GET',undefined,503);process.env.SUPABASE_SECRET_KEY='test_secret';
 let response=await check('Super admin lists only managed users and marks own account','GET',undefined,200);let list=(await response.json()).users;assert.equal(list.length,3);assert.equal(list.find(u=>u.user_id===owner).is_self,true);assert.equal(list.find(u=>u.user_id===memberId).login_type,'email');
 await check('Short password rejected','POST',{name:'Anggota',username:'anggota',password:'123'},400);
 await check('Invalid optional email rejected','POST',{name:'Anggota',username:'anggota',email:'invalid',password:'safe-password-123'},400);
 await check('Null payload rejected','POST',null,400);
 for(const username of ['ab','../bad','a@b.id','nama anggota','a..b','-admin','a'.repeat(33)])await check('Invalid username rejected: '+username,'POST',{name:'A',username,password:'safe-password-123'},400);
 response=await check('Create username admin without any email','POST',{name:'Anggota',username:' ReMas_01 ',password:'safe-password-123'},201);const usernameAdmin=(await response.json()).user;assert.equal(usernameAdmin.username,'remas_01');assert.equal(usernameAdmin.email,'');assert.equal(usernameAdmin.role,'admin');assert.equal(creations.at(-1).email,helpers.loginEmail('REMAS_01'));assert.equal(creations.at(-1).email_confirm,true);assert.equal(members.get(usernameAdmin.user_id).email,'');assert.equal(creations.at(-1).app_metadata.cms_username,'remas_01');assert.equal(JSON.stringify(usernameAdmin).includes('password'),false);
 await check('Case-insensitive duplicate username rejected','POST',{name:'Lain',username:'REMAS_01',password:'safe-password-123'},400);
 response=await check('Create additional super admin with optional contact email','POST',{name:'Pengelola',username:'takmir.ali',email:' ALI@example.test ',password:'safe-password-123',role:'super_admin'},201);const extraOwner=(await response.json()).user;assert.equal(extraOwner.role,'super_admin');assert.equal(members.get(extraOwner.user_id).role,'super_admin');assert.equal(extraOwner.email,'ali@example.test');assert.equal(creations.at(-1).email,helpers.loginEmail('takmir.ali'));assert.notEqual(creations.at(-1).email,extraOwner.email);
 await check('Invalid role rejected','POST',{name:'Pengelola',username:'takmir-lain',password:'safe-password-123',role:'root'},400);
 await check('Legacy email account creation remains compatible','POST',{name:'Lama',email:'legacy@example.test',password:'safe-password-123'},201);assert.equal(creations.at(-1).email,'legacy@example.test');assert.equal(helpers.loginEmail(' legacy@example.test '),'legacy@example.test');
 response=await check('Username accounts show human login names without internal address','GET',undefined,200);list=(await response.json()).users;assert.equal(list.find(u=>u.user_id===usernameAdmin.user_id).username,'remas_01');assert.equal(list.find(u=>u.user_id===extraOwner.user_id).email,'ali@example.test');assert.ok(!JSON.stringify(list).includes(helpers.USERNAME_DOMAIN));
 authReadError=true;await check('Auth lookup failure reported instead of misidentifying users','GET',undefined,503);authReadError=false;
 weakPassword=true;await check('Supabase password policy failure handled','POST',{name:'A',username:'weak-admin',password:'safe-password-123'},400);weakPassword=false;
 insertError=true;let before=rollbackCalls;await check('Membership failure rolls back newly created Auth account','POST',{name:'A',username:'rollback-one',password:'safe-password-123'},500);assert.equal(rollbackCalls,before+1);
 rollbackError=true;response=await check('Rollback failure explicitly reports account without access','POST',{name:'A',username:'rollback-two',password:'safe-password-123'},500);assert.match((await response.json()).error,/tanpa akses/);insertError=false;rollbackError=false;
 await check('Owner cannot deactivate self','PATCH',{user_id:owner,active:false},400);
 await check('Owner cannot reset self through member management','PATCH',{user_id:owner,action:'reset_password',password:'safe-password-123'},400);
 await check('Malformed target rejected','PATCH',{user_id:'wrong',active:false},400);
 await check('Unknown reset target rejected','PATCH',{user_id:'00000000-0000-4000-8000-000000000099',action:'reset_password',password:'safe-password-123'},404);
 await check('Short reset password rejected','PATCH',{user_id:memberId,action:'reset_password',password:'short'},400);
 await check('Password reset cannot smuggle role/status changes','PATCH',{user_id:memberId,action:'reset_password',password:'safe-password-123',role:'super_admin'},400);
 before=resets.length;await check('Super admin resets password of username admin','PATCH',{user_id:usernameAdmin.user_id,action:'reset_password',password:'replacement-password-123'},200);assert.equal(resets.length,before+1);assert.equal(authUsers.get(usernameAdmin.user_id).password,'replacement-password-123');assert.equal(members.get(usernameAdmin.user_id).role,'admin');
 await check('Super admin may reset another super admin password','PATCH',{user_id:extraOwner.user_id,action:'reset_password',password:'replacement-password-456'},200);assert.equal(members.get(extraOwner.user_id).role,'super_admin');
 resetError=true;await check('Upstream reset failure is not reported as success','PATCH',{user_id:memberId,action:'reset_password',password:'replacement-password-789'},400);resetError=false;
 await check('Super admin may deactivate ordinary member','PATCH',{user_id:memberId,action:'set_active',active:false},200);assert.equal(members.get(memberId).active,false);
 await check('Super admin status is protected from member status action','PATCH',{user_id:superId,active:false},404);assert.equal(members.get(superId).active,true);
 await check('Status endpoint cannot change role','PATCH',{user_id:memberId,active:true,role:'super_admin'},400);assert.equal(members.get(memberId).role,'admin');
 assert.throws(()=>helpers.loginEmail('bad user'));assert.throws(()=>helpers.contactEmail('x@'+helpers.USERNAME_DOMAIN));
 console.log(`\n${count} account/API checks passed; no real Supabase accounts were changed.`);
}finally{for(const k of ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY']){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];}}
