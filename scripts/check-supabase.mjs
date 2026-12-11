import { createClient } from '@supabase/supabase-js';
import nextEnv from '@next/env';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function connectionSettings(env) {
  const url=(env.NEXT_PUBLIC_SUPABASE_URL||'').trim();
  const key=(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'').trim();
  const secret=(env.SUPABASE_SECRET_KEY||env.SUPABASE_SERVICE_ROLE_KEY||'').trim();
  if(!url||!key)return {error:'Isi Project URL dan Publishable key pada .env.local terlebih dahulu.'};
  let parsed;try{parsed=new URL(url);}catch{return {error:'Project URL tidak valid. Salin URL dari menu Connect pada proyek Supabase.'};}
  if(parsed.username||parsed.password||parsed.search||parsed.hash||!['https:','http:'].includes(parsed.protocol)||(parsed.protocol==='http:'&&!['localhost','127.0.0.1','[::1]'].includes(parsed.hostname)))return {error:'Gunakan Project URL HTTPS, bukan connection string PostgreSQL.'};
  if(/YOUR_|GANTI_|PROJECT_ID|YOUR_PROJECT|\.\.\./i.test(url+' '+key))return {error:'Konfigurasi masih berisi contoh. Ganti dengan nilai dari proyek Anda.'};
  let legacyRole='';if(key.startsWith('eyJ')){try{legacyRole=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString()).role;}catch{return {error:'Anon key tidak valid.'};}}
  if(key.startsWith('sb_secret_')||legacyRole==='service_role')return {error:'Secret/service-role key tidak boleh berada pada NEXT_PUBLIC_*. Pindahkan ke SUPABASE_SECRET_KEY.'};
  if(!key.startsWith('sb_publishable_')&&legacyRole!=='anon')return {error:'Gunakan Publishable key (sb_publishable_...) atau anon key yang benar.'};
  return {url:parsed.origin,key,secret};
}
export async function checkConnection(env, factory=createClient) {
  const settings=connectionSettings(env);if(settings.error)return {ready:false,checks:[{ok:false,message:settings.error}]};
  const checks=[];
  const options={auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>fetch(input,{...init,signal:AbortSignal.timeout(12000)})}};
  const client=factory(settings.url,settings.key,options);
  const published=await client.from('cms_sites').select('id,revision').eq('id','main').maybeSingle();
  if(published.error||!published.data)return {ready:false,checks:[{ok:false,message:'CMS belum dapat dibaca. Periksa URL/key dan jalankan supabase/setup-all.sql pada SQL Editor proyek yang sama.'}]};
  checks.push({ok:true,message:'Project URL, publishable key, dan tabel CMS terhubung.'});
  const stock=await client.rpc('aid_public_summary',{p_program:'zakat'});
  checks.push({ok:!stock.error,message:stock.error?'Fungsi stok belum tersedia. Jalankan supabase/setup-all.sql.':'Fungsi ringkasan stok tersedia.'});
  const periods=await client.rpc('aid_periods_ready');
  checks.push({ok:!periods.error&&periods.data===true,message:!periods.error&&periods.data===true?'Periode zakat dan qurban per tahun tersedia.':'Periode tahunan belum aktif. Jalankan supabase/setup-all.sql terbaru atau gunakan Salin SQL aktivasi pada Kontrol zakat/qurban.'});
  const cash=await client.rpc('aid_cash_ready');
  checks.push({ok:!cash.error&&cash.data===true,message:!cash.error&&cash.data===true?'Pencatatan zakat mal dalam rupiah tersedia.':'Zakat mal rupiah belum aktif. Jalankan supabase/setup-all.sql terbaru di SQL Editor.'});
  if(!settings.secret){checks.push({ok:false,message:'Isi SUPABASE_SECRET_KEY di .env.local untuk pengelolaan akun admin.'});return {ready:false,checks};}
  if(settings.secret.startsWith('sb_publishable_')){checks.push({ok:false,message:'SUPABASE_SECRET_KEY harus berisi secret key server, bukan publishable key.'});return {ready:false,checks};}
  const admin=factory(settings.url,settings.secret,options);
  const users=await admin.auth.admin.listUsers({page:1,perPage:1});
  if(users.error){checks.push({ok:false,message:'Secret key server belum valid atau belum memiliki akses Auth Admin.'});return {ready:false,checks};}
  checks.push({ok:true,message:'Secret key server dapat mengakses pengelolaan akun.'});
  // GET preserves PostgREST's error code/message; HEAD can hide why access failed.
  // Fetch at most one ID and never include account details in command output.
  const owners=await admin.from('cms_admins').select('user_id',{count:'exact'}).eq('role','super_admin').eq('active',true).limit(1);
  let roleMessage=owners.count>0?'Akun super admin aktif tersedia.':'Belum ada super admin. Buat akun pemilik, lalu jalankan supabase/bootstrap-owner.sql.';
  if(owners.error){
    const code=owners.error.code;
    roleMessage=code==='42501'?'Izin server ke cms_admins belum diberikan. Jalankan supabase/fix-service-role-access.sql di SQL Editor.':
      ['42P01','PGRST205'].includes(code)?'Tabel cms_admins belum tersedia. Jalankan supabase/setup-all.sql.':
      ['42703','PGRST204'].includes(code)?'Kolom peran belum lengkap. Jalankan supabase/backoffice-v2.sql.':
      'Tabel peran belum dapat diperiksa. Periksa koneksi dan pengaturan Data API pada proyek Supabase yang sama.';
  }
  checks.push({ok:!owners.error&&owners.count>0,message:roleMessage});
  const delivery=await admin.rpc('aid_delivery_ready');
  checks.push({ok:!delivery.error&&typeof delivery.data==='boolean',message:!delivery.error&&typeof delivery.data==='boolean'?'Pembatasan akses dan penugasan tim pengantaran tersedia.':'Pengantaran anggota belum diaktifkan. Jalankan supabase/member-delivery-access.sql di SQL Editor.'});
  for(const [name,isPublic]of [['cms-media',true],['aid-private',false]]){
    const bucket=await admin.storage.getBucket(name);const ok=!bucket.error&&bucket.data?.public===isPublic;
    checks.push({ok,message:ok?`Storage ${name} siap (${isPublic?'publik':'privat'}).`:`Storage ${name} belum sesuai. Jalankan setup-all.sql.`});
  }
  return {ready:checks.every(check=>check.ok),checks};
}
async function main(){
  nextEnv.loadEnvConfig(process.cwd(),true);
  try{const result=await checkConnection(process.env);for(const check of result.checks)console.log(`${check.ok?'OK':'PERLU DIISI'}: ${check.message}`);if(result.ready)console.log('Siap. Mulai ulang server Next.js, lalu buka /backoffice.');process.exitCode=result.ready?0:1;}
  catch{console.error('Koneksi belum dapat diperiksa. Periksa internet, status proyek, dan konfigurasi lokal. Tidak ada data yang diubah.');process.exitCode=1;}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))await main();
